import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { whatsapp } from '../../data/contact'
import { useLanguage } from '../../i18n/LanguageContext'
import WhatsAppIcon from '../ui/WhatsAppIcon'

/**
 * Whether something marked `data-keep-clear` (the booking form, the footer's
 * links) is behind the button. Screens from 80rem have a margin wide enough for
 * both.
 */
function useCovering(pathname) {
  const [covering, setCovering] = useState(false)

  useEffect(() => {
    const behind = new Set()
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => behind[isIntersecting ? 'add' : 'delete'](target))
        setCovering(behind.size > 0)
      },
      // Only the strip at the bottom of the screen where the button is.
      { rootMargin: '-85% 0px 0px 0px' },
    )
    document.querySelectorAll('[data-keep-clear]').forEach((element) => observer.observe(element))
    return () => {
      observer.disconnect()
      setCovering(false)
    }
  }, [pathname])

  return covering
}

export default function WhatsAppButton() {
  const { t } = useLanguage()
  const { pathname } = useLocation()
  const covering = useCovering(pathname)

  return (
    <a
      href={whatsapp(t('contact.greeting'))}
      target="_blank"
      rel="noreferrer"
      aria-label={t('contact.whatsappChat')}
      className={`group fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-5 z-40 flex h-14 items-center rounded-full bg-terracotta px-3.5 text-white shadow-xl shadow-navy/30 transition-all duration-300 ease-premium hover:-translate-y-1 hover:bg-terracotta-dark active:scale-95 ${
        covering ? 'max-xl:invisible max-xl:translate-y-4 max-xl:opacity-0' : ''
      }`}
    >
      <WhatsAppIcon className="h-7 w-7" />
      <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold transition-all duration-300 ease-premium group-hover:ml-2.5 group-hover:max-w-48 group-focus-visible:ml-2.5 group-focus-visible:max-w-48">
        {t('contact.whatsappChat')}
      </span>
    </a>
  )
}
