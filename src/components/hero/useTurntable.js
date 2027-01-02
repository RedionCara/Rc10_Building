import { animate, useReducedMotion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useCalm } from '../../hooks/useCalm'
import { angleOf, climb, FRAMES, frameOf, HOME, HEIGHT, nearestRise, restingAngle, RISE_STEPS, WIDTH } from '../selector/facade'
import { createBetween, prepare, readDistances } from './between'

const DEGREES_PER_PIXEL = 0.32
/** Movement before a press counts as turning instead of a click. */
const THRESHOLD = 6
const EASE = [0.4, 0, 0.1, 1]
/** Seconds the camera takes from the street to above, and the longest wait for its pictures. */
const CLIMB = 2
const PATIENCE = 9000

/** Every 10th picture first, then the ones between, so turning works before all have arrived. */
const ORDER = [...new Set([10, 5, 2, 1].flatMap((step) => Array.from({ length: Math.ceil(FRAMES / step) }, (_, i) => (HOME + i * step) % FRAMES)))]
/** So many of them are enough to turn it. */
const FIRST = 18
/** The ones halfway come last, and not on small screens, where a step is only a few pixels. */
const BETWEEN = ORDER.map((frame) => frame + 0.5)
const isLarge = () => window.matchMedia('(min-width: 64rem)').matches
/** The climb: every 2nd picture is enough to start, the others fill in. */
const CLIMB_ORDER = [...new Set([16, 8, 4, 2, 1].flatMap((step) => Array.from({ length: RISE_STEPS / step - 1 }, (_, i) => (i + 1) * step)))]
const CLIMB_START = RISE_STEPS / 2 - 1
/** Faster than this (degrees a second) the pictures themselves follow each other quickly enough. */
const FAST = 150
/** Milliseconds the building takes to follow the hand. It evens out the small steps of a mouse. */
const FOLLOW = 45

/** While somebody walks through a home or flies to a shop, those pictures come first and the building waits. */
const walkClosed = async () => {
  while (document.querySelector('dialog[open], [data-loads-first]')) await new Promise((resolve) => setTimeout(resolve, 400))
}

/**
 * Turns the building: by dragging, with the arrows, or to show a home. Between street
 * and above the camera flies, like a drone. Draws the pictures on `canvasRef`; `view`
 * is what is on screen, as [rise, frame], and `ring` where the camera is or is going.
 * While it turns, `view` is only exact when something is `outlined` on the building.
 */
export function useTurntable(outlined) {
  const reduceMotion = useReducedMotion()
  const calm = useCalm()
  const canvasRef = useRef(null)
  const [frame, setFrame] = useState(HOME)
  const [exact, setExact] = useState(HOME)
  const [ring, setRing] = useState('street')
  const [rise, setRise] = useState(0)
  const [waiting, setWaiting] = useState(false)
  const [turning, setTurning] = useState(false)
  const [turned, setTurned] = useState(false)
  const machine = useRef(null)

  if (machine.current === null) {
    machine.current = {
      angle: angleOf(HOME), frame: HOME, ring: 'street', pictures: new Map(), data: null, motion: null, drag: null, shown: '', wanted: 0,
      // The angle that is drawn; while dragging it follows `angle`. `distances` belong to the pictures (see between.js).
      drawn: angleOf(HOME), pace: 0, loop: 0, between: undefined, distances: new Map(), coming: new Set(),
      // The flight: part of the way (0 to 1), the ring it flies to, and what to do after landing.
      part: 0, target: 'street', flying: false, trip: 0, next: null,
    }
  }

  useEffect(() => {
    machine.current.outlined = outlined
  }, [outlined])

  const loadList = useCallback(() => {
    const m = machine.current
    m.data ??= import('../../data/building')
    return m.data
  }, [])

  const load = useCallback(
    async (kind, atRing, atFrame) => {
      const { smallPicture, sharpPicture, risePicture } = await loadList()
      const m = machine.current
      const key = `${kind}/${atRing}/${atFrame}`
      let entry = m.pictures.get(key)
      if (!entry) {
        const image = new Image()
        image.src = { small: smallPicture, sharp: sharpPicture, rise: risePicture }[kind](atRing, atFrame)
        entry = { image, ready: false }
        entry.done = image.decode().then(
          () => ((entry.ready = true), entry),
          () => (m.pictures.delete(key), null),
        )
        m.pictures.set(key, entry)
      }
      return entry.done
    },
    [loadList],
  )

  /** Puts a picture on the canvas; `fade` blends it over what is there. */
  const paint = useCallback((image, key, fade) => {
    const canvas = canvasRef.current
    const m = machine.current
    if (!canvas || m.shown === key) return
    m.shown = key
    m.fade?.stop()
    if (canvas.width < image.naturalWidth && !fade) {
      canvas.width = image.naturalWidth
      canvas.height = image.naturalHeight
    }
    const context = canvas.getContext('2d')
    const draw = (source, alpha) => {
      context.globalAlpha = alpha
      context.drawImage(source, 0, 0, canvas.width, canvas.height)
      context.globalAlpha = 1
    }
    if (!fade) return draw(image, 1)
    const before = document.createElement('canvas')
    before.width = canvas.width
    before.height = canvas.height
    before.getContext('2d').drawImage(canvas, 0, 0)
    m.fade = animate(0, 1, {
      duration: fade,
      ease: 'easeInOut',
      onUpdate: (alpha) => {
        draw(before, 1)
        draw(image, alpha)
      },
    })
  }, [])

  /** Shows the current position: at once with the nearest picture there is, sharp once it rests. */
  const show = useCallback(
    async (fade) => {
      const m = machine.current
      const { ring: atRing, frame: atFrame } = m
      const ticket = ++m.wanted
      const at = (offset) => {
        const f = (atFrame + offset + FRAMES) % FRAMES
        return m.pictures.get(`small/${atRing}/${f}`)?.ready && f
      }
      if (!fade) {
        for (let d = 0; d <= 5; d += 0.5) {
          const near = [at(d), at(-d)].find((f) => f !== false && f !== undefined)
          if (near === undefined) continue
          paint(m.pictures.get(`small/${atRing}/${near}`).image, `small/${atRing}/${near}`)
          break
        }
      }
      // Halfway pictures are only for turning: if one is late, the next is already due.
      if (atFrame % 1) return
      const small = await load('small', atRing, atFrame)
      if (small && ticket === m.wanted) paint(small.image, `small/${atRing}/${atFrame}`, fade)
    },
    [load, paint],
  )

  /** Gets a picture ready to be moved: on the graphics card, together with its distances. */
  const lift = useCallback((which, number) => {
    const m = machine.current
    const f = (number + FRAMES) % FRAMES
    const small = m.pictures.get(`small/${which}/${f}`)
    const far = m.distances.get(`${which}/${f % 1 ? 'half' : 'whole'}`)
    const key = `${which}/${f}`
    if (!m.between || !small?.ready || !far?.length || m.coming.has(key)) return
    // The one that stands still now starts as sharp as it is.
    const first = which === 'street' && f === HOME ? canvasRef.current?.previousElementSibling : null
    const sharp = m.drag || m.motion ? null : (m.pictures.get(`sharp/${key}`)?.ready && m.pictures.get(`sharp/${key}`).image) || (first?.complete && first.naturalWidth && first)
    if (m.between.has(key) && (!sharp || m.sharpest === key)) return
    m.coming.add(key)
    if (sharp) m.sharpest = key
    else if (m.sharpest === key) m.sharpest = null
    Promise.all([prepare(sharp || small.image), prepare(far[Math.floor(f)])])
      .then(([picture, distance]) => {
        m.between?.add(key, picture, distance)
        picture.close()
        distance.close()
      })
      .catch(() => {})
      .finally(() => m.coming.delete(key))
  }, [])

  /** The pictures on both sides of an angle, if they are near enough to calculate what is between them. */
  const around = useCallback((which, angle) => {
    const m = machine.current
    const at = angle / angleOf(1)
    const known = (f) => m.pictures.get(`small/${which}/${(f + FRAMES) % FRAMES}`)?.ready
    const base = Math.floor(at * 2 + 1e-6) / 2
    const low = [base, base - 0.5].find(known)
    const high = [base + 0.5, base + 1].find(known)
    return low === undefined || high === undefined || high - low > 1 ? null : [low, high]
  }, [])

  /** Prepares the first moments of a turn while the building stands still. */
  const warm = useCallback(async () => {
    const m = machine.current
    const which = m.ring
    if (reduceMotion || m.flying || !canvasRef.current) return
    if (m.between === undefined) m.between = createBetween(isLarge() ? WIDTH : 960)
    if (!m.between) return
    const { distances } = await loadList()
    const get = async (kind) => {
      const key = `${which}/${kind}`
      if (m.distances.has(key)) return
      m.distances.set(key, null)
      await readDistances(distances(which, kind)).then((all) => m.distances.set(key, all), () => m.distances.delete(key))
    }
    await Promise.all([get('whole'), isLarge() && get('half')])
    if (which !== m.ring || m.drag?.moved || m.motion) return
    const here = Math.round(m.drawn / angleOf(1))
    for (const offset of isLarge() ? [0, 0.5, -0.5, 1, -1] : [0, 1, -1]) lift(which, here + offset)
  }, [lift, loadList, reduceMotion])

  /** Shows the building from exactly this angle, or the nearest picture when that is not possible. */
  const drawAt = useCallback(
    (angle) => {
      const m = machine.current
      const now = performance.now()
      const change = angle - m.drawn
      m.pace = m.pace * 0.5 + (Math.abs(change) / Math.max(4, now - (m.drawnAt ?? 0))) * 1000 * 0.5
      m.drawnAt = now
      m.drawn = angle
      const next = frameOf(angle)
      const moved = next !== m.frame
      m.frame = next
      if (moved) setFrame(next)

      if (m.between?.lost()) m.between = null
      const canvas = canvasRef.current
      const pair = m.between && canvas && m.pace < FAST ? around(m.ring, angle) : null
      if (pair) {
        const gap = pair[1] - pair[0]
        for (const f of [...pair, ...[1, 2, 3].map((n) => (change < 0 ? pair[0] - n * gap : pair[1] + n * gap))]) {
          load('small', m.ring, (f + FRAMES) % FRAMES)
          lift(m.ring, f)
        }
        const [a, b] = pair.map((f) => ({ key: `${m.ring}/${(f + FRAMES) % FRAMES}`, angle: angleOf(f) }))
        if (m.between.has(a.key) && m.between.has(b.key)) {
          m.between.draw(m.ring, a, b, angle)
          m.wanted++
          m.fade?.stop()
          if (canvas.width < m.between.canvas.width) {
            canvas.width = m.between.canvas.width
            canvas.height = m.between.canvas.height
          }
          canvas.getContext('2d').drawImage(m.between.canvas, 0, 0, canvas.width, canvas.height)
          m.shown = `turn/${angle}`
          setExact(m.outlined ? (((angle / angleOf(1)) % FRAMES) + FRAMES) % FRAMES : next)
          return
        }
      }
      else if (m.between && m.pace < FAST) for (const f of [Math.floor(next), Math.floor(next) + 1]) load('small', m.ring, f % FRAMES)
      setExact(next)
      if (moved || m.shown.startsWith('turn/')) show()
    },
    [around, lift, load, show],
  )

  const goTo = useCallback(
    (angle) => {
      machine.current.angle = angle
      drawAt(angle)
    },
    [drawAt],
  )

  /** While dragging: the building follows the hand softly, once for every picture of the screen. */
  const follow = useCallback(() => {
    const m = machine.current
    if (m.loop) return
    let before = performance.now()
    const tick = (now) => {
      m.loop = 0
      if (!m.drag?.moved) return
      const gap = m.angle - m.drawn
      const part = 1 - Math.exp(-Math.max(1, now - before) / FOLLOW)
      before = now
      if (gap) drawAt(Math.abs(gap) < 0.01 ? m.angle : m.drawn + gap * part)
      m.loop = requestAnimationFrame(tick)
    }
    m.loop = requestAnimationFrame(tick)
  }, [drawAt])

  // Loads the pictures of one ring, a few at a time.
  const fetchRing = useCallback(
    async (which) => {
      const m = machine.current
      m.fetched ??= new Set()
      if (m.fetched.has(which)) return
      m.fetched.add(which)
      // The ones beside the picture that is there now come before all others: a slow turn begins with them.
      const beside = (isLarge() ? [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2] : [0, 1, -1, 2, -2]).map((offset) => (Math.round(m.frame) + offset + FRAMES) % FRAMES)
      await Promise.all(beside.map((number) => load('small', which, number)))
      warm()
      const queue = isLarge() ? [...ORDER, ...BETWEEN] : [...ORDER]
      const first = queue.length - FIRST
      const work = async () => {
        while (queue.length) {
          // Enough to turn it comes first, then the climb, then the rest.
          if (queue.length <= first && !m.drag) await m.climb?.all
          await walkClosed()
          if (queue.length) await load('small', which, queue.shift())
        }
      }
      await Promise.all(Array.from({ length: 6 }, work))
      warm()
    },
    [load, warm],
  )
  const wake = useCallback(() => fetchRing(machine.current.ring), [fetchRing])

  // The visitor will probably turn it, so the street pictures come once the page is quiet.
  useEffect(() => {
    const { saveData, effectiveType = '4g' } = navigator.connection ?? {}
    if (calm && !saveData && effectiveType === '4g') wake()
  }, [calm, wake])

  // At rest: the sharp picture.
  useEffect(() => {
    if (turning || frame % 1 || (!turned && frame === HOME)) return
    let stale = false
    const timer = setTimeout(async () => {
      const m = machine.current
      const sharp = await load('sharp', ring, frame)
      await m.fade?.finished
      // After a flight the canvas is large enough to let the details come softly.
      const soft = canvasRef.current?.width === sharp?.image.naturalWidth
      if (sharp && !stale) paint(sharp.image, `sharp/${ring}/${frame}`, soft && !reduceMotion ? 0.3 : 0)
      // Sharp pictures are large, so only the last few stay in memory.
      const kept = [...m.pictures.keys()].filter((key) => key.startsWith('sharp/'))
      kept.slice(0, -4).forEach((key) => m.pictures.delete(key))
      if (!stale) warm()
    }, 120)
    return () => {
      stale = true
      clearTimeout(timer)
    }
  }, [turning, turned, frame, ring, load, paint, reduceMotion, warm])

  const halt = useCallback(() => {
    machine.current.motion?.stop()
    machine.current.motion = null
  }, [])

  useEffect(
    () => () => {
      const m = machine.current
      halt()
      m.fade?.stop()
      cancelAnimationFrame(m.loop)
      m.loop = 0
      m.between?.close()
      m.between = undefined
    },
    [halt],
  )

  /** Turns smoothly to an angle. */
  const glide = useCallback(
    (target, options) => {
      halt()
      wake()
      setTurned(true)
      const m = machine.current
      if (reduceMotion) {
        goTo(target)
        setTurning(false)
        return
      }
      setTurning(true)
      m.motion = animate(m.drawn, target, {
        duration: 0.9,
        ease: EASE,
        ...options,
        onUpdate: goTo,
        onComplete: () => {
          m.motion = null
          setTurning(false)
        },
      })
    },
    [goTo, halt, reduceMotion, wake],
  )

  /** Turns to a picture, the short way round. */
  const turnTo = useCallback(
    function turn(target) {
      const m = machine.current
      if (m.flying) {
        m.next = () => turn(target)
        return
      }
      const { angle } = m
      const difference = ((angleOf(target) - angle + 540) % 360 + 360) % 360 - 180
      if (Math.abs(difference) > 1) glide(angle + difference, { duration: Math.min(1.5, 0.6 + Math.abs(difference) / 160) })
    },
    [glide],
  )

  const step = useCallback(
    function turn(direction) {
      const m = machine.current
      if (m.flying) {
        m.next = () => turn(direction)
        return
      }
      const from = m.motion ? m.heading : m.angle
      m.heading = restingAngle(from + direction * 45)
      glide(m.heading)
    },
    [glide],
  )

  /** Loads the pictures of the climb at one side of the building; resolves when there are enough to start. */
  const fetchRise = useCallback(
    (column) => {
      const m = machine.current
      if (m.climb?.column === column) return m.climb.ready
      // They are many, so only those of one side stay in memory.
      for (const key of [...m.pictures.keys()]) if (key.startsWith('rise/')) m.pictures.delete(key)
      const queue = [...CLIMB_ORDER]
      let left = CLIMB_START
      let begin
      const mine = { column, ready: new Promise((resolve) => (begin = resolve)) }
      m.climb = mine
      load('small', 'above', column)
      load('small', 'street', column)
      const work = async () => {
        while (queue.length && m.climb === mine) {
          await walkClosed()
          if (!queue.length) return
          await load('rise', column, queue.shift())
          if (--left === 0) begin()
        }
      }
      mine.all = Promise.all(Array.from({ length: 8 }, work))
      return mine.ready
    },
    [load],
  )

  /** Draws a moment of the flight: the two nearest pictures, one over the other. */
  const paintRise = useCallback((part, column, before) => {
    const canvas = canvasRef.current
    const m = machine.current
    if (!canvas) return
    const at = part * RISE_STEPS
    const picture = (step) => {
      const key = step <= 0 ? `small/street/${column}` : step >= RISE_STEPS ? `small/above/${column}` : `rise/${column}/${step}`
      const entry = m.pictures.get(key)
      return entry?.ready ? entry.image : null
    }
    let low = Math.floor(at)
    let high = Math.min(RISE_STEPS, low + 1)
    while (low > 0 && !picture(low)) low--
    while (high < RISE_STEPS && !picture(high)) high++
    const context = canvas.getContext('2d')
    const draw = (source, alpha) => {
      if (!source || alpha <= 0.01) return
      context.globalAlpha = alpha
      context.drawImage(source, 0, 0, canvas.width, canvas.height)
      context.globalAlpha = 1
    }
    const ending = at <= 0 ? 'street' : at >= RISE_STEPS ? 'above' : null
    m.shown = ending && picture(at) ? `small/${ending}/${column}` : `rise/${column}/${at}`
    draw(picture(low), 1)
    draw(picture(high), (at - low) / Math.max(1, high - low))
    if (before) draw(before.picture, 1 - Math.abs(part - before.part) * 16)
  }, [])

  const land = useCallback(() => {
    const m = machine.current
    m.motion = null
    m.flying = false
    m.ring = m.target
    m.part = m.target === 'above' ? 1 : 0
    m.angle = restingAngle(m.angle)
    m.drawn = m.angle
    m.frame = frameOf(m.angle)
    setFrame(m.frame)
    setExact(m.frame)
    setRise(m.part)
    setWaiting(false)
    setTurning(false)
    show()
    wake()
    warm()
    const { next } = m
    m.next = null
    next?.()
  }, [show, wake, warm])

  /** Flies between street and above. Pressing the other button on the way turns it round. */
  const changeRing = useCallback(
    async (to) => {
      const m = machine.current
      if (to === m.target) return
      const trip = ++m.trip
      const end = to === 'above' ? 1 : 0
      halt()
      m.target = to
      m.drag = null
      setRing(to)
      setTurned(true)
      if (reduceMotion) return land()
      m.flying = true
      setTurning(true)
      if (m.part === end) return land()
      const onTheGround = m.part === 0 || m.part === 1
      if (onTheGround) {
        // To the nearest side with a climb, which is never far.
        const angle = nearestRise(m.drawn)
        const late = setTimeout(() => m.trip === trip && setWaiting(true), 450)
        const enough = Promise.race([fetchRise(frameOf(angle)), new Promise((resolve) => setTimeout(resolve, PATIENCE))])
        const distance = Math.abs(angle - m.drawn)
        if (distance > 0.01)
          await new Promise((resolve) => {
            m.motion = animate(m.drawn, angle, { duration: 0.2 + distance / 40, ease: 'easeInOut', onUpdate: goTo, onComplete: resolve })
          })
        await enough
        clearTimeout(late)
        if (trip !== m.trip) return
        setWaiting(false)
        load('sharp', to, frameOf(angle))
      }
      const canvas = canvasRef.current
      const column = m.frame
      if (!canvas) return
      let before = null
      if (onTheGround) {
        // The first moments still show the sharp picture that is there now.
        before = { part: m.part, picture: document.createElement('canvas') }
        before.picture.width = WIDTH
        before.picture.height = HEIGHT
        const context = before.picture.getContext('2d')
        const still = canvas.previousElementSibling
        if (m.shown) context.drawImage(canvas, 0, 0, WIDTH, HEIGHT)
        else if (still?.complete) context.drawImage(still, 0, 0, WIDTH, HEIGHT)
        m.fade?.stop()
        canvas.width = WIDTH
        canvas.height = HEIGHT
        paintRise(m.part, column, before)
      }
      m.motion = animate(m.part, end, {
        duration: CLIMB * Math.abs(end - m.part),
        ease: 'linear', // the pictures themselves start and stop gently
        onUpdate: (part) => {
          m.part = part
          paintRise(part, column, before)
          setRise(climb(Math.round(part * RISE_STEPS) / RISE_STEPS))
        },
        onComplete: land,
      })
    },
    [fetchRise, goTo, halt, land, load, paintRise, reduceMotion],
  )

  // The pictures of the climb come ahead of time for the side that is in view.
  useEffect(() => {
    const { saveData, effectiveType = '4g' } = navigator.connection ?? {}
    if (!calm || turning || reduceMotion || saveData || effectiveType !== '4g') return
    const timer = setTimeout(() => fetchRise(frameOf(nearestRise(angleOf(frame)))), 400)
    return () => clearTimeout(timer)
  }, [calm, turning, frame, reduceMotion, fetchRise])

  const handlers = useMemo(() => {
    const m = machine.current
    const release = (event) => {
      const { drag } = m
      if (!drag || drag.id !== event.pointerId) return
      m.drag = null
      if (!drag.moved) return
      // The click that follows a drag must not open anything.
      m.swallow = event.type === 'pointerup'
      setTimeout(() => (m.swallow = false), 60)
      const speed = performance.now() - drag.time < 80 ? drag.speed : 0
      if (reduceMotion || Math.abs(speed) < 0.02) glide(restingAngle(m.angle), { duration: 0.25 })
      else glide(restingAngle(m.angle + Math.max(-110, Math.min(110, speed * 420))), { duration: 1.1, ease: [0.1, 0.6, 0.2, 1] })
    }
    return {
      onPointerDown(event) {
        if (m.flying || event.button !== 0 || !event.isPrimary || event.target.closest('[data-no-turn]')) return
        wake()
        warm()
        m.drag = { id: event.pointerId, x: event.clientX, y: event.clientY, speed: 0, time: performance.now(), moved: false }
      },
      onPointerMove(event) {
        const { drag } = m
        if (!drag || drag.id !== event.pointerId) return
        const dx = event.clientX - drag.x
        if (!drag.moved) {
          if (Math.abs(dx) < THRESHOLD) return
          drag.moved = true
          halt()
          event.currentTarget.setPointerCapture(event.pointerId)
          setTurning(true)
          setTurned(true)
        }
        const now = performance.now()
        const degrees = dx * DEGREES_PER_PIXEL
        drag.speed = drag.speed * 0.6 + (degrees / Math.max(1, now - drag.time)) * 0.4
        drag.time = now
        drag.x = event.clientX
        m.angle += degrees
        follow()
      },
      onPointerUp: release,
      onPointerCancel: release,
      onClickCapture(event) {
        if (!m.swallow) return
        m.swallow = false
        event.preventDefault()
        event.stopPropagation()
      },
    }
  }, [follow, glide, halt, reduceMotion, wake, warm])

  const view = useMemo(() => [rise, exact], [rise, exact])
  return { canvasRef, view, ring, waiting, turning, turned, handlers, turnTo, step, changeRing, wake }
}
