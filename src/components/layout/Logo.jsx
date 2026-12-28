import { Link } from 'react-router'
import { ROUTES } from '../../data/navigation'
import { useLanguage } from '../../i18n/LanguageContext'

export default function Logo() {
  const { t } = useLanguage()

  return (
    <Link to={ROUTES.home} className="group flex min-h-11 shrink-0 items-center gap-2.5">
      <svg
        viewBox="0 0 32 36"
        className="h-9 w-8 text-sand transition-transform duration-500 ease-premium group-hover:-translate-y-0.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        aria-hidden="true"
      >
        <path d="M2 34V2h6l16 22V2h6v32h-6L8 12v22z" />
      </svg>
      <span className="flex flex-col whitespace-nowrap leading-none">
        <span className="text-xl font-semibold tracking-[0.09em] text-sand">NEXUS 12</span>
        <span className="mt-1 text-[0.6rem] font-medium uppercase tracking-[0.06em] text-sand/80 max-[374px]:hidden">
          {t('brand.tagline')}
        </span>
      </span>
    </Link>
  )
}
