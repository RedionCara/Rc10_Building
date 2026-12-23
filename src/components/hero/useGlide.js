import { animate, useReducedMotion } from 'framer-motion'
import { useCallback, useEffect, useRef } from 'react'

const TAKEOVER = ['wheel', 'touchstart', 'keydown', 'pointerdown']

/**
 * Scrolls the page with the given transition. Using the photo's own transition
 * keeps the two in step, so the photo travels in a straight line on screen.
 * The visitor scrolling, tapping or pressing a key stops it.
 */
export function useGlide(transition) {
  const reduceMotion = useReducedMotion()
  const stop = useRef(() => {})

  useEffect(() => () => stop.current(), [])

  return useCallback(
    (target) => {
      stop.current()
      const top = Math.max(0, target)
      const scroll = (value) => window.scrollTo({ top: value, behavior: 'instant' })
      if (reduceMotion) return scroll(top)

      const end = () => {
        animation.stop()
        TAKEOVER.forEach((type) => window.removeEventListener(type, end))
      }
      const animation = animate(window.scrollY, top, { ...transition, onUpdate: scroll, onComplete: end })
      TAKEOVER.forEach((type) => window.addEventListener(type, end, { passive: true }))
      stop.current = end
    },
    [reduceMotion, transition],
  )
}
