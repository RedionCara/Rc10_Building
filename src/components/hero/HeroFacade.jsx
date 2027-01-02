import { AnimatePresence, motion } from 'framer-motion'
import { MoveHorizontal } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { entranceOf } from '../../data/entrances'
import { IMAGES } from '../../data/images'
import { useLanguage } from '../../i18n/LanguageContext'
import { getFloor } from '../../data/floorsData'
import { bandAnchor, FRAMES, frameFor } from '../selector/facade'
import FloorBands from '../selector/FloorBands'
import { UnitCardSwap } from '../selector/UnitCard'
import { EXIT, MORPH, REVEAL_DELAY, STAGGER } from './motion'
import ShopArrival from './ShopArrival'
import TurnControls from './TurnControls'
import { useTurntable } from './useTurntable'

// Where the stage sits for each view, and which part of the photo it favours
// (--fx, --fy: 0 = left/top, 1 = right/bottom). In the default Hero one side is
// cut at an angle (--cut-*). See .facade-stage in index.css.
const STAGE = {
  hero:
    'group aspect-[4/5] sm:aspect-[4/3] lg:col-span-2 lg:col-start-2 lg:row-start-1 lg:aspect-auto [--fx:0.5] [--fy:0.5] lg:[--fx:0] ' +
    '[--cut-left:9%] lg:[--cut-bottom:23.6%] lg:[--cut-left:0%]',
  floors:
    'order-4 mr-4 h-[max(30rem,82vw)] rounded-xl sm:mr-8 lg:order-none lg:col-start-1 lg:row-span-3 lg:row-start-1 lg:mr-0 lg:h-auto lg:rounded-none ' +
    '[--fx:0.5] [--fy:0.5] lg:[--fx:0]',
  // On small screens the plan needs the room, so the building becomes a strip
  // centred on the chosen floor. On large ones it stays in view beside the plan.
  plan:
    'order-2 col-span-2 h-36 lg:sticky lg:top-20 lg:order-none lg:col-span-1 lg:col-start-1 lg:row-span-3 lg:row-start-1 lg:h-[max(34rem,calc(100dvh-5rem))] lg:self-start ' +
    '[--fx:0.5] [--fy:var(--floor)] lg:[--fx:0] lg:[--fy:0.5]',
}

/**
 * The building, which can be turned and seen from the street or from above. One
 * element for every view, so it morphs instead of being swapped. The stage crops;
 * the layer inside keeps the picture's proportions and carries the floor outlines,
 * which therefore stay on the façade.
 */
export default function HeroFacade({ view, leaving, selection, triggerRef, onExplore, onViewPlan }) {
  const { t } = useLanguage()
  const { shown, selected, isEnabled, setHoveredLevel, selectFloor, selectUnit } = selection
  // The slow zoom belongs to the opening of the site, not to coming back to this page.
  const [zoomed, setZoomed] = useState(false)
  const expanded = view !== 'hero'
  const settled = expanded && !leaving
  // Without a mouse the outlines are not seen in the default Hero.
  const turntable = useTurntable(expanded || window.matchMedia('(hover: hover)').matches)
  const { canvasRef, view: seen, ring, turning, turnTo, changeRing, handlers } = turntable
  const [towerX, floorY] = bandAnchor(seen, shown.level)

  // Choosing a shop takes the camera to its door. `shop` is the one it is at, or is flying to;
  // it only changes once the camera is back at the building.
  const [shop, setShop] = useState(null)
  const [away, setAway] = useState(false)
  const [turnedDown, setTurnedDown] = useState(null)
  const wanted = settled && view === 'floors' && turnedDown !== selected.id && entranceOf(selected.id) ? selected.id : null
  if (wanted !== shop && !away) setShop(wanted)
  if (turnedDown && turnedDown !== selected.id) setTurnedDown(null)
  const start = entranceOf(shop)?.frame
  const atStart = !turning && ring === 'street' && seen[0] === 0 && seen[1] === start
  useEffect(() => {
    if (!shop || away) return
    if (ring !== 'street') changeRing('street')
    turnTo(start)
  }, [shop, away, ring, start, changeRing, turnTo])
  const stayAtBuilding = useCallback(() => setTurnedDown(shop), [shop])
  // On the way and at the door the mouse is over a shop, not over a floor.
  const leaveBuilding = useCallback(
    (gone) => {
      setAway(gone)
      if (gone) setHoveredLevel(null)
    },
    [setHoveredLevel],
  )

  // A home on a side that cannot be seen: the building turns to show it.
  const lastSelected = useRef(selected.id)
  const seenRef = useRef(seen)
  useEffect(() => {
    seenRef.current = seen
  }, [seen])
  useEffect(() => {
    if (away || lastSelected.current === selected.id) return
    lastSelected.current = selected.id
    if (entranceOf(selected.id)) return
    turnTo(frameFor([seenRef.current[0], Math.round(seenRef.current[1]) % FRAMES], selected.side, getFloor(selected.level).units.length))
  }, [selected, turnTo, away])

  const morph = {
    layout: true,
    layoutDependency: view === 'plan' ? `plan-${shown.level}` : view,
    transition: { layout: MORPH },
  }

  return (
    <motion.div
      {...morph}
      id="hero-stage"
      {...handlers}
      className={`facade-stage touch-pan-y select-none overflow-hidden ${turning ? 'cursor-grabbing **:cursor-grabbing' : 'cursor-grab'} ${view === 'plan' ? 'max-lg:relative' : 'relative'} ${STAGE[view]}`}
      style={{ '--floor': floorY, '--tower': towerX }}
      onPointerLeave={() => setHoveredLevel(null)}
    >
      <motion.div {...morph} className="facade-photo">
        <div
          className={`h-full w-full ${zoomed ? '' : 'facade-settle'}`}
          onAnimationEnd={(event) => event.target === event.currentTarget && setZoomed(true)}
        >
          <div className="relative h-full w-full transition-transform duration-700 ease-premium group-hover:scale-[1.025] group-has-[:focus-visible]:scale-[1.025]">
            <img
              src={IMAGES['building-exterior']}
              alt={t(expanded ? 'selector.imageAlt' : 'hero.imageAlt')}
              fetchPriority="high"
              decoding="async"
              draggable={false}
              className="h-full w-full"
            />
            <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
            <FloorBands
              view={seen}
              unit={settled ? shown : null}
              isEnabled={isEnabled}
              onHover={setHoveredLevel}
              onSelect={settled ? selectFloor : undefined}
              onSelectUnit={selectUnit}
              className={`facade-bands transition-opacity duration-500 ${turning ? 'pointer-events-none **:pointer-events-none' : ''} ${
                settled ? 'opacity-100 delay-300' : 'opacity-0 group-hover:opacity-80 group-has-[:focus-visible]:opacity-80'
              }`}
            />
          </div>
        </div>
      </motion.div>

      <AnimatePresence initial={false}>
        {!expanded && !leaving && (
          <motion.button
            key="trigger"
            ref={triggerRef}
            type="button"
            aria-expanded={false}
            aria-controls="hero-stage"
            onClick={onExplore}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: 0.5, duration: 0.4 } }}
            exit={{ opacity: 0, transition: EXIT }}
            className="absolute inset-0 flex items-end justify-center p-6 pb-20 focus-visible:-outline-offset-4 focus-visible:outline-white sm:p-8 sm:pb-21 lg:pb-8 lg:pl-[21%]"
          >
            <span className="inline-flex min-h-11 items-center rounded-full border border-white/45 bg-ink/45 px-5 text-sm font-medium text-white shadow-xl shadow-ink/30 backdrop-blur-md transition-all duration-300 ease-premium group-hover:-translate-y-1 group-hover:bg-terracotta-dark group-has-[:focus-visible]:bg-terracotta-dark">
              {t('hero.photoHint')}
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Over the street. In the default Hero on large screens that place is taken, so there it is over the sky. */}
      <TurnControls
        key={expanded ? 'expanded' : 'hero'}
        turntable={turntable}
        className={`max-lg:inset-x-0 max-lg:bottom-3 max-lg:mx-auto lg:right-5 ${expanded ? 'lg:bottom-5' : 'lg:top-5'} ${view === 'plan' ? 'max-lg:hidden' : ''}`}
      />
      {!expanded && (
        <p
          className={`pointer-events-none absolute right-3 top-[calc(9%+0.25rem)] flex items-center gap-2 rounded-full bg-ink/45 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition-opacity duration-300 lg:right-5 lg:top-21 ${
            turntable.turned ? 'opacity-0' : ''
          }`}
        >
          <MoveHorizontal className="h-4 w-4" aria-hidden="true" />
          {t('hero.turn.hint')}
        </p>
      )}

      {shop && <ShopArrival key={shop} id={shop} open={wanted === shop} atStart={atStart} photo={canvasRef} onAway={leaveBuilding} onBack={stayAtBuilding} />}

      {/* Large screens only: below them the card is under the building, never over it. */}
      <AnimatePresence initial={false}>
        {settled && !away && (
          <motion.div
            key="card"
            className="facade-card max-lg:hidden"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0, transition: { duration: 0.45, delay: REVEAL_DELAY + STAGGER } }}
            exit={{ opacity: 0, x: -12, transition: EXIT }}
          >
            <UnitCardSwap unit={shown} onViewPlan={onViewPlan} onSeeEntrance={turnedDown && turnedDown === shown.id ? () => setTurnedDown(null) : undefined} />
          </motion.div>
        )}
        {settled && !away && (
          <motion.span
            key="connector"
            aria-hidden="true"
            className="facade-connector max-lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.3, delay: REVEAL_DELAY + STAGGER * 4 } }}
            exit={{ opacity: 0, transition: EXIT }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  )
}
