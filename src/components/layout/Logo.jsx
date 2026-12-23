import { useLanguage } from '../../i18n/LanguageContext'

export default function Logo() {
  const { t } = useLanguage()

  return (
    <a href="#building" className="group flex min-h-11 shrink-0 items-center gap-2.5">
      <svg
        viewBox="0 0 32 36"
        className="h-9 w-8 text-terracotta transition-transform duration-500 ease-premium group-hover:-translate-y-0.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M2 34V2h6l16 22V2h6v32h-6L8 12v22z" />
      </svg>
      <span className="flex flex-col whitespace-nowrap leading-none">
        <span className="font-display text-2xl font-semibold tracking-wide text-white">NEXUS 12</span>
        <span className="mt-1 text-[0.6rem] font-medium uppercase tracking-[0.14em] text-white/70 max-[359px]:hidden">
          {t('brand.tagline')}
        </span>
      </span>
    </a>
  )
}
