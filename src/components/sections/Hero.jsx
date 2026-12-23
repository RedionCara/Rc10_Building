import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import { useFloorSelection } from '../../hooks/useFloorSelection'
import { useLanguage } from '../../i18n/LanguageContext'
import ExitSync from '../hero/ExitSync'
import HeroCopy from '../hero/HeroCopy'
import HeroExplorer from '../hero/HeroExplorer'
import HeroFacade from '../hero/HeroFacade'
import { MORPH } from '../hero/motion'
import { useGlide } from '../hero/useGlide'

const STATS = ['floors', 'offices', 'residential', 'penthouse']
const NAVBAR_HEIGHT = 80

const EXPANDED_GRID =
  'grid-cols-[4.5rem_minmax(0,1fr)] lg:grid-cols-[min(56%,calc(var(--stage-height)*1.1))_minmax(0,1fr)] lg:grid-rows-[auto_auto_1fr]'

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
    <section id="building" ref={sectionRef} className="bg-navy text-white">
      {isFloorSelectorExpanded && <h1 className="sr-only">{t('hero.title')}</h1>}
      <div
        className={`grid [--stage-height:max(34rem,calc(100dvh-12rem))] lg:min-h-(--stage-height) ${
          layoutView === 'hero' ? 'lg:grid-cols-2' : EXPANDED_GRID
        }`}
      >
        <ExitSync onExit={settle}>
          <AnimatePresence mode="wait">
            {isFloorSelectorExpanded ? (
              <HeroExplorer
                key="explorer"
                planOpen={isPlanOpen}
                opening={layoutView === 'hero'}
                selection={selection}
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
          selection={selection}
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
        className="relative grid grid-cols-2 border-t border-white/10 bg-navy text-white lg:grid-cols-4"
      >
        {STATS.map((key) => (
          <div
            key={key}
            className="flex min-h-28 flex-col-reverse items-center justify-center gap-1 border-white/10 px-4 py-5 text-center max-lg:border-b max-lg:odd:border-r lg:border-r lg:last:border-r-0"
          >
            <dt className="text-xs font-medium uppercase tracking-[0.1em] text-white/70">{t(`stats.${key}.label`)}</dt>
            <dd className="font-display text-4xl font-semibold text-terracotta">{t(`stats.${key}.value`)}</dd>
          </div>
        ))}
      </motion.dl>
    </section>
  )
}
