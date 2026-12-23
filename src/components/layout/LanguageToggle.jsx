import { motion } from 'framer-motion'
import { LANGUAGES, useLanguage } from '../../i18n/LanguageContext'

export default function LanguageToggle() {
  const { language, setLanguage, t } = useLanguage()

  return (
    <div role="group" aria-label={t('nav.language')} className="flex shrink-0 rounded-full border border-white/20 p-0.5">
      {LANGUAGES.map((code) => {
        const selected = code === language
        return (
          <button
            key={code}
            type="button"
            lang={code}
            aria-pressed={selected}
            onClick={() => setLanguage(code)}
            className={`relative h-10 w-10 rounded-full text-xs font-semibold uppercase transition-colors duration-200 ${
              selected ? 'text-navy' : 'text-white/75 hover:text-white'
            }`}
          >
            {selected && (
              <motion.span
                layoutId="language-pill"
                className="absolute inset-0 rounded-full bg-white"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative">{code}</span>
          </button>
        )
      })}
    </div>
  )
}
