import { getFloor } from '../../data/floorsData'
import { formatArea } from '../../data/format'
import { useLanguage } from '../../i18n/LanguageContext'
import SlidingMarker from '../ui/SlidingMarker'
import Plan2D from '../viewer/Plan2D'
import { spaceTitle } from '../viewer/spaceTitle'
import { usePlan } from '../viewer/usePlan'
import { SHOP_ICONS } from './shopIcons'

/** The outline of a home, small. */
function Outline({ id }) {
  const plan = usePlan(id)
  return <span className="block h-14 w-full">{plan && <Plan2D mini plan={plan} className="h-full w-full" />}</span>
}

/** The businesses of the ground floor, in two rows of three. */
function ShopPicker({ units, unit, onSelect, detailed }) {
  const { t, language } = useLanguage()

  return (
    <div role="group" aria-label={`${t('selector.ground')}: ${t('selector.uses.retail')}`} className="plan-stage grid grid-cols-3 gap-px overflow-hidden rounded-xl text-white">
      {units.map((option) => {
        const Icon = SHOP_ICONS[option.id]
        const active = option.id === unit.id
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            title={active && !detailed ? t('selector.viewPlan') : undefined}
            onClick={() => onSelect(option.id)}
            className={`flex min-h-20 flex-col items-center justify-start gap-1 border-b-4 px-1 py-2.5 text-center transition-[opacity,background-color,border-color,scale] duration-200 -outline-offset-4 active:scale-[0.97] ${
              active ? 'border-terracotta bg-white/12' : 'border-transparent opacity-80 hover:bg-white/5 hover:opacity-100'
            }`}
          >
            <Icon className="h-5 w-5 shrink-0 text-sand" strokeWidth={1.6} aria-hidden="true" />
            <span className="text-xs font-semibold leading-tight">{spaceTitle(t, option)}</span>
            <span className="mt-auto text-[0.6875rem] leading-tight tabular-nums text-sand">
              {option.id} · {formatArea(option.area, language)}
            </span>
          </button>
        )
      })}
    </div>
  )
}

/** The parts of one floor side by side (1+1, 2+1 and 3+1 on floors 3 to 9). `detailed` adds outlines and what each is for. */
export default function ZonePicker({ unit, onSelect, detailed }) {
  const { t, language } = useLanguage()
  const { units } = getFloor(unit.level)
  if (units.length < 2) return null
  if (unit.category === 'retail') return <ShopPicker units={units} unit={unit} onSelect={onSelect} detailed={detailed} />

  return (
    <div>
      <div
        role="group"
        aria-label={`${t('selector.floor')} ${unit.level}: ${t('selector.unitsOnFloor')}`}
        className="plan-stage relative grid overflow-hidden rounded-xl text-white"
        style={{ gridTemplateColumns: `repeat(${units.length}, minmax(0, 1fr))` }}
      >
        <SlidingMarker index={units.findIndex((u) => u.id === unit.id)} count={units.length} className="inset-y-0 border-b-4 border-terracotta bg-white/12" />
        {units.map((option) => {
          const free = option.status === 'available'
          const active = option.id === unit.id
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={active}
              aria-label={[`${t('selector.unit')} ${option.id}`, t('selector.unitTypes')[option.type], formatArea(option.area, language), t(`selector.${option.status}`), active && !detailed && t('selector.viewPlan')].filter(Boolean).join(', ')}
              title={active && !detailed ? t('selector.viewPlan') : undefined}
              onClick={() => onSelect(option.id)}
              className={`relative flex min-h-16 flex-col items-center justify-center gap-1 border-white/10 px-1 py-2.5 text-center transition-[opacity,background-color,scale] duration-200 not-first:border-l -outline-offset-4 active:scale-[0.97] ${active ? '' : 'opacity-75 hover:bg-white/5 hover:opacity-100'}`}
            >
              {detailed && <Outline id={option.id} />}
              <span className="font-display text-xl font-semibold leading-none">{option.type.includes('+') ? option.type : option.id}</span>
              <span className="text-[0.6875rem] leading-tight tabular-nums text-sand">{formatArea(option.area, language)}</span>
              <span className="flex items-center gap-1 text-[0.6875rem] leading-tight text-white/85">
                <span className={`h-1.5 w-1.5 rounded-full ${free ? 'bg-emerald-400' : 'border border-white/70'}`} aria-hidden="true" />
                {t(`selector.${option.status}`)}
              </span>
            </button>
          )
        })}
      </div>
      {detailed && unit.type.includes('+') && (
        <p className="mt-2 text-pretty text-sm leading-snug text-slate-600" aria-live="polite">
          <span className="font-semibold text-navy">{t(`zones.${unit.type}.title`)}.</span> {t(`zones.${unit.type}.text`)}
        </p>
      )}
    </div>
  )
}
