import { MotionConfig } from 'framer-motion'
import { useEffect, useRef } from 'react'
import Footer from './components/layout/Footer'
import Navbar from './components/layout/Navbar'
import WhatsAppButton from './components/layout/WhatsAppButton'
import Hero from './components/sections/Hero'
import Lobby from './components/sections/Lobby'
import Location from './components/sections/Location'
import Offices from './components/sections/Offices'
import Parking from './components/sections/Parking'
import Residences from './components/sections/Residences'
import Shops from './components/sections/Shops'
import { useLanguage } from './i18n/LanguageContext'

export default function App() {
  const { t } = useLanguage()
  const hero = useRef(null)

  // The browser looks for the #section before React has rendered it.
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#main"
        className="sr-only z-[60] rounded-md bg-white px-4 py-3 text-sm font-semibold focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {t('nav.skip')}
      </a>
      <Navbar />
      {/* Everything the open mobile menu must block sits inside #page. */}
      <div id="page">
        <main id="main" tabIndex={-1} className="overflow-x-clip outline-none">
          <Hero ref={hero} />
          <Lobby />
          <Shops />
          <Offices />
          <Residences onSeeFloors={() => hero.current.openFloors()} />
          <Parking />
          <Location />
        </main>
        <Footer />
        <WhatsAppButton />
      </div>
    </MotionConfig>
  )
}
