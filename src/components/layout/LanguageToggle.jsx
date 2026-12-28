import { Globe } from 'lucide-react'
import { LANGUAGES, useLanguage } from '../../i18n/LanguageContext'
import SlidingMarker from '../ui/SlidingMarker'

// `sq` is the standard code for Albanian; visitors know it as AL.
const LABELS = { en: ['EN', 'English'], sq: ['AL', 'Shqip'] }

/** A glass pill whose copper marker slides to the chosen language. */
export default function LanguageToggle() {
  const { language, setLanguage, t } = useLanguage()

  return (
    <div
      role="group"
      aria-label={t('nav.language')}
      className="flex shrink-0 items-center rounded-full border border-white/15 bg-white/5 transition-colors duration-300 hover:border-sand/45 lg:pl-3"
    >
      <Globe className="mr-1.5 h-4 w-4 text-sand/80 max-lg:hidden" strokeWidth={1.5} aria-hidden="true" />
      <div className="relative flex">
        <SlidingMarker
          index={LANGUAGES.indexOf(language)}
          count={LANGUAGES.length}
          className="inset-y-0 rounded-full border border-terracotta bg-linear-to-b from-terracotta/55 to-terracotta/20 shadow-[0_0_0.875rem_rgb(200_122_74/0.45)]"
        />
        {LANGUAGES.map((code) => {
          const [label, name] = LABELS[code]
          const selected = code === language
          return (
            <button
              key={code}
              type="button"
              lang={code}
              title={name}
              aria-label={`${label}, ${name}`}
              aria-pressed={selected}
              onClick={() => setLanguage(code)}
              className={`relative h-10 w-10 max-[374px]:w-9 rounded-full text-xs font-semibold tracking-[0.06em] transition-[color,scale] duration-300 ease-premium active:scale-90 sm:w-11 ${
                selected ? 'text-white' : 'text-[#a9b6c7] hover:text-sand'
              }`}
            >
              {label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
