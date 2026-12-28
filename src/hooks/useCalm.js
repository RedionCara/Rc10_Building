import { useEffect, useState } from 'react'

// The opening animation of the Hero ends about here.
const OPENING = 2800
const whenIdle = window.requestIdleCallback ?? ((callback) => setTimeout(callback, 200))
const cancelIdle = window.cancelIdleCallback ?? clearTimeout

/** Turns true once the page has loaded, its opening animation is over and the browser has time to spare. */
export function useCalm() {
  const [calm, setCalm] = useState(false)

  useEffect(() => {
    let timer
    let idle
    const start = () => {
      timer = setTimeout(() => {
        idle = whenIdle(() => setCalm(true), { timeout: 3000 })
      }, OPENING)
    }
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    return () => {
      window.removeEventListener('load', start)
      clearTimeout(timer)
      cancelIdle(idle)
    }
  }, [])

  return calm
}
