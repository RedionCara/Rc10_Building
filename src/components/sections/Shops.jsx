import { useState } from 'react'
import { mailto } from '../../data/contact'
import { SHOP_UNITS } from '../../data/shopUnits'
import { useInquiry } from '../../context/InquiryContext'
import { useLanguage } from '../../i18n/LanguageContext'
import ShopsPlan from '../plans/ShopsPlan'
import Button from '../ui/Button'
import PhotoGallery, { galleryPhotos } from '../ui/PhotoGallery'
import PlanCard from '../ui/PlanCard'
import Reveal from '../ui/Reveal'
import SectionHeading from '../ui/SectionHeading'
import SectionPager from '../ui/SectionPager'
import StatStrip from '../ui/StatStrip'

const PHOTOS = galleryPhotos('shops', ['hero', 'cafe', 'bistro', 'retail'])

export default function Shops() {
  const { t } = useLanguage()
  const { inquire } = useInquiry()
  const [selected, setSelected] = useState(101)
  const unit = SHOP_UNITS.find((u) => u.number === selected)

  return (
    <section id="shops" className="bg-white py-20 lg:py-28">
      <div className="container-page">
        <SectionHeading eyebrow={t('shops.eyebrow')} title={t('shops.title')} text={t('shops.text')} />

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-10">
          <Reveal className="flex flex-col gap-5 lg:col-span-5">
            <PlanCard caption={t('shops.planHint')}>
              <ShopsPlan selected={selected} onSelect={setSelected} />
              <p className="mt-4 flex items-baseline justify-between gap-4 border-t border-navy/10 pt-4" aria-live="polite">
                <span className="font-display text-xl font-semibold">
                  {t('shops.unit')} {selected} · {t(`shops.units.u${selected}`)}
                </span>
                <span className="shrink-0 text-sm font-semibold text-terracotta-ink">{unit.area} m²</span>
              </p>
            </PlanCard>
            <StatStrip
              items={['units', 'area', 'plaza'].map((key) => ({
                value: t(`shops.stats.${key}.value`),
                label: t(`shops.stats.${key}.label`),
              }))}
            />
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <Button {...inquire('retail')} className="flex-1">
                {t('shops.inquire')}
              </Button>
              <Button href={mailto(t('shops.brochureSubject'))} variant="outline" className="flex-1">
                {t('shops.brochure')}
              </Button>
            </div>
          </Reveal>

          <div className="lg:col-span-7">
            <PhotoGallery photos={PHOTOS} />
          </div>
        </div>

        <SectionPager
          previous={{ id: 'lobby', labelKey: 'nav.building' }}
          current="shops.title"
          next={{ id: 'offices', labelKey: 'nav.offices' }}
        />
      </div>
    </section>
  )
}
