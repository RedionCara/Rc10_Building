import { useEffect } from 'react'
import { useLanguage } from '../i18n/LanguageContext'

/** Sets the tab title and description while `active`. `key` holds a title and description translation. */
export function usePageMeta(key, active) {
  const { t } = useLanguage()

  useEffect(() => {
    if (!active) return
    document.title = t(`${key}.title`)
    document.querySelector('meta[name="description"]')?.setAttribute('content', t(`${key}.description`))
  }, [key, active, t])
}
