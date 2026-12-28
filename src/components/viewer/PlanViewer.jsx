import { useReducedMotion } from 'framer-motion'
import { ArrowLeft, Expand, LoaderCircle, Minus, Plus, RotateCcw, RotateCw, X } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { formatArea } from '../../data/format'
import { findSpace } from '../../data/nexus12Manifest'
import { isoRender, roomRenders } from '../../data/renders'
import { useLanguage } from '../../i18n/LanguageContext'
import SlidingMarker from '../ui/SlidingMarker'
import { loadEngine } from './loadEngine'
import MeasuredPlan from './MeasuredPlan'
import Plan2D from './Plan2D'
import { roomName, roomsOf } from './rooms'
import SizeTable from './SizeTable'
import { usePlan } from './usePlan'

const MODES = ['2d', '3d']
// Where the camera waits in each way of looking.
const MODE_VIEW = { '2d': 'flat', '3d': 'top' }
const KEYS = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }
const ZOOMS = [1, 1.5, 2.2, 3.2] // of the drawing
const round = 'grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/20 bg-ink/70 text-white transition-[background-color,border-color,scale] duration-200 hover:border-white/60 hover:bg-ink active:scale-95'

const CONTROLS = [
  ['left', RotateCw, 'turn', -45],
  ['right', RotateCcw, 'turn', 45],
  ['zoomOut', Minus, 'zoom', 1 / 1.35],
  ['zoomIn', Plus, 'zoom', 1.35],
]

/** Buttons that turn and zoom the model from outside. */
function Controls({ act }) {
  const { t } = useLanguage()
  return CONTROLS.map(([name, Icon, action, amount]) => (
    <button key={name} type="button" onClick={() => act(action, amount)} aria-label={t(`plan.controls.${name}`)} title={t(`plan.controls.${name}`)} className={round}>
      <Icon className="h-4 w-4" aria-hidden="true" />
    </button>
  ))
}

/**
 * A space as a measured drawing or as a furnished 3D model. Every room can be
 * stepped into and looked around.
 *
 * `full` is the full-screen version (see PlanDialog). Inline, `onExpand(room)` opens it;
 * small screens go there by themselves when a room is chosen. `action` is a button for the
 * middle of the row above the picture; it gets a line of its own where the row is narrow.
 */
export default function PlanViewer({ id, full, startRoom = null, onExpand, action, stageClassName = '' }) {
  const { t, language } = useLanguage()
  const calm = useReducedMotion()
  const space = findSpace(id)
  const plan = usePlan(id)
  const stage = useRef(null)
  const engine = useRef(null)
  const marks = useRef({})
  const [status, setStatus] = useState('loading') // 'loading' | 'ready' | 'failed'
  const [shownId, setShownId] = useState(null) // the space whose model stands
  const [mode, setMode] = useState('3d')
  const [room, setRoom] = useState(null)
  const [visit, setVisit] = useState(0) // counts room changes, for the fade between rooms
  const [picture, setPicture] = useState(null)
  const [zoom, setZoom] = useState(0) // a place in ZOOMS
  const [size, setSize] = useState([0, 0])
  const [touched, setTouched] = useState(false)

  // A new space starts outside again, in the way of looking the visitor chose.
  const [previousId, setPreviousId] = useState(id)
  if (id !== previousId) {
    setPreviousId(id)
    setRoom(null)
    setPicture(null)
    setZoom(0)
  }

  useEffect(() => {
    const stop = new AbortController()
    const fail = (error) => {
      if (error) console.warn('The 3D view cannot run here:', error)
      if (stop.signal.aborted) return
      engine.current?.destroy()
      engine.current = null
      setRoom(null)
      setStatus('failed')
    }
    loadEngine()
      .then(({ createEngine }) =>
        !stop.signal.aborted && createEngine({
          box: stage.current,
          calm,
          signal: stop.signal,
          onLost: () => fail(),
          onFrame: (list, inside) => {
            for (const { id: name, x, y } of list) {
              const mark = marks.current[name]
              if (!mark) continue
              mark.style.visibility = inside ? 'hidden' : 'visible'
              mark.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`
            }
          },
        }),
      )
      .then((made) => {
        if (!made) return
        if (stop.signal.aborted) {
          made.destroy()
          return
        }
        engine.current = made
        setStatus('ready')
      })
      .catch(fail)
    return () => {
      stop.abort()
      engine.current?.destroy()
      engine.current = null
    }
  }, [calm])

  useEffect(() => {
    const observer = new ResizeObserver(([{ contentRect }]) => setSize([contentRect.width, contentRect.height]))
    observer.observe(stage.current)
    return () => observer.disconnect()
  }, [])

  const go = useCallback((name) => {
    setRoom(name)
    setVisit((n) => n + 1)
    engine.current.enter(name)
  }, [])

  const start = useRef(startRoom)
  const wantedView = useRef('top')
  useEffect(() => {
    wantedView.current = MODE_VIEW[mode]
  }, [mode])
  useEffect(() => {
    if (status !== 'ready' || !plan) return
    // After a paint, so the drawing is on screen before the model is put together.
    let wanted = true
    const timer = setTimeout(() => {
      engine.current
        .load(plan, findSpace(id), {
          preset: wantedView.current,
          rise: wantedView.current === 'top' && !start.current,
          onReady() {
            if (!wanted) return
            setShownId(id)
            if (start.current) go(start.current)
            start.current = null
          },
        })
        .catch((error) => {
          console.warn('The 3D view cannot run here:', error)
          if (wanted) setStatus('failed')
        })
    }, 60)
    return () => {
      wanted = false
      clearTimeout(timer)
    }
  }, [status, plan, id, go])

  const standing = status === 'ready' && shownId === id && plan
  // The points are on the page from now on, and the picture may not move again to place them.
  useLayoutEffect(() => {
    if (standing) engine.current?.report()
  }, [standing])
  useEffect(() => {
    if (standing) engine.current?.lock(mode !== '3d')
  }, [standing, mode])

  const changeMode = (next) => {
    setMode(next)
    setRoom(null)
    setPicture(null)
    if (standing) engine.current.preset(MODE_VIEW[next], 1100)
  }
  const backAbove = () => {
    setRoom(null)
    engine.current.preset('top')
  }
  const act = (action, amount) => engine.current[action](amount, 0)
  const openRoom = (name) => {
    if (!standing) return
    setTouched(true)
    if (onExpand && matchMedia('(max-width: 63.99rem)').matches) {
      onExpand(name)
      return
    }
    setPicture(null)
    setMode('3d')
    go(name)
  }

  const nameOf = (name) => roomName(t, plan, name)
  const areaOf = (area) => formatArea(area, language)
  const spaceName = `${t('selector.unit')} ${id}`
  const pictures = roomRenders(space)
  const failed3d = status === 'failed' && mode !== '2d'
  const outside3d = standing && mode === '3d' && !room && !picture
  const measured = plan && mode === '2d' && !picture
  const segment = (on) => `relative min-h-11 flex-1 whitespace-nowrap px-3 text-xs font-semibold transition-colors sm:px-5 ${on ? 'text-white' : full ? 'text-white/75 hover:text-white' : 'text-navy hover:text-terracotta-ink'}`
  const chip = (on) =>
    `min-h-11 shrink-0 rounded-full border px-3.5 text-xs font-medium transition-[color,background-color,border-color,scale] duration-200 active:scale-95 ${
      on ? 'border-terracotta-dark bg-terracotta-dark text-white' : full ? 'border-white/25 text-white/90 hover:border-white' : 'border-navy/15 bg-white text-navy hover:border-terracotta hover:text-terracotta-ink'
    }`

  return (
    <div className={`flex min-w-0 flex-col gap-3 ${full ? 'h-full min-h-0' : ''}`}>
      <div className="@container">
        <div className={`items-center justify-between gap-x-2 gap-y-3 ${action ? 'grid grid-cols-[auto_auto] @xl:grid-cols-[minmax(min-content,1fr)_auto_minmax(min-content,1fr)]' : 'flex'}`}>
          <div role="group" aria-label={t('plan.modeLabel')} className={`relative flex min-w-44 justify-self-start overflow-hidden rounded-full border ${full ? 'border-white/20 bg-white/5' : 'border-navy/10 bg-white'}`}>
            <SlidingMarker index={MODES.indexOf(mode)} count={MODES.length} className="inset-y-0 rounded-full bg-navy ring-1 ring-white/15" />
            {MODES.map((name) => (
              <button key={name} type="button" aria-pressed={mode === name} onClick={() => changeMode(name)} className={`${segment(mode === name)} basis-0`}>
                {t(`plan.modes.${name}`)}
              </button>
            ))}
          </div>
          {action && <div className="grid @max-xl:order-last @max-xl:col-span-2">{action}</div>}
          {/* Keeps its place in the drawing, so that nothing in the row moves. */}
          <button type="button" aria-pressed={!room} disabled={!standing} onClick={backAbove} className={`${chip(!room)} justify-self-end ${standing && mode === '3d' ? '' : 'invisible'}`}>
            {t('plan.above')}
          </button>
        </div>
      </div>

      <div className={full ? `flex min-h-0 flex-1 flex-col gap-3 ${mode === '2d' ? 'overflow-y-auto lg:flex-row lg:overflow-visible' : ''}` : 'contents'}>
        <div
          className={`plan-stage relative w-full overflow-hidden rounded-xl text-white ${full ? (mode === '2d' ? 'h-[62dvh] shrink-0 lg:h-auto lg:shrink lg:flex-1' : 'min-h-0 flex-1') : `${mode === '2d' ? 'aspect-square sm:aspect-[4/3]' : 'aspect-[4/3]'} ${stageClassName}`}`}
          aria-busy={status === 'loading' || (status === 'ready' && !standing)}
        >
          {/* The 3D view puts its canvas in here. */}
          <div
            ref={stage}
            data-wheel={full ? 'zoom' : undefined}
            role="group"
            tabIndex={standing && mode === '3d' ? 0 : -1}
            aria-label={`${spaceName}. ${room ? `${nameOf(room)}. ` : ''}${t('plan.keys')}`}
            onPointerDown={() => setTouched(true)}
            onKeyDown={(event) => {
              if (!KEYS[event.key] || event.target !== event.currentTarget || mode !== '3d') return
              event.preventDefault()
              engine.current?.turn(...KEYS[event.key])
            }}
            className={`absolute inset-0 select-none -outline-offset-4 ${mode === '3d' && standing ? 'cursor-grab active:cursor-grabbing' : ''} ${
              full || room ? 'touch-none' : 'touch-pan-y'
            } ${status === 'failed' ? 'invisible' : ''}`}
          >
            {/* Points to step inside. The buttons under the picture do the same for the keyboard. */}
            {standing &&
              roomsOf(plan).map(({ id: name }) => (
                <button
                  key={`${id}-${name}`}
                  ref={(node) => {
                    marks.current[name] = node
                  }}
                  type="button"
                  tabIndex={-1}
                  aria-hidden="true"
                  data-mark={name}
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={() => openRoom(name)}
                  style={{ visibility: 'hidden' }}
                  className={`group absolute left-0 top-0 grid h-9 w-9 place-items-center rounded-full transition-opacity duration-300 hover:z-10 ${outside3d ? '' : 'pointer-events-none opacity-0'}`}
                >
                  <span className="absolute h-6 w-6 rounded-full bg-terracotta/40 motion-safe:animate-ping" />
                  <span className="relative h-4 w-4 rounded-full border-2 border-white bg-terracotta shadow-lg shadow-black/50 transition-transform duration-200 group-hover:scale-125" />
                  <span className="pointer-events-none absolute top-full -mt-0.5 whitespace-nowrap rounded-full bg-ink/90 px-2.5 py-1 text-[0.6875rem] font-medium opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                    {nameOf(name)}
                  </span>
                </button>
              ))}
          </div>

          {/* A short dip to dark between two rooms. */}
          {room && visit > 1 && <span key={visit} aria-hidden="true" className="plan-dip pointer-events-none absolute inset-0 bg-ink" />}

          {/* The drawing the model rises from, while it is being put together. */}
          {plan && status !== 'failed' && (
            <div className={`plan-stage pointer-events-none absolute inset-0 transition-opacity duration-500 ${mode === '3d' && !standing ? 'opacity-100' : 'opacity-0'}`}>
              <Plan2D plan={plan} className="h-full w-full" />
            </div>
          )}

          {measured && size[0] > 0 && (
            <div className="plan-sheet absolute inset-0">
              <MeasuredPlan
                key={id}
                plan={plan}
                label={`${t('plan.drawing')}: ${spaceName}`}
                nameOf={nameOf}
                areaOf={areaOf}
                onRoom={standing ? openRoom : undefined}
                space={size}
                zoom={ZOOMS[zoom]}
              />
              <div className={`absolute bottom-3 flex gap-1.5 ${full || !onExpand ? 'right-3' : 'right-[3.875rem]'}`}>
                {[
                  ['zoomOut', Minus, -1],
                  ['zoomIn', Plus, 1],
                ].map(([name, Icon, step]) => (
                  <button key={name} type="button" disabled={!ZOOMS[zoom + step]} onClick={() => setZoom(zoom + step)} aria-label={t(`plan.controls.${name}`)} title={t(`plan.controls.${name}`)} className={`${round} disabled:opacity-40`}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {failed3d && (
            <>
              {isoRender(space) && <img src={isoRender(space)} alt={`${t('selector.planAlt')}: ${spaceName}`} className="absolute inset-0 h-full w-full object-contain" />}
              <p className="absolute inset-x-3 bottom-3 mx-auto w-fit rounded-xl bg-ink/85 px-4 py-2 text-center text-xs">{t('plan.no3d')}</p>
            </>
          )}

          {picture && <img src={picture} alt={`${spaceName}. ${t('common.illustrative')}`} className="absolute inset-0 h-full w-full bg-ink object-contain" />}

          {status !== 'failed' && !standing && !measured && (
            <p role="status" className="pointer-events-none absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-ink/85 px-4 py-2 text-xs">
              <LoaderCircle className="h-4 w-4 motion-safe:animate-spin" aria-hidden="true" />
              {t('plan.loading')}
            </p>
          )}

          {(room || picture) && (
            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 bg-linear-to-b from-ink/60 to-transparent p-3 pb-8">
              <button
                type="button"
                onClick={() => (picture ? setPicture(null) : backAbove())}
                className="pointer-events-auto inline-flex min-h-11 items-center gap-2 rounded-full bg-terracotta-dark px-4 text-xs font-semibold shadow-lg transition-[background-color,scale] duration-200 hover:bg-terracotta-ink active:scale-95"
              >
                {picture ? <X className="h-4 w-4" aria-hidden="true" /> : <ArrowLeft className="h-4 w-4" aria-hidden="true" />}
                {t('plan.back')}
              </button>
              {room && (
                <p aria-live="polite" className="font-display pt-1.5 text-right text-2xl font-semibold leading-tight [text-shadow:0_1px_6px_rgb(0_0_0/0.7)]">
                  {nameOf(room)}
                </p>
              )}
            </div>
          )}

          {!full && onExpand && !room && !picture && (measured || status !== 'failed') && (
            <button type="button" onClick={() => onExpand(null)} aria-label={t('plan.expand')} title={t('plan.expand')} className={`${round} absolute right-3 ${measured ? 'bottom-3' : 'top-3'}`}>
              <Expand className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          {outside3d && <div className="absolute bottom-3 right-3 flex gap-1.5 max-sm:hidden"><Controls act={act} /></div>}
          {standing && mode === '3d' && !picture && (
            <p className={`pointer-events-none absolute left-3 max-w-[calc(100%-5.5rem)] rounded-2xl bg-ink/80 px-3 py-1.5 text-xs ${room ? 'bottom-3' : 'top-3 max-sm:hidden'} transition-opacity duration-500 ${touched && !room ? 'opacity-0' : room && visit > 1 ? 'opacity-0' : 'opacity-100'}`}>
              {t(room ? 'plan.lookHint' : 'plan.turnHint')}
            </p>
          )}
        </div>

        {plan && mode === '2d' && (
          <div className={full ? 'shrink-0 lg:w-96 lg:overflow-y-auto' : ''}>
            <SizeTable plan={plan} total={space.area} nameOf={nameOf} areaOf={areaOf} onRoom={standing ? openRoom : undefined} dark={full} />
          </div>
        )}
      </div>

      {/* On phones the plan fills the picture, so these stand under it. They keep their place while inside a room. */}
      {standing && mode === '3d' && !picture && (
        <div className={`flex items-center justify-between gap-3 sm:hidden ${room ? 'invisible' : ''}`}>
          <p className={`text-pretty text-xs leading-snug ${full ? 'text-white/80' : 'text-slate-600'}`}>{t('plan.turnHint')}</p>
          <div className="flex shrink-0 gap-1.5 text-white"><Controls act={act} /></div>
        </div>
      )}

      {plan && status !== 'failed' && mode === '3d' && (
        <div
          role="group"
          aria-label={t('plan.roomsLabel')}
          className={`flex gap-1.5 ${full ? 'max-sm:overflow-x-auto max-sm:pb-1 sm:flex-wrap sm:justify-center' : 'flex-wrap justify-center'}`}
        >
          {roomsOf(plan).map(({ id: name, area }) => (
            <button key={name} type="button" aria-pressed={room === name} disabled={!standing} onClick={() => openRoom(name)} className={chip(room === name)}>
              {nameOf(name)}
              <span className="ml-1.5 tabular-nums opacity-70">{areaOf(area)}</span>
            </button>
          ))}
        </div>
      )}

      {pictures.length > 0 && (
        <div role="group" aria-label={t('plan.pictures')} className="flex justify-center gap-2 overflow-x-auto">
          {pictures.map(({ view: name, src }) => (
            <button key={name} type="button" aria-pressed={picture === src} aria-label={`${t('plan.pictures')}: ${name}`} onClick={() => setPicture(src)} className="h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-white/20">
              <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      <p className={`text-pretty text-center text-[0.6875rem] leading-relaxed ${full ? 'text-white/70' : 'text-slate-600'}`}>
        {mode === '3d' && t('plan.note')}
        {plan?.assumed ? ` ${t('plan.assumedWindows')}` : ''}
      </p>
    </div>
  )
}
