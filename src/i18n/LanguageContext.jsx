import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { translations } from './translations'

const STORAGE_KEY = 'nexus12-language'
export const LANGUAGES = ['en', 'sq']

const LanguageContext = createContext(null)

function initialLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (LANGUAGES.includes(saved)) return saved
  } catch {
    // Storage can be blocked (private mode); fall back to the browser language.
  }
  return navigator.language?.toLowerCase().startsWith('sq') ? 'sq' : 'en'
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(initialLanguage)

  /** t('nav.building') → string in the active language. */
  const t = useCallback(
    (key) => {
      const value = key.split('.').reduce((node, part) => node?.[part], translations[language])
      if (value === undefined && import.meta.env.DEV) console.warn(`Missing translation: ${language}.${key}`)
      return value ?? key
    },
    [language],
  )

  useEffect(() => {
    document.documentElement.lang = language
    document.title = t('meta.title')
    document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.description'))
    try {
      localStorage.setItem(STORAGE_KEY, language)
    } catch {
      // Not being able to remember the choice is harmless.
    }
  }, [language, t])

  const value = useMemo(() => ({ language, setLanguage, t }), [language, t])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) throw new Error('useLanguage must be used inside <LanguageProvider>')
  return context
}
