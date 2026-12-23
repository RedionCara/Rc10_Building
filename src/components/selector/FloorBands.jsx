import { useEffect, useRef } from 'react'
import { FLOORS } from '../../data/floorsData'
import { bandPoints, HEIGHT, WIDTH } from './facade'

const HOVER_DELAY = 90

/**
 * Floor outlines drawn over the building photo. It must fill a box with the
 * photo's proportions. Mouse and touch shortcut only: the floor list is the
 * keyboard equivalent. Without `onSelect` it is decoration.
 */
export default function FloorBands({ level: activeLevel, isEnabled, onHover, onSelect, className = '' }) {
  const timer = useRef(null)
  const interactive = Boolean(onSelect)

  useEffect(() => () => clearTimeout(timer.current), [])

  // The short delay lets the pointer cross other floors on its way to the card.
  const hover = (event, level) => {
    if (event.pointerType !== 'mouse') return
    clearTimeout(timer.current)
    timer.current = setTimeout(() => onHover(level), HOVER_DELAY)
  }

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className={`absolute inset-0 h-full w-full ${className}`} aria-hidden="true">
      {FLOORS.map(({ level }) => {
        const active = level === activeLevel
        const enabled = !interactive || isEnabled(level)
        return (
          <polygon
            key={level}
            data-floor={level}
            points={bandPoints(level)}
            onPointerEnter={interactive && enabled ? (event) => hover(event, level) : undefined}
            onPointerLeave={() => clearTimeout(timer.current)}
            onClick={interactive && enabled ? () => onSelect(level) : undefined}
            strokeWidth={active ? 1 : 0.3}
            className={`transition-all duration-300 ${
              !interactive ? 'pointer-events-none' : enabled ? 'cursor-pointer' : 'cursor-not-allowed'
            } ${
              active
                ? 'fill-terracotta/60 stroke-[#ffd9bd] [filter:drop-shadow(0_0_4px_#ff9a5c)]'
                : enabled
                  ? 'fill-white/0 stroke-white/40 hover:fill-terracotta/35'
                  : 'fill-navy/55 stroke-white/10'
            }`}
          />
        )
      })}
    </svg>
  )
}
