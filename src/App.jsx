import { MotionConfig } from 'framer-motion'
import Footer from './components/layout/Footer'
import Navbar from './components/layout/Navbar'
import WhatsAppButton from './components/layout/WhatsAppButton'
import { useRouteScroll } from './hooks/useRouteScroll'
import { useLanguage } from './i18n/LanguageContext'
import PageStack from './pages/PageStack'

/** The navbar, footer and chat button stay mounted; only <main> changes with the page. */
export default function App() {
  const { t } = useLanguage()
  useRouteScroll()

  const skipToContent = (event) => {
    event.preventDefault()
    const main = document.getElementById('main')
    main.focus({ preventScroll: true })
    main.scrollIntoView()
  }

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#main"
        onClick={skipToContent}
        className="sr-only z-[60] rounded-md bg-white px-4 py-3 text-sm font-semibold focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {t('nav.skip')}
      </a>
      <Navbar />
      {/* Everything the open mobile menu must block sits inside #page. */}
      <div id="page">
        <main id="main" tabIndex={-1} className="overflow-x-clip outline-none">
          <PageStack />
        </main>
        <Footer />
        <WhatsAppButton />
      </div>
    </MotionConfig>
  )
}
