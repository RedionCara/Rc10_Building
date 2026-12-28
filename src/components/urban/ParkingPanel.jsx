import { URBAN_LIFE_MEDIA } from '../../data/urbanLifeMedia'
import { useInquiry } from '../../context/InquiryContext'
import { useLanguage } from '../../i18n/LanguageContext'
import ParkingPlan from '../plans/ParkingPlan'
import Button from '../ui/Button'
import PanelGallery from './PanelGallery'
import PanelStats from './PanelStats'
import UrbanPanel, { PanelCard } from './UrbanPanel'

export default function ParkingPanel({ id, flash }) {
  const { t } = useLanguage()
  const { inquire } = useInquiry()

  const aside = (
    <>
      <PanelCard>
        <ParkingPlan />
      </PanelCard>
      <PanelStats
        items={['spaces', 'ev', 'bikes', 'cctv'].map((key) => ({
          value: t(`parking.stats.${key}.value`),
          label: t(`parking.stats.${key}.label`),
        }))}
      />
      <p className="text-center text-xs text-(--panel-muted)">{t('parking.info')}</p>
      <Button {...inquire('parking')}>{t('parking.reserve')}</Button>
    </>
  )

  return (
    <UrbanPanel
      id={id}
      text="parking"
      look="urban-panel-green"
      flash={flash}
      aside={aside}
      gallery={<PanelGallery photos={URBAN_LIFE_MEDIA.parking} />}
    />
  )
}
