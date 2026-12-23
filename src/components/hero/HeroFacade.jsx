import { AnimatePresence, motion } from 'framer-motion'
import { MousePointerClick } from 'lucide-react'
import { IMAGES } from '../../data/images'
import { useLanguage } from '../../i18n/LanguageContext'
import { bandMiddle, HEIGHT } from '../selector/facade'
import FloorBands from '../selector/FloorBands'
import { UnitCardSwap } from '../selector/UnitCard'
import { EXIT, MORPH, REVEAL_DELAY, STAGGER } from './motion'

// Where the stage sits for each view, and which part of the photo it favours
// (--fx, --fy: 0 = left/top, 1 = right/bottom). See .facade-stage in index.css.
const STAGE = {
  hero:
    'group aspect-[4/5] sm:aspect-[4/3] lg:col-start-2 lg:row-start-1 lg:aspect-auto [--fx:0.7] [--fy:0.32]',
  floors:
    'order-4 mr-4 h-[max(30rem,82vw)] rounded-xl sm:mr-8 lg:order-none lg:col-start-1 lg:row-span-3 lg:row-start-1 lg:mr-0 lg:h-auto lg:rounded-none ' +
    '[--fx:1] [--fy:0.445] lg:[--fx:0]',
  // On small screens the plan needs the room, so the building becomes a strip
  // centred on the chosen floor.
  plan:
    'order-2 col-span-2 h-36 lg:order-none lg:col-span-1 lg:col-start-1 lg:row-span-3 lg:row-start-1 lg:h-auto ' +
    '[--fx:1] [--fy:var(--floor)] lg:[--fx:0] lg:[--fy:0.445]',
}

/**
 * The building photo. One element for every view, so it morphs instead of being
 * swapped. The stage crops; the layer inside keeps the photo's proportions and
 * carries the floor outlines, which therefore stay on the façade.
 */
export default function HeroFacade({ view, leaving, selection, triggerRef, onExplore, onViewPlan }) {
  const { t } = useLanguage()
  const { shown, isEnabled, setHoveredLevel, selectFloor } = selection
  const expanded = view !== 'hero'
  const settled = expanded && !leaving
  const morph = {
    layout: true,
    layoutDependency: view === 'plan' ? `plan-${shown.level}` : view,
    transition: { layout: MORPH },
  }

  return (
    <motion.div
      {...morph}
      id="hero-stage"
      className={`facade-stage relative overflow-hidden ${STAGE[view]}`}
      style={{ '--floor': bandMiddle(shown.level) / HEIGHT }}
      onPointerLeave={() => setHoveredLevel(null)}
    >
      <motion.div {...morph} className="facade-photo">
        <motion.div
          className="h-full w-full"
          initial={{ scale: 1.12 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="relative h-full w-full transition-transform duration-700 ease-premium group-hover:scale-[1.025] group-has-[:focus-visible]:scale-[1.025]">
            <img
              src={IMAGES['building-exterior']}
              alt={t(expanded ? 'selector.imageAlt' : 'hero.imageAlt')}
              fetchPriority="high"
              className="h-full w-full"
            />
            <FloorBands
              level={settled ? shown.level : null}
              isEnabled={isEnabled}
              onHover={setHoveredLevel}
              onSelect={settled ? selectFloor : undefined}
              className={`transition-opacity duration-500 ${
                settled ? 'opacity-100 delay-300' : 'opacity-0 group-hover:opacity-80 group-has-[:focus-visible]:opacity-80'
              }`}
            />
          </div>
        </motion.div>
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
            className="absolute inset-0 flex items-end justify-center p-6 focus-visible:-outline-offset-4 focus-visible:outline-white sm:p-8"
          >
            <span className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-white/25 bg-navy/85 px-5 text-sm font-medium text-white shadow-xl shadow-navy/30 transition-all duration-300 ease-premium group-hover:-translate-y-1 group-hover:bg-terracotta-dark group-has-[:focus-visible]:bg-terracotta-dark">
              <MousePointerClick className="h-4 w-4 shrink-0" aria-hidden="true" />
              {t('hero.photoHint')}
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Large screens only: below them the card is under the building, never over it. */}
      <AnimatePresence initial={false}>
        {settled && (
          <motion.div
            key="card"
            className="facade-card max-lg:hidden"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0, transition: { duration: 0.45, delay: REVEAL_DELAY + STAGGER } }}
            exit={{ opacity: 0, x: -12, transition: EXIT }}
          >
            <UnitCardSwap unit={shown} onViewPlan={onViewPlan} />
          </motion.div>
        )}
        {settled && (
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
