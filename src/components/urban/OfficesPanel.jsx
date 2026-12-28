import { AnimatePresence, motion } from 'framer-motion'
import { Zap } from 'lucide-react'
import { useState } from 'react'
import { mailto } from '../../data/contact'
import { CONTACT_LINK } from '../../data/navigation'
import { URBAN_LIFE_MEDIA } from '../../data/urbanLifeMedia'
import { useInquiry } from '../../context/InquiryContext'
import { useLanguage } from '../../i18n/LanguageContext'
import { GymPlan, OfficePlan } from '../plans/FloorPlans'
import Button from '../ui/Button'
import Pill from '../ui/Pill'
import Tabs from '../ui/Tabs'
import PlanButtons from '../viewer/PlanButtons'
import PanelGallery from './PanelGallery'
import PanelStats from './PanelStats'
import UrbanPanel, { PanelActions, PanelCard } from './UrbanPanel'

/** Slides one column's content when the tab changes. */
function Swap({ tab, className = '', children }) {
  const side = tab === 'gym' ? 1 : -1
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={tab}
        className={className}
        initial={{ opacity: 0, x: 24 * side }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 24 * side, transition: { duration: 0.16, ease: [0.4, 0, 1, 1] } }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}

export default function OfficesPanel({ id, flash }) {
  const { t } = useLanguage()
  const { inquire } = useInquiry()
  const [tab, setTab] = useState('offices')
  const [level, setLevel] = useState(1)

  const offices = (
    <>
      <PanelCard>
        <OfficePlan level={level} />
      </PanelCard>
      <div role="group" aria-label={t('offices.floorLabel')} className="flex gap-3">
        {[1, 2].map((floor) => (
          <Pill key={floor} selected={floor === level} onClick={() => setLevel(floor)} className="flex-1">
            {t('offices.floor')} {floor}
          </Pill>
        ))}
      </div>
      <PlanButtons ids={level === 1 ? ['1A', '1B'] : ['2A']} />
      <PanelStats
        items={[
          { value: t('offices.stats.workstations.value'), label: t('offices.stats.workstations.label') },
          { value: t('offices.stats.rooms.value'), label: t('offices.stats.rooms.label') },
          {
            value: <Zap className="h-5 w-5 text-terracotta" aria-label={t('offices.stats.fiber.value')} />,
            label: t('offices.stats.fiber.label'),
          },
        ]}
      />
      <PanelActions>
        <Button href={mailto(t('offices.brochureSubject'))}>{t('offices.brochure')}</Button>
        <Button {...inquire('office')} variant="outlinePanel">
          {t('offices.visit')}
        </Button>
      </PanelActions>
    </>
  )

  const gym = (
    <>
      <PanelCard caption={t('gym.planCaption')}>
        <GymPlan />
      </PanelCard>
      <PlanButtons ids={['gym']} />
      <p className="rounded-xl border border-(--panel-line) bg-(--panel-surface) p-4 text-center text-sm font-semibold">
        {t('gym.access')}
      </p>
      <PanelActions>
        <Button href={mailto(t('gym.scheduleSubject'))}>{t('gym.schedule')}</Button>
        <Button to={CONTACT_LINK} variant="outlinePanel">
          {t('gym.info')}
        </Button>
      </PanelActions>
    </>
  )

  return (
    <UrbanPanel
      id={id}
      text="offices"
      look="urban-panel-light"
      flash={flash}
      toolbar={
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
      }
      aside={
        <div id="offices-panel" role="tabpanel" aria-labelledby={`offices-tab-${tab}`} className="flex flex-1 flex-col">
          <Swap tab={tab} className="flex flex-1 flex-col gap-4">
            {tab === 'offices' ? offices : gym}
          </Swap>
        </div>
      }
      gallery={
        <Swap tab={tab} className="h-full">
          <PanelGallery photos={URBAN_LIFE_MEDIA[tab]} />
        </Swap>
      }
    />
  )
}
