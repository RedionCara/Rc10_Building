import { NAV_ITEMS } from '../../data/navigation'
import { useLanguage } from '../../i18n/LanguageContext'
import ContactLinks from '../contact/ContactLinks'
import Logo from './Logo'

export default function Footer() {
  const { t } = useLanguage()

  return (
    <footer className="bg-navy text-white">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.2fr_1.4fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/70">{t('footer.text')}</p>
          <p className="mt-2 text-sm text-white/70">{t('location.address')}</p>
        </div>
        <nav aria-label={t('footer.explore')}>
          <h2 className="text-xl font-semibold">{t('footer.explore')}</h2>
          <ul className="mt-2 grid grid-cols-2 gap-x-6">
            {NAV_ITEMS.map(({ id, labelKey }) => (
              <li key={id}>
                <a href={`#${id}`} className="inline-flex min-h-11 items-center text-sm text-white/75 transition-colors hover:text-white">
                  {t(labelKey)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="text-xl font-semibold">{t('footer.contact')}</h2>
          <ContactLinks className="mt-2" />
        </div>
      </div>
      <div className="border-t border-white/10">
        {/* The right padding keeps the text clear of the WhatsApp button. */}
        <p className="container-page py-6 !pr-24 text-xs leading-relaxed text-white/60">
          © {new Date().getFullYear()} Nexus 12. {t('footer.rights')} {t('footer.note')}
        </p>
      </div>
    </footer>
  )
}
