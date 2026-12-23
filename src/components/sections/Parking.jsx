import { useInquiry } from '../../context/InquiryContext'
import { useLanguage } from '../../i18n/LanguageContext'
import ParkingPlan from '../plans/ParkingPlan'
import Button from '../ui/Button'
import PhotoGallery, { galleryPhotos } from '../ui/PhotoGallery'
import PlanCard from '../ui/PlanCard'
import Reveal from '../ui/Reveal'
import SectionHeading from '../ui/SectionHeading'
import SectionPager from '../ui/SectionPager'
import StatStrip from '../ui/StatStrip'

const PHOTOS = galleryPhotos('parking', ['hero', 'ev', 'bikes', 'access'])

export default function Parking() {
  const { t } = useLanguage()
  const { inquire } = useInquiry()

  return (
    <section id="parking" className="py-20 lg:py-28">
      <div className="container-page">
        <SectionHeading eyebrow={t('parking.eyebrow')} title={t('parking.title')} text={t('parking.text')} />

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-10">
          <Reveal className="flex flex-col gap-5 lg:col-span-5">
            <PlanCard caption={t('parking.planCaption')}>
              <ParkingPlan />
            </PlanCard>
            <StatStrip
              items={['spaces', 'ev', 'bikes', 'cctv'].map((key) => ({
                value: t(`parking.stats.${key}.value`),
                label: t(`parking.stats.${key}.label`),
              }))}
            />
            <p className="text-center text-sm text-slate-brand">{t('parking.info')}</p>
            <Button {...inquire('parking')}>{t('parking.reserve')}</Button>
          </Reveal>

          <div className="lg:col-span-7">
            <PhotoGallery photos={PHOTOS} />
          </div>
        </div>

        <SectionPager
          previous={{ id: 'floor-selector', labelKey: 'nav.selector' }}
          current="parking.title"
          next={{ id: 'location', labelKey: 'nav.location' }}
        />
      </div>
    </section>
  )
}
