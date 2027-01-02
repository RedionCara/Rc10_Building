import { AnimatePresence, motion } from 'framer-motion'
import { formatArea, formatPrice } from '../../data/format'
import { useLanguage } from '../../i18n/LanguageContext'
import Button from '../ui/Button'
import { spaceTitle } from '../viewer/spaceTitle'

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

/** The card with a quick crossfade whenever the unit changes. */
export function UnitCardSwap({ unit, onViewPlan, onSeeEntrance }) {
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.div
        key={unit.id}
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, transition: { duration: 0.1 } }}
        transition={{ duration: 0.25 }}
      >
        <UnitCard unit={unit} onViewPlan={onViewPlan} onSeeEntrance={onSeeEntrance} />
      </motion.div>
    </AnimatePresence>
  )
}

/** White info card for a floor's unit, shown next to the building. */
export default function UnitCard({ unit, onViewPlan, onSeeEntrance }) {
  const { t, language } = useLanguage()
  const rows = [
    ['area', formatArea(unit.area, language)],
    ...(unit.side ? [['side', `${t(`selector.sides.${unit.side}`)}*`]] : []),
    ['price', unit.price ? formatPrice(unit.price, language) : t('selector.onRequest')],
    ...(unit.status ? [['status', <Status key="status" status={unit.status} />]] : []),
  ]

  return (
    <div className="rounded-xl bg-white p-4 text-navy shadow-2xl shadow-navy/40">
      <p className="font-display text-2xl font-semibold leading-none">
        {unit.level === 0 ? t('selector.ground') : `${t('selector.floor')} ${unit.level}`}
      </p>
      <p className="mt-1.5 text-xs font-medium text-terracotta-ink">
        {unit.id} · {spaceTitle(t, unit)}
      </p>
      <dl className="mt-3 space-y-1.5 border-t border-navy/10 pt-3 text-xs">
        {rows.map(([key, value]) => (
          <div key={key} className="flex flex-wrap justify-between gap-x-2">
            <dt className="text-slate-brand">{t(`selector.${key}`)}</dt>
            <dd className="font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {unit.side && <p className="mt-2 text-[0.6875rem] leading-snug text-slate-600">* {t('selector.sideNote')}</p>}
      <Button pill onClick={onViewPlan} className="mt-4 w-full !px-2 !text-[0.6875rem]">
        {t('selector.viewPlan')}
      </Button>
      {onSeeEntrance && (
        <Button pill variant="outline" onClick={onSeeEntrance} className="mt-2 w-full !px-2 !text-[0.6875rem]">
          {t('hero.entrance.see')}
        </Button>
      )}
    </div>
  )
}
