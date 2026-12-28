import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router'

const STORAGE_KEY = 'nexus12-scroll'

function readPositions() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY)) ?? {}
  } catch {
    return {}
  }
}

/** Whether the page was opened with a reload or the browser's Back and Forward. */
const isReturnVisit = () => performance.getEntriesByType('navigation')[0]?.type !== 'navigate'

/**
 * Scrolls and moves keyboard focus after every navigation: to the #section in
 * the address, back to where the visitor was (Back, Forward, reload), or to the
 * top. It glides within a page and jumps between pages.
 */
export function useRouteScroll() {
  const { key: entry, pathname, hash } = useLocation()
  // Every page that is opened by its address has the same `entry`.
  const key = `${entry} ${pathname}${hash}`
  const type = useNavigationType()
  const positions = useRef(null)
  const currentKey = useRef(key)
  const previousPath = useRef(null)

  useEffect(() => {
    window.history.scrollRestoration = 'manual'
    const remember = () => {
      if (positions.current) positions.current[currentKey.current] = window.scrollY
    }
    const store = () => {
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(positions.current))
      } catch {
        // Without storage only the position after a reload is lost.
      }
    }
    window.addEventListener('scroll', remember, { passive: true })
    window.addEventListener('pagehide', store)
    return () => {
      window.removeEventListener('scroll', remember)
      window.removeEventListener('pagehide', store)
    }
  }, [])

  useLayoutEffect(() => {
    positions.current ??= readPositions()
    currentKey.current = key
    const firstView = previousPath.current === null
    // A link opened afresh goes to its own section, not to an earlier position.
    if (firstView && !isReturnVisit()) delete positions.current[key]
    const samePage = previousPath.current === pathname
    previousPath.current = pathname

    const behavior = samePage ? 'auto' : 'instant'
    const saved = type === 'POP' ? positions.current[key] : undefined
    const section = hash && document.getElementById(hash.slice(1))

    if (saved !== undefined) window.scrollTo({ top: saved, behavior: 'instant' })
    else if (section) section.scrollIntoView({ behavior })
    // A fresh page is already at the top; scrolling there would only force an extra layout.
    else if (!firstView) window.scrollTo({ top: 0, behavior })

    if (firstView) return
    const target = section || (samePage ? null : document.getElementById('main'))
    if (!target) return
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
    target.focus({ preventScroll: true })
  }, [key, pathname, hash, type])
}
