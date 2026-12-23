import { whatsapp } from '../../data/contact'
import { useLanguage } from '../../i18n/LanguageContext'
import WhatsAppIcon from '../ui/WhatsAppIcon'

export default function WhatsAppButton() {
  const { t } = useLanguage()

  return (
    <a
      href={whatsapp(t('contact.greeting'))}
      target="_blank"
      rel="noreferrer"
      aria-label={t('contact.whatsappChat')}
      className="group fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-5 z-40 flex h-14 items-center rounded-full bg-[#128c7e] px-3.5 text-white shadow-xl shadow-navy/30 transition-all duration-300 ease-premium hover:-translate-y-1 hover:bg-[#0f766b] active:scale-95"
    >
      <WhatsAppIcon className="h-7 w-7" />
      <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold transition-all duration-300 ease-premium group-hover:ml-2.5 group-hover:max-w-48 group-focus-visible:ml-2.5 group-focus-visible:max-w-48">
        {t('contact.whatsappChat')}
      </span>
    </a>
  )
}
