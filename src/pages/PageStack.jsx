import { useLayoutEffect, useRef, useState } from 'react'
import { matchPath, Navigate, useLocation } from 'react-router'
import { MOVED_ANCHORS, ROUTES } from '../data/navigation'
import HomePage from './HomePage'
import UrbanLifePage from './UrbanLifePage'

const PAGES = { [ROUTES.home]: HomePage, [ROUTES.urbanLife]: UrbanLifePage }

/**
 * Shows the page of the current address. A page that was opened stays open,
 * hidden, when the visitor goes to the other one. Coming back therefore shows it
 * as it was left: the chosen floor and plan, the map, the open tabs and
 * whatever was typed in the form.
 */
export default function PageStack() {
  const location = useLocation()
  const current = Object.keys(PAGES).find((path) => matchPath(path, location.pathname))
  const moved = current === ROUTES.home && MOVED_ANCHORS[location.hash]
  const target = !current ? ROUTES.home : moved ? ROUTES.urbanLife + moved : null

  // The last address of each opened page. A hidden page keeps its own.
  const [opened, setOpened] = useState({})
  if (!target && opened[current] !== location) {
    setOpened({ ...opened, [current]: location })
    return null // rendered again at once, with the page
  }

  return (
    <>
      {target && <Navigate to={target} replace />}
      {Object.entries(PAGES).map(
        ([path, Page]) =>
          opened[path] && (
            <Sheet key={path} active={path === current && !target}>
              <Page location={opened[path]} active={path === current && !target} />
            </Sheet>
          ),
      )}
    </>
  )
}

function Sheet({ active, children }) {
  const ref = useRef(null)

  // An open photo would keep the other page blocked.
  useLayoutEffect(() => {
    if (!active) ref.current.querySelectorAll('dialog[open]').forEach((dialog) => dialog.close())
  }, [active])

  return (
    <div ref={ref} hidden={!active}>
      {children}
    </div>
  )
}
