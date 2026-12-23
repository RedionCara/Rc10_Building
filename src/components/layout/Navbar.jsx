import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { NAV_ALIASES, NAV_ITEMS, SECTION_IDS } from '../../data/navigation'
import { useActiveSection } from '../../hooks/useActiveSection'
import { useLanguage } from '../../i18n/LanguageContext'
import Button from '../ui/Button'
import LanguageToggle from './LanguageToggle'
import Logo from './Logo'

const DESKTOP_QUERY = '(min-width: 1280px)'

export default function Navbar() {
  const { t } = useLanguage()
  const section = useActiveSection(SECTION_IDS)
  const active = NAV_ALIASES[section] ?? section
  const [open, setOpen] = useState(false)
  const menuButton = useRef(null)

  // While the mobile menu is open: Escape closes it, the page behind it cannot
  // take focus, and it closes itself if the window grows to desktop width.
  useEffect(() => {
    if (!open) return
    const page = document.getElementById('page')
    const desktop = window.matchMedia(DESKTOP_QUERY)
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      menuButton.current?.focus()
    }
    const onResize = (event) => event.matches && setOpen(false)

    page?.setAttribute('inert', '')
    window.addEventListener('keydown', onKeyDown)
    desktop.addEventListener('change', onResize)
    return () => {
      page?.removeAttribute('inert')
      window.removeEventListener('keydown', onKeyDown)
      desktop.removeEventListener('change', onResize)
    }
  }, [open])

  return (
    <header className="sticky top-0 z-50 bg-navy shadow-lg shadow-navy/10">
      <div className="mx-auto flex h-20 max-w-[90rem] items-center justify-between gap-3 px-4 sm:px-6 2xl:px-10">
        <Logo />

        <nav aria-label={t('nav.label')} className="hidden h-full xl:block">
          <ul className="flex h-full items-stretch gap-4 2xl:gap-7">
            {NAV_ITEMS.map(({ id, labelKey }) => (
              <li key={id} className="flex">
                <a
                  href={`#${id}`}
                  aria-current={active === id ? 'location' : undefined}
                  className={`group relative flex items-center whitespace-nowrap text-[0.8125rem] font-medium transition-colors duration-200 ${
                    active === id ? 'text-terracotta' : 'text-white/85 hover:text-white'
                  }`}
                >
                  {t(labelKey)}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 bottom-0 h-0.5 origin-left bg-terracotta transition-transform duration-300 ease-premium ${
                      active === id ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageToggle />
          <Button href="#location" className="max-sm:hidden">
            {t('cta.bookTour')}
          </Button>
          <button
            ref={menuButton}
            type="button"
            className="grid h-11 w-11 place-items-center rounded-md text-white transition-colors hover:bg-white/10 xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={t(open ? 'nav.closeMenu' : 'nav.openMenu')}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            aria-label={t('nav.label')}
            className="absolute inset-x-0 top-20 max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain border-t border-white/10 bg-navy px-4 pb-6 shadow-2xl sm:px-6 xl:hidden"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <ul>
              {NAV_ITEMS.map(({ id, labelKey }) => (
                <li key={id} className="border-b border-white/10">
                  <a
                    href={`#${id}`}
                    aria-current={active === id ? 'location' : undefined}
                    onClick={() => setOpen(false)}
                    className={`flex min-h-14 items-center font-display text-2xl transition-colors active:text-terracotta ${
                      active === id ? 'text-terracotta' : 'text-white'
                    }`}
                  >
                    {t(labelKey)}
                  </a>
                </li>
              ))}
            </ul>
            <Button href="#location" className="mt-5 w-full sm:hidden" onClick={() => setOpen(false)}>
              {t('cta.bookTour')}
            </Button>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
