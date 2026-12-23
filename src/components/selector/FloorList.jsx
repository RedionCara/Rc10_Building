import { FLOORS, TYPE_FILTERS } from '../../data/floorsData'
import { useLanguage } from '../../i18n/LanguageContext'

export default function FloorList({ filter, onFilter, selectedLevel, isEnabled, onSelect }) {
  const { t } = useLanguage()

  return (
    <div className="flex flex-col gap-5">
      <div role="group" aria-label={t('selector.filterLabel')} className="flex flex-wrap gap-2">
        {TYPE_FILTERS.map((type) => (
          <button
            key={type}
            type="button"
            aria-pressed={filter === type}
            onClick={() => onFilter(type)}
            className={`min-h-11 rounded-full border px-3.5 text-xs font-semibold transition-all duration-200 active:scale-95 ${
              filter === type
                ? 'border-terracotta bg-terracotta text-white'
                : 'border-white/25 text-white/85 hover:border-white hover:text-white'
            }`}
          >
            {t('selector.types')[type]}
          </button>
        ))}
      </div>

      <ol aria-label={t('selector.floorList')} className="grid grid-cols-5 gap-2 lg:grid-cols-1 lg:gap-1.5">
        {FLOORS.map(({ level, use }) => {
          const active = level === selectedLevel
          return (
            <li key={level}>
              <button
                type="button"
                disabled={!isEnabled(level)}
                aria-pressed={active}
                aria-label={`${t('selector.floor')} ${level}, ${t(`selector.uses.${use}`)}`}
                onClick={() => onSelect(level)}
                className={`flex min-h-12 w-full items-center justify-center gap-3 rounded-lg border px-3 text-left transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-35 lg:justify-start ${
                  active
                    ? 'border-terracotta bg-terracotta/25'
                    : 'border-white/10 bg-white/5 enabled:hover:border-terracotta/70 enabled:hover:bg-white/10 lg:enabled:hover:translate-x-1'
                }`}
              >
                <span className="font-display text-2xl font-semibold leading-none lg:w-6">{level}</span>
                <span className="text-xs leading-tight text-white/75 max-lg:hidden">{t(`selector.uses.${use}`)}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
