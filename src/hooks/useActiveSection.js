import { useEffect, useState } from 'react'

/**
 * Returns the id of the section currently crossing the middle of the viewport.
 * `page` changes when the sections on screen are replaced by another page's.
 */
export function useActiveSection(ids, page) {
  const [active, setActive] = useState(ids[0])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting)
        if (visible) setActive(visible.target.id)
      },
      { rootMargin: '-45% 0px -54% 0px' },
    )
    ids.map((id) => document.getElementById(id))
      .filter(Boolean)
      .forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [ids, page])

  return active
}
