import { AnimatePresence, motion } from 'framer-motion'
import { Fence, House } from 'lucide-react'
import { useState } from 'react'
import { mailto } from '../../data/contact'
import { ALL_UNITS, FLOORS, findUnit } from '../../data/floorsData'
import { formatArea } from '../../data/format'
import { ROUTES } from '../../data/navigation'
import { findSpace } from '../../data/nexus12Manifest'
import { isoRender } from '../../data/renders'
import { URBAN_LIFE_MEDIA } from '../../data/urbanLifeMedia'
import { useLanguage } from '../../i18n/LanguageContext'
import Button from '../ui/Button'
import SlidingMarker from '../ui/SlidingMarker'
import PlanButtons from '../viewer/PlanButtons'
import PanelGallery from './PanelGallery'
import PanelStats from './PanelStats'
import UrbanPanel, { PanelActions } from './UrbanPanel'

// The unit shown as the example for each typology.
const EXAMPLES = { '1+1': '4A', '2+1': '4B', '3+1': '4C' }
const TYPES = Object.keys(EXAMPLES)

const residentialFloors = FLOORS.filter((floor) => floor.use === 'residential').length
const apartments = ALL_UNITS.filter((unit) => unit.type in EXAMPLES).length

export default function ResidencesPanel({ id, flash }) {
  const { t, language } = useLanguage()
  const [type, setType] = useState('3+1')
  const unit = findUnit(EXAMPLES[type])
  const unitName = t('selector.unitTypes')[type]
  const planLabel = `${t('selector.planAlt')}: ${unitName}`

  const aside = (
    <>
      <figure className="flex flex-1 flex-col">
        {/* One plan tips away while the next one settles in, like models on a table. */}
        <div className="grid aspect-[3/2] flex-auto place-items-center">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={type}
              className="w-full drop-shadow-[0_1.25rem_1.25rem_rgb(0_0_0/0.45)]"
              style={{ transformPerspective: 900 }}
              initial={{ opacity: 0, y: -28, rotateX: 24, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, rotateX: -12, scale: 0.96, transition: { duration: 0.16, ease: [0.4, 0, 1, 1] } }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <img src={isoRender(findSpace(unit.id))} alt={planLabel} width="1280" height="960" loading="lazy" className="mx-auto max-h-96 w-full scale-110 object-contain" />
            </motion.div>
          </AnimatePresence>
        </div>
        <figcaption className="mt-3 text-balance text-center text-sm font-medium" aria-live="polite">
          {t('selector.unit')} {unit.id} • {unitName} • {formatArea(unit.area, language)}
        </figcaption>
      </figure>
      <PlanButtons ids={[unit.id]} />
      <PanelStats
        items={[
          { value: residentialFloors, label: t('residences.stats.floors') },
          { value: apartments, label: t('residences.stats.apartments') },
          { value: <Fence className="h-5 w-5 text-terracotta" aria-hidden="true" />, label: t('residences.stats.balconies') },
          { value: <House className="h-5 w-5 text-terracotta" aria-hidden="true" />, label: t('residences.stats.smart') },
        ]}
      />
      <div
        role="group"
        aria-label={t('residences.typologyLabel')}
        className="relative grid grid-cols-3 rounded-lg border border-(--panel-line) bg-(--panel-surface)"
      >
        <SlidingMarker index={TYPES.indexOf(type)} count={TYPES.length} className="inset-y-0 rounded-lg bg-terracotta-dark" />
        {TYPES.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === type}
            onClick={() => setType(option)}
            className={`relative min-h-11 px-1 text-[0.8125rem] font-medium transition-[color,scale] duration-200 active:scale-95 ${
              option === type ? 'text-white' : 'text-white/80 hover:text-white'
            }`}
          >
            <span className="@max-md:hidden @2xl:@max-5xl:hidden">{t('residences.typology')} </span>
            {option}
          </button>
        ))}
      </div>
      <PanelActions>
        <Button href={mailto(t('residences.plansSubject'))}>{t('residences.plans')}</Button>
        <Button to={ROUTES.home} state={{ openFloors: true }} variant="outlinePanel">
          {t('residences.availability')}
        </Button>
      </PanelActions>
    </>
  )

  return (
    <UrbanPanel
      id={id}
      text="residences"
      look="urban-panel-dusk"
      flash={flash}
      aside={aside}
      gallery={<PanelGallery photos={URBAN_LIFE_MEDIA.residences} />}
    />
  )
}
