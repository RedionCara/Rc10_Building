import { AnimatePresence, motion } from 'framer-motion'
import { Zap } from 'lucide-react'
import { useState } from 'react'
import { mailto } from '../../data/contact'
import { useInquiry } from '../../context/InquiryContext'
import { useLanguage } from '../../i18n/LanguageContext'
import { GymPlan, OfficePlan } from '../plans/FloorPlans'
import Button from '../ui/Button'
import PhotoGallery, { galleryPhotos } from '../ui/PhotoGallery'
import Pill from '../ui/Pill'
import PlanCard from '../ui/PlanCard'
import SectionHeading from '../ui/SectionHeading'
import SectionPager from '../ui/SectionPager'
import StatStrip from '../ui/StatStrip'
import Tabs from '../ui/Tabs'

const OFFICE_PHOTOS = galleryPhotos('offices', ['hero', 'executive', 'conference', 'coworking'])
const GYM_PHOTOS = galleryPhotos('gym', ['hero', 'cardio', 'yoga', 'terrace'])

function Split({ aside, photos }) {
  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
      <div className="flex flex-col gap-5 lg:col-span-5">{aside}</div>
      <div className="lg:col-span-7">
        <PhotoGallery photos={photos} />
      </div>
    </div>
  )
}

export default function Offices() {
  const { t } = useLanguage()
  const { inquire } = useInquiry()
  const [tab, setTab] = useState('offices')
  const [level, setLevel] = useState(1)

  const officeAside = (
    <>
      <PlanCard caption={t(`offices.planCaption.floor${level}`)}>
        <OfficePlan level={level} />
      </PlanCard>
      <div role="group" aria-label={t('offices.floorLabel')} className="flex gap-3">
        {[1, 2].map((floor) => (
          <Pill key={floor} selected={floor === level} onClick={() => setLevel(floor)} className="flex-1">
            {t('offices.floor')} {floor}
          </Pill>
        ))}
      </div>
      <StatStrip
        items={[
          { value: t('offices.stats.workstations.value'), label: t('offices.stats.workstations.label') },
          { value: t('offices.stats.rooms.value'), label: t('offices.stats.rooms.label') },
          {
            value: <Zap className="h-6 w-6 text-terracotta" aria-label={t('offices.stats.fiber.value')} />,
            label: t('offices.stats.fiber.label'),
          },
        ]}
      />
      <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
        <Button href={mailto(t('offices.brochureSubject'))} className="flex-1">
          {t('offices.brochure')}
        </Button>
        <Button {...inquire('office')} variant="outline" className="flex-1">
          {t('offices.visit')}
        </Button>
      </div>
    </>
  )

  const gymAside = (
    <>
      <PlanCard caption={t('gym.planCaption')}>
        <GymPlan />
      </PlanCard>
      <p className="rounded-xl border border-terracotta/30 bg-white p-5 text-center font-display text-xl font-semibold">
        {t('gym.access')}
      </p>
      <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
        <Button href={mailto(t('gym.scheduleSubject'))} className="flex-1">
          {t('gym.schedule')}
        </Button>
        <Button href="#location" variant="outline" className="flex-1">
          {t('gym.info')}
        </Button>
      </div>
    </>
  )

  return (
    <section id="offices" className="py-20 lg:py-28">
      <div className="container-page">
        <SectionHeading eyebrow={t('offices.eyebrow')} title={t('offices.title')} text={t('offices.text')} />
        <div className="mt-8">
          <Tabs
            id="offices"
            label={t('offices.tabsLabel')}
            value={tab}
            onChange={setTab}
            tabs={[
              { id: 'offices', label: t('offices.tabOffices') },
              { id: 'gym', label: t('offices.tabGym') },
            ]}
          />
        </div>

        <div id="offices-panel" role="tabpanel" aria-labelledby={`offices-tab-${tab}`} className="mt-10">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={tab}
              initial={{ opacity: 0, x: tab === 'gym' ? 32 : -32 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: tab === 'gym' ? -32 : 32, transition: { duration: 0.18 } }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              {tab === 'offices' ? (
                <Split aside={officeAside} photos={OFFICE_PHOTOS} />
              ) : (
                <Split aside={gymAside} photos={GYM_PHOTOS} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <SectionPager
          previous={{ id: 'shops', labelKey: 'nav.shops' }}
          current="offices.title"
          next={{ id: 'residences', labelKey: 'nav.residences' }}
        />
      </div>
    </section>
  )
}
