import { Mail, Phone } from 'lucide-react'
import { CONTACT, telephone, whatsapp } from '../../data/contact'
import { useLanguage } from '../../i18n/LanguageContext'
import WhatsAppIcon from '../ui/WhatsAppIcon'

/** Email, phone and WhatsApp. */
export default function ContactLinks({ className = '' }) {
  const { t } = useLanguage()
  const links = [
    { key: 'email', Icon: Mail, text: CONTACT.email, href: `mailto:${CONTACT.email}` },
    { key: 'phone', Icon: Phone, text: CONTACT.phone, href: telephone() },
    { key: 'whatsapp', Icon: WhatsAppIcon, text: `${CONTACT.whatsapp} (${t('contact.whatsapp')})`, href: whatsapp(t('contact.greeting')), target: '_blank', rel: 'noreferrer' },
  ]

  return (
    <ul className={className}>
      {links.map(({ key, Icon, text, ...link }) => (
        <li key={key}>
          <a
            {...link}
            aria-label={key === 'whatsapp' ? text : `${t(`contact.${key}`)}: ${text}`}
            className="inline-flex min-h-11 items-center gap-3 text-sm font-medium transition-colors hover:text-sand"
          >
            <Icon className="h-5 w-5 shrink-0 text-terracotta" />
            {text}
          </a>
        </li>
      ))}
    </ul>
  )
}
