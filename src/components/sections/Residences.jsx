import { AnimatePresence, motion } from 'framer-motion'
import { Fence, House } from 'lucide-react'
import { useState } from 'react'
import { mailto } from '../../data/contact'
import { ALL_UNITS, FLOORS, findUnit } from '../../data/floorsData'
import { useLanguage } from '../../i18n/LanguageContext'
import TypologyPlan from '../plans/TypologyPlan'
import Button from '../ui/Button'
import PhotoGallery, { galleryPhotos } from '../ui/PhotoGallery'
import Pill from '../ui/Pill'
import Reveal from '../ui/Reveal'
import SectionHeading from '../ui/SectionHeading'
import SectionPager from '../ui/SectionPager'
import StatStrip from '../ui/StatStrip'

const PHOTOS = galleryPhotos('residences', ['hero', 'living', 'kitchen', 'bedroom'])
// The unit shown as the example for each typology.
const EXAMPLES = { '1+1': '4A', '2+1': '4B', '3+1': '4C' }

const residentialFloors = FLOORS.filter((floor) => floor.use === 'residential').length
const apartments = ALL_UNITS.filter((unit) => unit.type in EXAMPLES).length

/** `onSeeFloors` opens the floor selector in the Hero. */
export default function Residences({ onSeeFloors }) {
  const { t } = useLanguage()
  const [type, setType] = useState('2+1')
  const unit = findUnit(EXAMPLES[type])
  const unitName = t('selector.unitTypes')[type]
  const caption = `${t('selector.unit')} ${unit.id} • ${unitName} • ${unit.area} m²`

  return (
    <section id="residences" className="bg-white py-20 lg:py-28">
      <div className="container-page">
        <SectionHeading eyebrow={t('residences.eyebrow')} title={t('residences.title')} text={t('residences.text')} />

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-10">
          <Reveal className="flex flex-col gap-5 lg:col-span-5">
            <figure>
              <div className="grid min-h-72 place-items-center">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={type}
                    className="w-full"
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.15 } }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <TypologyPlan type={type} label={`${t('selector.planAlt')}: ${unitName}`} />
                  </motion.div>
                </AnimatePresence>
              </div>
              <figcaption className="mt-3 text-center text-sm font-medium">{caption}</figcaption>
            </figure>
            <StatStrip
              items={[
                { value: residentialFloors, label: t('residences.stats.floors') },
                { value: apartments, label: t('residences.stats.apartments') },
                { value: <Fence className="h-6 w-6 text-terracotta" aria-hidden="true" />, label: t('residences.stats.balconies') },
                { value: <House className="h-6 w-6 text-terracotta" aria-hidden="true" />, label: t('residences.stats.smart') },
              ]}
            />
            <div role="group" aria-label={t('residences.typologyLabel')} className="flex gap-3">
              {Object.keys(EXAMPLES).map((option) => (
                <Pill key={option} selected={option === type} onClick={() => setType(option)} className="flex-1 max-sm:px-2">
                  <span className="max-sm:hidden">{t('residences.typology')} </span>
                  {option}
                </Pill>
              ))}
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <Button href={mailto(t('residences.plansSubject'))} className="flex-1">
                {t('residences.plans')}
              </Button>
              <Button onClick={onSeeFloors} variant="outline" className="flex-1">
                {t('residences.availability')}
              </Button>
            </div>
          </Reveal>

          <div className="lg:col-span-7">
            <PhotoGallery photos={PHOTOS} />
          </div>
        </div>

        <SectionPager
          previous={{ id: 'offices', labelKey: 'nav.offices' }}
          current="residences.title"
          next={{ id: 'parking', labelKey: 'nav.parking' }}
        />
      </div>
    </section>
  )
}
