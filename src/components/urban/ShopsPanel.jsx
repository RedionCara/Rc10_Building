import { useState } from 'react'
import { mailto } from '../../data/contact'
import { formatArea } from '../../data/format'
import { SHOP_UNITS } from '../../data/shopUnits'
import { URBAN_LIFE_MEDIA } from '../../data/urbanLifeMedia'
import { findSpace } from '../../data/nexus12Manifest'
import { tourOf } from '../../data/tours'
import { useInquiry } from '../../context/InquiryContext'
import { useLanguage } from '../../i18n/LanguageContext'
import ShopsPlan from '../plans/ShopsPlan'
import ShopWalk from '../tour/ShopWalk'
import Button from '../ui/Button'
import PlanButtons from '../viewer/PlanButtons'
import PanelGallery from './PanelGallery'
import PanelStats from './PanelStats'
import UrbanPanel, { PanelActions, PanelCard } from './UrbanPanel'

export default function ShopsPanel({ id, flash }) {
  const { t, language } = useLanguage()
  const { inquire } = useInquiry()
  const [selected, setSelected] = useState(101)
  const unit = SHOP_UNITS.find((u) => u.number === selected)

  const aside = (
    <>
      <PanelCard caption={t('shops.planHint')}>
        <ShopsPlan selected={selected} onSelect={setSelected} />
        <p className="mt-4 flex items-baseline justify-between gap-3 border-t border-(--panel-line) pt-3 text-sm font-medium" aria-live="polite">
          <span>
            {t('shops.unit')} {selected} • {t(`shops.units.u${selected}`)}
          </span>
          <span className="shrink-0 text-[#e59a6b]">{formatArea(unit.area, language)}</span>
        </p>
      </PanelCard>
      {tourOf(findSpace(selected)) && <ShopWalk key={selected} id={String(selected)} className="w-full" />}
      <PlanButtons ids={[String(selected)]} />
      <PanelStats
        items={['units', 'area', 'plaza'].map((key) => ({
          value: t(`shops.stats.${key}.value`),
          label: t(`shops.stats.${key}.label`),
        }))}
      />
      <PanelActions>
        <Button {...inquire('retail')}>{t('shops.inquire')}</Button>
        <Button href={mailto(t('shops.brochureSubject'))} variant="outlinePanel">
          {t('shops.brochure')}
        </Button>
      </PanelActions>
    </>
  )

  return (
    <UrbanPanel
      id={id}
      text="shops"
      look="urban-panel-street"
      flash={flash}
      aside={aside}
      gallery={<PanelGallery photos={URBAN_LIFE_MEDIA.shops} />}
    />
  )
}
