import { TYPE_FILTERS } from '../../data/floorsData'
import { useLanguage } from '../../i18n/LanguageContext'

export default function TypologyFilter({ filter, onFilter }) {
  const { t } = useLanguage()

  return (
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
  )
}
