import { FLOORS, matchesFilter } from '../../data/floorsData'
import { formatArea } from '../../data/format'
import { useLanguage } from '../../i18n/LanguageContext'
import { spaceTitle } from '../viewer/spaceTitle'
import { SHOP_ICONS } from './shopIcons'

/**
 * Floors 10 to 0, stretched to the height of the building beside it. On large
 * screens each row also holds the floor's parts (1+1, 2+1, 3+1, or the businesses); small screens
 * have them in the ZonePicker under the building.
 */
export default function FloorList({ shown, isEnabled, onSelect, onSelectUnit, filter }) {
  const { t, language } = useLanguage()

  const availability = (units) => {
    if (units[0].category === 'retail') return t('selector.businesses').replace('{count}', units.length)
    const free = units.filter((u) => matchesFilter(u, filter) && u.status === 'available').length
    if (free === 0) return t('selector.noneFree')
    return t(free === 1 ? 'selector.oneFree' : 'selector.manyFree').replace('{count}', free)
  }

  return (
    <ol aria-label={t('selector.floorList')} className="grid h-full auto-rows-fr grid-cols-1 gap-1">
      {FLOORS.map(({ level, use, units }) => {
        const active = level === shown.level
        const enabled = isEnabled(level)
        const useName = t(`selector.uses.${use}`)
        const free = enabled ? availability(units) : ''
        return (
          <li
            key={level}
            className={`flex min-h-11 rounded-lg border transition-[translate,background-color,border-color,opacity] duration-200 lg:[@media(max-height:820px)]:min-h-9 ${
              active
                ? 'border-terracotta bg-terracotta/25'
                : enabled
                  ? 'border-white/10 bg-white/5 hover:border-terracotta/70 hover:bg-white/10 lg:hover:translate-x-1'
                  : 'border-white/10 bg-white/5 opacity-35'
            }`}
          >
            <button
              type="button"
              disabled={!enabled}
              aria-pressed={active}
              aria-label={[level === 0 ? t('selector.ground') : `${t('selector.floor')} ${level}`, useName, free].filter(Boolean).join(', ')}
              onClick={() => onSelect(level)}
              className="flex min-w-0 flex-1 items-center justify-center gap-3 rounded-lg px-3 text-left disabled:cursor-not-allowed max-lg:px-1 lg:justify-start"
            >
              <span className="font-display text-2xl font-semibold leading-none lg:w-6">{level}</span>
              <span className="min-w-0 text-xs leading-tight text-white/75 max-lg:hidden">
                {useName}
                {free && <span className="block text-[0.6875rem] tabular-nums text-white/60 [@media(max-height:820px)]:hidden">{free}</span>}
              </span>
            </button>
            <span className="flex shrink-0 items-center gap-1 pr-1.5 max-lg:hidden">
              {units.map((unit) => {
                const chosen = unit.id === shown.id
                const matches = matchesFilter(unit, filter)
                const ShopIcon = SHOP_ICONS[unit.id]
                const name = spaceTitle(t, unit)
                return (
                  <button
                    key={unit.id}
                    type="button"
                    disabled={!matches}
                    aria-pressed={chosen}
                    aria-label={[`${t('selector.unit')} ${unit.id}`, name, formatArea(unit.area, language), unit.status && t(`selector.${unit.status}`), chosen && t('selector.viewPlan')].filter(Boolean).join(', ')}
                    title={ShopIcon ? name : chosen ? t('selector.viewPlan') : undefined}
                    onClick={() => onSelectUnit(unit.id)}
                    className={`flex h-[calc(100%-0.5rem)] min-h-7 items-center justify-center rounded-md border font-semibold tabular-nums transition-[background-color,border-color,scale] duration-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 ${
                      ShopIcon ? 'w-9 flex-col gap-0.5 text-[0.625rem] leading-none xl:w-12' : 'w-14 gap-1.5 text-xs'
                    } ${
                      chosen ? 'border-terracotta-dark bg-terracotta-dark text-white' : 'border-white/15 text-white/85 enabled:hover:border-white/60 enabled:hover:bg-white/10'
                    }`}
                  >
                    {ShopIcon ? (
                      <ShopIcon className="h-4 w-4 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                    ) : (
                      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${unit.status === 'available' ? 'bg-emerald-400' : 'border border-white/80'}`} aria-hidden="true" />
                    )}
                    {unit.type.includes('+') ? unit.type : unit.id}
                  </button>
                )
              })}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
