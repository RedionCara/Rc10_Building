import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useLanguage } from '../../i18n/LanguageContext'

const link =
  'group flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-brand transition-colors hover:text-terracotta-ink'

/** The previous / current / next bar shown under each section in the mockups. */
export default function SectionPager({ previous, current, next }) {
  const { t } = useLanguage()

  return (
    <nav aria-label={`${t('common.sectionPager')}: ${t(current)}`} className="mt-16 border-t border-navy/10 pt-3 lg:mt-20">
      <ul className="flex flex-wrap items-center justify-between gap-x-6">
        <li>
          <a href={`#${previous.id}`} className={link}>
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
            {t(previous.labelKey)}
          </a>
        </li>
        <li className="text-xs font-semibold uppercase tracking-wide max-sm:hidden" aria-hidden="true">
          {t(current)}
        </li>
        <li>
          <a href={`#${next.id}`} className={link}>
            {t(next.labelKey)}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </a>
        </li>
      </ul>
    </nav>
  )
}
