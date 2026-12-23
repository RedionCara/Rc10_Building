import { FLOORS, matchesFilter } from '../../data/floorsData'
import { useLanguage } from '../../i18n/LanguageContext'

/** Floors 10 to 1, stretched to the height of the building beside it. Large screens also show the free units. */
export default function FloorList({ selectedLevel, isEnabled, onSelect, filter }) {
  const { t } = useLanguage()

  const availability = (units) => {
    const free = units.filter((u) => matchesFilter(u, filter) && u.status === 'available').length
    if (free === 0) return t('selector.noneFree')
    return t(free === 1 ? 'selector.oneFree' : 'selector.manyFree').replace('{count}', free)
  }

  return (
    <ol aria-label={t('selector.floorList')} className="grid h-full auto-rows-fr grid-cols-1 gap-1">
      {FLOORS.map(({ level, use, units }) => {
        const active = level === selectedLevel
        const useName = t(`selector.uses.${use}`)
        const free = isEnabled(level) ? availability(units) : ''
        return (
          <li key={level}>
            <button
              type="button"
              disabled={!isEnabled(level)}
              aria-pressed={active}
              aria-label={[`${t('selector.floor')} ${level}`, useName, free].filter(Boolean).join(', ')}
              onClick={() => onSelect(level)}
              className={`flex h-full min-h-11 w-full items-center justify-center gap-3 rounded-lg border px-3 text-left max-lg:px-1 lg:[@media(max-height:820px)]:min-h-9 transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-35 lg:justify-start ${
                active
                  ? 'border-terracotta bg-terracotta/25'
                  : 'border-white/10 bg-white/5 enabled:hover:border-terracotta/70 enabled:hover:bg-white/10 lg:enabled:hover:translate-x-1'
              }`}
            >
              <span className="font-display text-2xl font-semibold leading-none lg:w-6">{level}</span>
              <span className="text-xs leading-tight text-white/75 max-lg:hidden">{useName}</span>
              {free && <span className="ml-auto text-xs tabular-nums text-white/75 max-lg:hidden">{free}</span>}
            </button>
          </li>
        )
      })}
    </ol>
  )
}
