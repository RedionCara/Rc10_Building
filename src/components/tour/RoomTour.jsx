import { useReducedMotion } from 'framer-motion'
import { ArrowLeft, ChevronLeft, ChevronRight, LoaderCircle, Map as MapIcon, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useLanguage } from '../../i18n/LanguageContext'
import Button from '../ui/Button'
import { spaceNumber, spaceTitle } from '../viewer/spaceTitle'
import { createTour } from './tourEngine'
import TourMap from './TourMap'

const KEYS = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }
const chip = 'min-h-11 shrink-0 rounded-full border px-4 text-sm font-medium transition-colors'
const chipOn = 'border-white bg-white text-navy'
const chipOff = 'border-white/30 bg-ink/50 text-white hover:border-white'

/**
 * Stand inside the rooms of a unit and look around. The marks in the picture fly
 * to another point of the same space or through a door, the buttons below open a
 * room directly.
 */
export default function RoomTour({ tour, unit, rooms, room, onChange, onClose, onFail }) {
  const { t } = useLanguage()
  const calm = useReducedMotion()
  const box = useRef(null)
  const footer = useRef(null)
  const roomRow = useRef(null)
  const engine = useRef(null)
  const marks = useRef({})
  const viewer = useRef(null) // the arrow on the map
  const stand = useRef(null) // where the viewer is, for a map opened later
  const [first] = useState(() => tour.points.find((p) => p.room === room).id)
  const [here, setHere] = useState(first) // where the visitor is, or is going
  const [status, setStatus] = useState('loading') // 'loading' | 'moving' | 'ready'
  const [looked, setLooked] = useState(false)
  const [mapOpen, setMapOpen] = useState(() => Boolean(tour.map) && window.innerWidth >= 1024)

  const showViewer = useCallback(() => {
    if (!viewer.current || !stand.current) return
    const [x0, z0, x1, z1] = tour.map
    const { x, z, yaw } = stand.current
    viewer.current.style.left = `${((x - x0) / (x1 - x0)) * 100}%`
    viewer.current.style.top = `${((z - z0) / (z1 - z0)) * 100}%`
    viewer.current.style.transform = `rotate(${yaw}deg)`
  }, [tour])
  useEffect(showViewer, [showViewer, mapOpen])

  useEffect(() => {
    let made
    try {
      made = createTour({
        box: box.current,
        footer: footer.current,
        tour,
        calm,
        onFail,
        onLook: () => setLooked(true),
        onFrame: (list, at) => {
          stand.current = at
          showViewer()
          for (const { id, shown, side, x, y } of list) {
            const mark = marks.current[id]
            if (!mark) continue
            mark.style.visibility = shown ? 'visible' : 'hidden'
            mark.dataset.side = side ?? ''
            if (shown) mark.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`
          }
        },
      })
    } catch (error) {
      console.warn('The 360° tour cannot run here:', error)
      onFail()
      return
    }
    engine.current = made
    made.go(first).then((arrived) => {
      if (arrived) setStatus('ready')
    })
    return () => made.destroy()
  }, [tour, first, calm, onFail, showViewer])

  // Once standing somewhere, get the next point ready to fly to, then fetch the other rooms.
  useEffect(() => {
    if (status !== 'ready' || navigator.connection?.saveData) return
    const { space, room: name } = tour.points.find((p) => p.id === here)
    const door = tour.doors?.find((d) => d.from === here || d.to === here)
    const next =
      tour.points.find((p) => p.id !== here && p.space === space && p.room === name)?.id ||
      (door && (door.from === here ? door.to : door.from))
    const { preload, fetchAll } = engine.current
    Promise.resolve(next && preload(next)).then(fetchAll)
  }, [status, here, tour])

  // Where the room buttons stand in one row, keep the present room in the middle of it.
  useEffect(() => {
    const row = roomRow.current
    const on = row?.querySelector('[aria-pressed="true"]')
    if (on) row.scrollTo({ left: on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' })
  }, [here, calm])

  const latest = useRef(0)
  const go = async (id, options) => {
    if (id === here) return
    const mine = ++latest.current
    const before = here
    setHere(id)
    setStatus('moving')
    const arrived = await engine.current.go(id, options)
    if (mine !== latest.current) return
    setStatus('ready')
    if (arrived) onChange(tour.points.find((p) => p.id === id).room)
    else setHere(before)
  }

  const point = tour.points.find((p) => p.id === here)
  const angles = tour.points.filter((p) => p.room === point.room)
  const mapName = t(unit.category === 'retail' ? 'selector.tour.mapShop' : 'selector.tour.map')
  const roomName = (name) => t(`selector.rooms.${name}`)
  const pointName = (p) => {
    const all = tour.points.filter((q) => q.room === p.room)
    return all.length > 1 ? `${roomName(p.room)} · ${t('selector.tour.angle')} ${all.indexOf(p) + 1}` : roomName(p.room)
  }

  return (
    <div className="relative h-full overflow-hidden bg-ink text-white">
      <div
        ref={box}
        role="group"
        tabIndex={0}
        aria-label={`${pointName(point)}. ${t('selector.tour.keys')}`}
        className="absolute inset-0 cursor-grab touch-none select-none outline-offset-[-4px] active:cursor-grabbing"
        onKeyDown={(event) => {
          if (!KEYS[event.key] || event.target !== event.currentTarget) return
          event.preventDefault()
          engine.current.turn(...KEYS[event.key])
        }}
      >
        {tour.points.map((p) => (
          <button
            key={p.id}
            ref={(node) => {
              marks.current[p.id] = node
            }}
            type="button"
            style={{ visibility: 'hidden' }}
            onPointerDown={(event) => event.stopPropagation()}
            onClick={() => go(p.id)}
            aria-label={`${t('selector.tour.goTo')}: ${pointName(p)}`}
            className="group absolute left-0 top-0 z-10 grid h-14 w-14 cursor-pointer place-items-center rounded-full"
          >
            <span aria-hidden="true" className="absolute h-10 w-10 rounded-full bg-white/30 motion-safe:animate-ping" />
            <span
              aria-hidden="true"
              className="relative grid h-7 w-7 place-items-center rounded-full border-[3px] border-white bg-terracotta shadow-lg shadow-black/40 transition-transform duration-200 group-hover:scale-125 group-focus-visible:scale-125 group-data-[side=left]:h-9 group-data-[side=left]:w-9 group-data-[side=right]:h-9 group-data-[side=right]:w-9"
            >
              <ChevronLeft className="hidden h-5 w-5 group-data-[side=left]:block" strokeWidth={3} />
              <ChevronRight className="hidden h-5 w-5 group-data-[side=right]:block" strokeWidth={3} />
            </span>
            <span aria-hidden="true" className="absolute top-full -mt-1.5 whitespace-nowrap rounded-full bg-ink/75 px-2.5 py-1 text-xs font-medium group-data-[side=left]:-left-6 group-data-[side=right]:-right-6">
              {p.room === point.room ? `${t('selector.tour.angle')} ${angles.indexOf(p) + 1}` : roomName(p.room)}
            </span>
          </button>
        ))}
      </div>

      {status === 'loading' && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center bg-ink" role="status">
          <span className="flex items-center gap-3 text-sm text-white/80">
            <LoaderCircle className="h-6 w-6 motion-safe:animate-spin" aria-hidden="true" />
            {t('selector.tour.loading')}
          </span>
        </div>
      )}

      <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-start justify-between gap-3 bg-linear-to-b from-ink/55 to-transparent p-4 pb-8 sm:p-6 sm:pb-10">
        <Button onClick={onClose} className="pointer-events-auto">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t('selector.backToPlan')}
        </Button>
        <p className="text-sm text-white/85 sm:text-right [text-shadow:0_1px_4px_rgb(0_0_0/0.6)]">
          {spaceNumber(t, unit)} · {spaceTitle(t, unit)}
          <span className="block text-xs text-white/70">{t('common.illustrative')}</span>
        </p>
      </div>

      <p
        className={`pointer-events-none absolute left-1/2 top-40 -translate-x-1/2 sm:top-24 whitespace-nowrap rounded-full bg-ink/75 px-4 py-2 text-sm transition-opacity duration-500 ${
          status === 'ready' && !looked ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {t('selector.tour.hint')}
      </p>

      {tour.map && (
        <div className="pointer-events-none absolute right-3 top-24 z-20 flex w-72 [@media(max-height:600px)]:w-40 flex-col items-end gap-2 sm:right-6 lg:w-80">
          <button type="button" aria-expanded={mapOpen} onClick={() => setMapOpen(!mapOpen)} className={`${chip} pointer-events-auto flex items-center whitespace-nowrap gap-2 ${mapOpen ? chipOn : chipOff}`}>
            {mapOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <MapIcon className="h-4 w-4" aria-hidden="true" />}
            {mapName}
          </button>
          {mapOpen && (
            <div className="pointer-events-auto w-full">
              <TourMap tour={tour} here={here} nameOf={pointName} viewer={viewer} label={mapName} goTo={t('selector.tour.goTo')} onGo={go} />
            </div>
          )}
        </div>
      )}

      <div ref={footer} className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 bg-linear-to-t from-ink/75 to-transparent px-3 pb-4 pt-8 sm:pb-6">
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2">
          <p aria-live="polite" className="mr-2 flex items-center gap-2 font-display text-2xl font-semibold [text-shadow:0_1px_6px_rgb(0_0_0/0.6)] sm:text-3xl">
            {roomName(point.room)}
            {status === 'moving' && <LoaderCircle className="h-4 w-4 opacity-70 motion-safe:animate-spin" aria-hidden="true" />}
          </p>
          {angles.length > 1 &&
            angles.map((p, i) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={p.id === here}
                aria-label={`${t('selector.tour.angle')} ${i + 1}`}
                onClick={() => go(p.id)}
                className={`${chip} w-11 px-0! ${p.id === here ? chipOn : chipOff}`}
              >
                {i + 1}
              </button>
            ))}
        </div>
        <div
          ref={roomRow}
          role="group"
          aria-label={t('selector.tour.rooms')}
          // With many rooms the buttons would cover half a phone: there they stand in one row that is swiped.
          className={`pointer-events-auto relative flex max-w-full flex-wrap justify-center gap-2 ${rooms.length > 12 ? 'max-sm:w-full max-sm:flex-nowrap max-sm:justify-start max-sm:overflow-x-auto max-sm:overscroll-x-contain max-sm:[scrollbar-width:none] max-sm:*:shrink-0' : ''}`}
        >
          {rooms.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === point.room}
              onClick={() => name !== point.room && go(tour.points.find((p) => p.room === name).id, { direct: true })}
              className={`${chip} max-sm:px-3 max-sm:text-[0.8125rem] ${name === point.room ? chipOn : chipOff}`}
            >
              {roomName(name)}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
