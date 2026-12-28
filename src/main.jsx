import '@fontsource/cormorant-garamond/500.css'
import '@fontsource/cormorant-garamond/600.css'
import '@fontsource-variable/inter'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App'
import { InquiryProvider } from './context/InquiryContext'
import { LanguageProvider } from './i18n/LanguageContext'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* BASE_URL is the folder the site is published in (`vite build --base`). */}
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <LanguageProvider>
        <InquiryProvider>
          <App />
        </InquiryProvider>
      </LanguageProvider>
    </BrowserRouter>
  </StrictMode>,
)
