import { Link } from 'react-router'
import { NAV_ITEMS, ROUTES, URBAN_SECTIONS } from '../../data/navigation'
import { useLanguage } from '../../i18n/LanguageContext'
import ContactLinks from '../contact/ContactLinks'
import Logo from './Logo'

// Every page, with the sections of the Urban Life page after it.
const LINKS = NAV_ITEMS.flatMap((item) =>
  item.to === ROUTES.urbanLife
    ? [item, ...URBAN_SECTIONS.map(({ id, labelKey }) => ({ id, labelKey, to: `${ROUTES.urbanLife}#${id}` }))]
    : [item],
)

export default function Footer() {
  const { t } = useLanguage()

  return (
    <footer className="relative bg-ink text-white">
      <div aria-hidden="true" className="brass-rule" />
      <div data-keep-clear className="page-gutter grid gap-x-10 gap-y-8 pb-8 pt-10 md:grid-cols-[1fr_1.05fr_auto]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/70">{t('footer.text')}</p>
          <p className="mt-2 text-sm text-white/70">{t('location.address')}</p>
        </div>
        <nav aria-label={t('footer.explore')}>
          <h2 className="text-xl font-semibold">{t('footer.explore')}</h2>
          <ul className="mt-1 grid grid-cols-2 gap-x-6">
            {LINKS.map(({ id, labelKey, to }) => (
              <li key={id}>
                <Link to={to} className="inline-flex min-h-11 items-center text-sm text-[#b9c4d3] transition-colors hover:text-sand md:min-h-9">
                  {t(labelKey)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="text-xl font-semibold">{t('footer.contact')}</h2>
          <ContactLinks className="mt-1" />
        </div>
      </div>
      <div className="page-gutter">
        {/* The right padding keeps the text clear of the WhatsApp button. */}
        <p className="border-t border-white/10 py-5 pr-20 text-xs leading-relaxed text-white/65">
          © {new Date().getFullYear()} Nexus 12. {t('footer.rights')} {t('footer.note')}
        </p>
      </div>
    </footer>
  )
}
