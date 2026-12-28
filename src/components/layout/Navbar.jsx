import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { CONTACT_LINK, HOME_SECTIONS, NAV_ITEMS, ROUTES } from '../../data/navigation'
import { useActiveSection } from '../../hooks/useActiveSection'
import { useLanguage } from '../../i18n/LanguageContext'
import Button from '../ui/Button'
import LanguageToggle from './LanguageToggle'
import Logo from './Logo'

// Same width as --breakpoint-nav in index.css.
const DESKTOP_QUERY = '(min-width: 52rem)'

export default function Navbar() {
  const { t } = useLanguage()
  const { pathname } = useLocation()
  const section = useActiveSection(HOME_SECTIONS, pathname)
  const active = pathname === ROUTES.home ? section : 'urban-life'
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
    <header className="sticky top-0 z-50 border-b border-white/10 bg-ink">
      <div className="page-gutter flex h-20 items-center justify-between gap-3">
        <Logo />

        <nav aria-label={t('nav.label')} className="hidden h-full nav:block">
          <ul className="flex h-full items-center gap-1 lg:gap-2">
            {NAV_ITEMS.map(({ id, labelKey, to }) => (
              <li key={id} className="flex">
                <Link
                  to={to}
                  aria-current={active === id ? 'location' : undefined}
                  className={`flex min-h-11 items-center whitespace-nowrap rounded-full border px-3 text-[0.8125rem] transition-[color,background-color,border-color,box-shadow] duration-300 ease-premium lg:px-3.5 lg:text-sm xl:text-[0.9375rem] ${
                    active === id ? 'border-terracotta bg-terracotta/30 text-white shadow-[0_0_1rem_rgb(200_122_74/0.45)]' : 'border-transparent text-[#b9c4d3] hover:border-terracotta/50 hover:text-white'
                  }`}
                >
                  {t(labelKey)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2 max-[374px]:gap-1 sm:gap-3">
          <LanguageToggle />
          <Button pill to={CONTACT_LINK} className="max-sm:hidden">
            {t('cta.bookTour')}
          </Button>
          <button
            ref={menuButton}
            type="button"
            className="grid h-11 w-11 place-items-center rounded-md text-white transition-colors hover:bg-white/10 nav:hidden"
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
            className="absolute inset-x-0 top-20 max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain border-t border-white/10 bg-ink px-4 pb-6 shadow-2xl sm:px-6 nav:hidden"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <ul>
              {NAV_ITEMS.map(({ id, labelKey, to }) => (
                <li key={id} className="border-b border-white/10">
                  <Link
                    to={to}
                    aria-current={active === id ? 'location' : undefined}
                    onClick={() => setOpen(false)}
                    className={`flex min-h-14 items-center font-display text-2xl transition-colors active:text-terracotta ${
                      active === id ? 'text-terracotta' : 'text-white'
                    }`}
                  >
                    {t(labelKey)}
                  </Link>
                </li>
              ))}
            </ul>
            <Button pill to={CONTACT_LINK} className="mt-5 w-full sm:hidden" onClick={() => setOpen(false)}>
              {t('cta.bookTour')}
            </Button>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
