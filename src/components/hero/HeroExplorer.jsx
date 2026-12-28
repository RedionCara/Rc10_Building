import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, X } from 'lucide-react'
import { useEffect } from 'react'
import { useLanguage } from '../../i18n/LanguageContext'
import FloorList from '../selector/FloorList'
import PlanView from '../selector/PlanView'
import TypologyFilter from '../selector/TypologyFilter'
import UnitCard from '../selector/UnitCard'
import ZonePicker from '../selector/ZonePicker'
import Button from '../ui/Button'
import { loadEngine } from '../viewer/loadEngine'
import ExitSync from './ExitSync'
import { groupVariants, itemVariants, REVEAL_DELAY, STAGGER } from './motion'

// The groups are `display: contents`, so each control is a cell of the Hero
// grid and can sit around the building photo.
const group = { variants: groupVariants, initial: 'hidden', animate: 'visible', exit: 'exit', className: 'contents' }
const gutter = 'px-4 sm:px-8 lg:px-10'

/** Controls around the building once the Hero is expanded. */
export default function HeroExplorer({ planOpen, opening, selection, titleRef, onViewPlan, onBack, onClose, onSwapped }) {
  const { t } = useLanguage()
  const { filter, selected, shown, isEnabled, selectFloor, selectUnit, changeFilter } = selection

  // The plan is the next thing people open, so its 3D engine is fetched ahead.
  useEffect(() => {
    if (!navigator.connection?.saveData) loadEngine().then(({ loadTextures }) => loadTextures()).catch(() => {})
  }, [])

  return (
    <motion.div {...group} custom={REVEAL_DELAY}>
      <motion.div
        variants={itemVariants}
        className={`order-1 col-span-2 flex min-h-19 flex-wrap items-center justify-between gap-3 py-4 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:pt-6 ${gutter}`}
      >
        <h2
          ref={titleRef}
          tabIndex={-1}
          className={planOpen ? 'sr-only' : 'text-[1.75rem] font-semibold leading-none outline-none sm:text-4xl'}
        >
          {t('hero.explorer.title')}
        </h2>
        {planOpen && (
          <Button pill variant="outlineLight" onClick={onBack} className="max-sm:px-3">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t('hero.explorer.backToFloors')}
          </Button>
        )}
        <Button pill variant="outlineLight" aria-expanded={true} aria-controls="hero-stage" onClick={onClose} className="max-sm:px-3">
          <X className="h-4 w-4" aria-hidden="true" />
          {t('hero.explorer.close')}
        </Button>
      </motion.div>

      <ExitSync onExit={onSwapped}>
        <AnimatePresence mode="wait" propagate>
          {planOpen ? (
            <motion.div key="plan" {...group} custom={0.1}>
              <motion.div
                variants={itemVariants}
                className="order-3 col-span-2 p-4 sm:px-8 lg:col-span-1 lg:col-start-2 lg:row-span-2 lg:row-start-2 lg:px-10 lg:pb-8 lg:pt-0"
              >
                <PlanView unit={selected} onSelectUnit={selectUnit} />
              </motion.div>
            </motion.div>
          ) : (
            <motion.div key="floors" {...group} custom={opening ? REVEAL_DELAY + STAGGER * 2 : 0.1}>
              <motion.div variants={itemVariants} className={`order-2 col-span-2 pb-4 lg:col-span-1 lg:col-start-2 lg:row-start-2 ${gutter}`}>
                <TypologyFilter filter={filter} onFilter={changeFilter} />
              </motion.div>
              <motion.div
                variants={itemVariants}
                className="order-3 pl-4 pr-2 sm:pl-8 lg:col-start-2 lg:row-start-3 lg:flex lg:flex-col lg:px-10 lg:pb-6"
              >
                <div className="h-full lg:h-auto lg:flex-1">
                  <FloorList
                    filter={filter}
                    shown={shown}
                    isEnabled={isEnabled}
                    onSelect={selectFloor}
                    onSelectUnit={selectUnit}
                  />
                </div>
                <p className="mt-3 text-xs text-white/65 max-lg:hidden">{t('selector.disclaimer')}</p>
              </motion.div>
              <motion.div variants={itemVariants} className="order-5 col-span-2 p-4 sm:px-8 sm:pb-8 lg:hidden">
                <div className="mb-3">
                  <ZonePicker unit={shown} onSelect={selectUnit} />
                </div>
                <UnitCard unit={shown} onViewPlan={onViewPlan} />
                <p className="mt-3 text-center text-xs text-white/65">{t('selector.disclaimer')}</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </ExitSync>
    </motion.div>
  )
}
