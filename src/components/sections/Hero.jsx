import { AnimatePresence, motion } from 'framer-motion'
import { Building2, Crown, Dumbbell, Grid2x2, Layers, Star } from 'lucide-react'
import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import { getFloor } from '../../data/floorsData'
import { useFloorSelection } from '../../hooks/useFloorSelection'
import { useLanguage } from '../../i18n/LanguageContext'
import ExitSync from '../hero/ExitSync'
import HeroCopy from '../hero/HeroCopy'
import HeroExplorer from '../hero/HeroExplorer'
import HeroFacade from '../hero/HeroFacade'
import { MORPH } from '../hero/motion'
import { useGlide } from '../hero/useGlide'
import LotusIcon from '../ui/LotusIcon'

// Each number stands between two icons.
const STATS = {
  floors: [Building2, Layers],
  offices: [LotusIcon, Dumbbell],
  residential: [Building2, Grid2x2],
  penthouse: [Crown, Star],
}
const NAVBAR_HEIGHT = 80

// On large screens the text and the photo overlap in the middle column, where the
// photo is cut at an angle.
const HERO_GRID = 'lg:grid-cols-[41.4%_13.8%_minmax(0,1fr)]'
const EXPANDED_GRID = 'grid-cols-[4.5rem_minmax(0,1fr)] lg:grid-rows-[auto_auto_1fr]'
const GRIDS = {
  hero: HERO_GRID,
  floors: `${EXPANDED_GRID} lg:grid-cols-[min(56%,calc(var(--stage-height)*1.2))_minmax(0,1fr)]`,
  // The plan is the subject here, so it gets the wider column.
  plan: `${EXPANDED_GRID} lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)]`,
}

/**
 * The first screen. "View floors" or the photo turns it, in place, into the
 * floor selector; Close or Escape turns it back. Other sections can open it
 * with `ref.current.openFloors()`.
 */
export default function Hero({ ref }) {
  const { t } = useLanguage()
  const selection = useFloorSelection()
  const [isFloorSelectorExpanded, setIsFloorSelectorExpanded] = useState(false)
  const [isPlanOpen, setIsPlanOpen] = useState(false)
  const view = isFloorSelectorExpanded ? (isPlanOpen ? 'plan' : 'floors') : 'hero'

  // The layout follows once what is leaving has gone, so it changes only once.
  const [layoutView, setLayoutView] = useState(view)
  const latestView = useRef(view)
  const previousLayout = useRef(view)
  const settle = useCallback(() => setLayoutView(latestView.current), [])
  // Switching floors ⇄ plan. While the whole Hero is closing, `settle` handles it.
  const settleInside = useCallback(() => latestView.current !== 'hero' && settle(), [settle])

  const sectionRef = useRef(null)
  const titleRef = useRef(null)
  const buttonTrigger = useRef(null)
  const photoTrigger = useRef(null)
  const lastTrigger = useRef(buttonTrigger)
  const glideTo = useGlide(MORPH)

  const show = (next) => {
    latestView.current = next
    setIsFloorSelectorExpanded(next !== 'hero')
    setIsPlanOpen(next === 'plan')
    selection.setHoveredLevel(null)
  }
  const expandFrom = (trigger) => {
    lastTrigger.current = trigger
    show('floors')
  }
  const viewPlan = () => {
    selection.selectUnit(selection.shown.id)
    show('plan')
  }

  // Choosing what is already chosen opens its plan, like the button on its card.
  // A floor with a single home counts as that home.
  const pick = {
    ...selection,
    selectUnit(id) {
      if (view === 'floors' && id === selection.selected.id) show('plan')
      else selection.selectUnit(id)
    },
    selectFloor(level) {
      if (view === 'floors' && level === selection.selected.level && getFloor(level).units.length === 1) show('plan')
      else selection.selectFloor(level)
    },
  }

  useImperativeHandle(ref, () => ({
    openFloors() {
      // Already open: nothing will change below, so go up to it from here.
      if (view === 'floors' && layoutView === 'floors') {
        titleRef.current?.focus({ preventScroll: true })
        glideTo(0)
      } else expandFrom(buttonTrigger)
    },
  }))

  // After each change: move keyboard focus with the content, and if the top of
  // the Hero (with its Close button) is above the screen, glide back up to it.
  useLayoutEffect(() => {
    if (previousLayout.current === layoutView) return
    previousLayout.current = layoutView
    const target = layoutView === 'hero' ? lastTrigger.current.current : titleRef.current
    target?.focus({ preventScroll: true })
    const { top } = sectionRef.current.getBoundingClientRect()
    if (top < NAVBAR_HEIGHT - 1) glideTo(window.scrollY + top - NAVBAR_HEIGHT)
  }, [layoutView, glideTo])

  // Escape steps back: plan → floors → default Hero.
  useEffect(() => {
    if (view === 'hero') return
    const onKeyDown = (event) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      // An open room preview or mobile menu handles its own Escape.
      if (document.querySelector('dialog[open], #page[inert]')) return
      if (sectionRef.current.getBoundingClientRect().bottom < NAVBAR_HEIGHT) return
      show(view === 'plan' ? 'floors' : 'hero')
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  return (
    <section id="building" ref={sectionRef} className="hero-surface text-white">
      {isFloorSelectorExpanded && <h1 className="sr-only">{Object.values(t('hero.title')).join(' ')}</h1>}
      <div
        className={`grid [--stage-height:max(34rem,calc(100dvh-12rem))] lg:min-h-(--stage-height) ${
          GRIDS[layoutView]
        }`}
      >
        <ExitSync onExit={settle}>
          <AnimatePresence mode="wait">
            {isFloorSelectorExpanded ? (
              <HeroExplorer
                key="explorer"
                planOpen={isPlanOpen}
                opening={layoutView === 'hero'}
                selection={pick}
                titleRef={titleRef}
                onViewPlan={viewPlan}
                onBack={() => show('floors')}
                onClose={() => show('hero')}
                onSwapped={settleInside}
              />
            ) : (
              <HeroCopy
                key="copy"
                triggerRef={buttonTrigger}
                onExplore={() => expandFrom(buttonTrigger)}
                delay={layoutView === 'hero' ? 0 : 0.3}
              />
            )}
          </AnimatePresence>
        </ExitSync>

        <HeroFacade
          view={layoutView}
          leaving={(view === 'hero') !== (layoutView === 'hero')}
          selection={pick}
          triggerRef={photoTrigger}
          onExplore={() => expandFrom(photoTrigger)}
          onViewPlan={viewPlan}
        />
      </div>

      <motion.dl
        layout="position"
        layoutDependency={layoutView}
        transition={{ layout: MORPH }}
        aria-label={t('stats.label')}
        className="relative grid grid-cols-2 border-t border-terracotta/50 bg-midnight text-white lg:grid-cols-4"
      >
        {Object.entries(STATS).map(([key, [Before, After]]) => (
          <div
            key={key}
            className="flex min-h-28 flex-col-reverse items-center justify-center gap-1.5 border-white/10 px-4 py-5 text-center max-lg:border-b max-lg:odd:border-r lg:border-r lg:last:border-r-0 lg:last:pr-24 xl:last:pr-14"
          >
            <dt className="text-xs font-medium uppercase tracking-[0.08em] text-[#b3c0d1]">{t(`stats.${key}.label`)}</dt>
            <dd className="flex items-center gap-2.5 whitespace-nowrap font-display text-[2rem] font-semibold leading-none text-terracotta">
              <Before className="h-6 w-6 shrink-0 text-sand" strokeWidth={1.4} aria-hidden="true" />
              {t(`stats.${key}.value`)}
              <After className="h-6 w-6 shrink-0 text-sand/45 max-[374px]:hidden" strokeWidth={1.4} aria-hidden="true" />
            </dd>
          </div>
        ))}
      </motion.dl>
    </section>
  )
}
