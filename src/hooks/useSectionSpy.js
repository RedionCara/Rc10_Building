import { useEffect, useState } from 'react'

/**
 * The id of the section being read: the last one whose top has passed the upper
 * third of the screen. Sections can sit side by side; then `preferred` (the one
 * the visitor jumped to) wins over its neighbour, otherwise the first in the row.
 * It rests while its page is hidden (`enabled` is false).
 */
export function useSectionSpy(ids, preferred, enabled) {
  const [active, setActive] = useState(ids[0])

  useEffect(() => {
    if (!enabled) return
    let frame = 0
    const update = () => {
      frame = 0
      const tops = ids.map((id) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity)
      const line = window.innerHeight * 0.4
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
      const passed = tops.filter((top) => top <= line)
      const rowTop = atEnd ? Math.max(...tops) : passed.length ? Math.max(...passed) : tops[0]
      const row = ids.filter((_, i) => Math.abs(tops[i] - rowTop) < 8)
      setActive(row.includes(preferred) ? preferred : row[0])
    }
    const schedule = () => {
      frame ||= requestAnimationFrame(update)
    }
    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [ids, preferred, enabled])

  return active
}
