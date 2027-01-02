import { animate, AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, LoaderCircle, MoveHorizontal } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { entranceOf, FLIGHT_STEPS, flightPicture, VIEW_SIZES, viewPicture } from '../../data/entrances'
import { useLanguage } from '../../i18n/LanguageContext'
import ShopWalk from '../tour/ShopWalk'
import Button from '../ui/Button'

/** Seconds of the flight to the door and of the one back. */
const THERE = 4.4
const BACK = 2.8
/** The longest wait for its pictures. */
const PATIENCE = 12000
const KEYS = { ArrowLeft: [12, 0], ArrowRight: [-12, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }
const isLarge = () => window.matchMedia('(min-width: 64rem)').matches
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const smooth = (t) => t * t * (3 - 2 * t)

const picture = async (src) => {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

/**
 * The pictures of one flight, the coarse steps first. `ready` resolves when there are enough to
 * start. The building has to turn first, so nothing is fetched before its last picture is there.
 */
function fetchFlight(id) {
  const fine = isLarge() ? 1 : 2
  const steps = [...new Set([32, 16, 8, 4, 2, 1].filter((step) => step >= fine).flatMap((step) => Array.from({ length: FLIGHT_STEPS / step }, (_, i) => (i + 1) * step)))]
  const pictures = new Map()
  let left = FLIGHT_STEPS / (2 * fine)
  let begin
  let stopped = false
  const ready = new Promise((resolve) => (begin = resolve))
  const work = async () => {
    while (steps.length && !stopped) {
      const step = steps.shift()
      await picture(flightPicture(id, step)).then((image) => pictures.set(step, image), () => {})
      if (--left === 0) begin()
    }
  }
  const turned = import('../../data/building').then(({ smallPicture }) => picture(smallPicture('street', entranceOf(id).frame))).catch(() => {})
  const all = turned.then(() => Promise.all(Array.from({ length: 6 }, work))).then(begin)
  // Half of the flight comes before the large picture of the view around.
  const view = ready.then(() => picture(viewPicture(id, isLarge() ? VIEW_SIZES.large : VIEW_SIZES.small))).catch(() => null)
  return { pictures, ready, view, all: Promise.all([all, view]), stop: () => (stopped = true) }
}

/**
 * The flight to the door of a shop, like with a drone, and the view around there. It
 * lies over the building, which has to stand at the picture the flight starts from
 * (`atStart`). `open` is whether the camera should be at the door; `onAway` hears when it
 * leaves the building and when it is back. `photo` is the element with the building's picture.
 */
export default function ShopArrival({ id, open, atStart, photo, onAway, onBack, className = '' }) {
  const { t } = useLanguage()
  const calm = useReducedMotion()
  const entrance = entranceOf(id)
  const layer = useRef(null)
  const flat = useRef(null)
  const around = useRef(null)
  const flight = useRef(null)
  const trip = useRef({ part: 0, motion: null, run: 0, viewer: null })
  const [stage, setStage] = useState('away') // 'away' | 'flying' | 'there'
  const [late, setLate] = useState(false)
  const [looked, setLooked] = useState(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const current = trip.current
    const mine = fetchFlight(id)
    flight.current = mine
    mine.all.then(() => flight.current === mine && setLoaded(true))
    import('./lookAround').catch(() => {})
    return () => {
      mine.stop()
      current.run++
      current.motion?.stop()
      current.viewer?.destroy()
      current.viewer = null
    }
  }, [id])

  useEffect(() => {
    const now = trip.current
    if (open ? now.target === 1 || !atStart : !now.target) return
    now.target = open ? 1 : 0
    const run = ++now.run
    const mine = () => run === now.run
    const canvas = flat.current

    /** Where the whole picture lies in the box: first exactly over the building, at the door with the door in the middle. */
    const placed = (part) => {
      const box = layer.current
      const { clientWidth: w, clientHeight: h } = box
      const outer = box.getBoundingClientRect()
      const from = photo.current.getBoundingClientRect()
      const width = Math.max(w, h * 1.6)
      const height = width / 1.6
      const to = { x: clamp(w / 2 - width * entrance.focus, w - width, 0), y: (h - height) / 2, width, height }
      const k = smooth(part)
      const mix = (a, b) => a + (b - a) * k
      return { x: mix(from.left - outer.left, to.x), y: mix(from.top - outer.top, to.y), width: mix(from.width, width), height: mix(from.height, height) }
    }
    const paint = (part) => {
      const { clientWidth, clientHeight } = layer.current
      const scale = Math.min(devicePixelRatio, 1.5)
      const [w, h] = [Math.round(clientWidth * scale), Math.round(clientHeight * scale)]
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      const { pictures } = flight.current
      const at = clamp(part * FLIGHT_STEPS, 1, FLIGHT_STEPS)
      let low = Math.floor(at)
      let high = Math.min(FLIGHT_STEPS, low + 1)
      while (low > 1 && !pictures.has(low)) low--
      while (high < FLIGHT_STEPS && !pictures.has(high)) high++
      const context = canvas.getContext('2d')
      context.imageSmoothingQuality = 'high'
      const { x, y, width, height } = placed(part)
      const draw = (image, alpha) => {
        if (!image || alpha <= 0.01) return
        context.globalAlpha = alpha
        context.drawImage(image, x * scale, y * scale, width * scale, height * scale)
        context.globalAlpha = 1
      }
      const first = pictures.get(low)
      draw(first, 1)
      draw(pictures.get(high), first ? (at - low) / Math.max(1, high - low) : 1)
      // It comes softly out of the picture of the building, which has people near the door.
      canvas.style.opacity = clamp(part * 9, 0, 1)
    }
    const fly = (to, seconds) =>
      new Promise((done) => {
        now.motion?.stop()
        now.motion = animate(now.part, to, {
          duration: calm ? 0 : seconds * Math.abs(to - now.part),
          ease: 'linear', // the pictures themselves start and stop gently
          onUpdate: (part) => {
            now.part = part
            paint(part)
          },
          onComplete: done,
        })
      })
    const closeView = () => {
      now.viewer?.destroy()
      now.viewer = null
    }

    const arrive = async () => {
      const slow = setTimeout(() => mine() && setLate(true), 500)
      await Promise.race([flight.current.ready, new Promise((resolve) => setTimeout(resolve, PATIENCE))])
      clearTimeout(slow)
      if (!mine()) return
      setLate(false)
      if (!flight.current.pictures.has(FLIGHT_STEPS)) {
        now.target = 0
        return
      }
      onAway(true)
      setStage('flying')
      await fly(1, THERE)
      const [sheet, module] = await Promise.all([flight.current.view, import('./lookAround').catch(() => null)])
      if (!mine()) return
      if (sheet && module && !now.viewer) {
        try {
          // Every viewer gets a canvas of its own: a used one cannot be used again.
          const own = document.createElement('canvas')
          own.className = 'absolute inset-0 h-full w-full cursor-grab touch-pan-y active:cursor-grabbing'
          around.current.replaceChildren(own)
          now.viewer = module.createLookAround({
            canvas: own,
            sheet,
            look: entrance.look,
            tan: entrance.tan,
            frame: () => placed(1),
            onLook: () => setLooked(true),
            onFail: () => {
              closeView()
              around.current?.replaceChildren()
            },
          })
        } catch {
          around.current.replaceChildren() // the last picture of the flight stays
        }
      }
      setStage('there')
    }
    const leave = async () => {
      setLate(false)
      if (now.part === 0) return onAway(false)
      if (now.viewer) await now.viewer.home(calm ? 1 : 450)
      if (!mine()) return
      setStage('flying')
      paint(now.part)
      closeView()
      around.current?.replaceChildren()
      await fly(0, BACK)
      if (!mine()) return
      canvas.style.opacity = 0
      setStage('away')
      setLooked(false)
      onAway(false)
    }
    if (open) arrive()
    else leave()
  }, [open, atStart, calm, entrance, photo, onAway])

  const there = stage === 'there'
  return (
    <div ref={layer} data-no-turn data-loads-first={loaded ? undefined : ''} className={`absolute inset-0 z-20 overflow-hidden ${stage === 'away' ? 'pointer-events-none' : ''} ${className}`}>
      <canvas ref={flat} aria-hidden="true" className="absolute inset-0 h-full w-full opacity-0" />
      <div
        ref={around}
        role="application"
        aria-label={t('hero.entrance.label')}
        tabIndex={there ? 0 : -1}
        inert={!there}
        onKeyDown={(event) => {
          if (!KEYS[event.key]) return
          event.preventDefault()
          trip.current.viewer?.turn(...KEYS[event.key])
        }}
        className="absolute inset-0 focus-visible:-outline-offset-4 focus-visible:outline-white"
      />
      <AnimatePresence>
        {late && (
          <motion.p
            key="late"
            role="status"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute left-1/2 top-4 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-ink/60 px-4 py-2 text-xs font-medium text-white backdrop-blur-sm"
          >
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
            {t('hero.entrance.loading')}
          </motion.p>
        )}
        {there && !looked && (
          <motion.p
            key="hint"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: 0.3 } }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute right-3 top-3 flex items-center gap-2 rounded-full bg-ink/55 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm lg:right-5 lg:top-5"
          >
            <MoveHorizontal className="h-4 w-4" aria-hidden="true" />
            {t('hero.entrance.hint')}
          </motion.p>
        )}
        {there && (
          <motion.div
            key="buttons"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.35 } }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-center gap-2 lg:bottom-5"
          >
            <Button pill variant="outlineLight" onClick={onBack} className="pointer-events-auto bg-ink/60 backdrop-blur-md !px-4 !text-[0.6875rem]">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {t('hero.entrance.back')}
            </Button>
            <ShopWalk id={id} label={t('hero.entrance.inside')} pill className="pointer-events-auto !px-4 !text-[0.6875rem]" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
