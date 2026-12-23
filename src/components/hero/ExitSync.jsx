import { LayoutGroupContext } from 'framer-motion'
import { useMemo } from 'react'

/**
 * Calls `onExit` in the same React update in which the <AnimatePresence> inside
 * removes what has left. Its own `onExitComplete` runs one update later, when
 * the page has already changed, so a layout animation driven by it would start
 * from the wrong place. `onExit` must be stable.
 */
export default function ExitSync({ onExit, children }) {
  const context = useMemo(() => ({ forceRender: onExit }), [onExit])
  return <LayoutGroupContext.Provider value={context}>{children}</LayoutGroupContext.Provider>
}
