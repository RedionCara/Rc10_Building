import { formatPrice } from '../../data/format'
import { useLanguage } from '../../i18n/LanguageContext'
import Button from '../ui/Button'

export function Status({ status }) {
  const { t } = useLanguage()
  const available = status === 'available'
  return (
    <span className={`inline-flex items-center gap-1.5 font-semibold ${available ? 'text-emerald-700' : 'text-slate-600'}`}>
      <span className={`h-2 w-2 rounded-full ${available ? 'bg-emerald-600' : 'border-2 border-slate-500'}`} aria-hidden="true" />
      {t(`selector.${status}`)}
    </span>
  )
}

/** White info card for a floor's unit, shown next to the building. */
export default function UnitCard({ unit, onViewPlan }) {
  const { t, language } = useLanguage()
  const rows = [
    ['area', `${unit.area} m²`],
    ['price', formatPrice(unit.price, language)],
    ['status', <Status key="status" status={unit.status} />],
  ]

  return (
    <div className="rounded-xl bg-white p-4 text-navy shadow-2xl shadow-navy/40">
      <p className="font-display text-2xl font-semibold leading-none">
        {t('selector.floor')} {unit.level}
      </p>
      <p className="mt-1.5 text-xs font-medium text-terracotta-ink">
        {unit.id} · {t('selector.unitTypes')[unit.type]}
      </p>
      <dl className="mt-3 space-y-1.5 border-t border-navy/10 pt-3 text-xs">
        {rows.map(([key, value]) => (
          <div key={key} className="flex flex-wrap justify-between gap-x-2">
            <dt className="text-slate-brand">{t(`selector.${key}`)}</dt>
            <dd className="font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <Button onClick={onViewPlan} className="mt-4 w-full !px-2 !text-[0.6875rem]">
        {t('selector.viewPlan')}
      </Button>
    </div>
  )
}
