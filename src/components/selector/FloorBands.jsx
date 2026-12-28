import { useEffect, useRef } from 'react'
import { FLOORS, getFloor } from '../../data/floorsData'
import { bandPoints, HEIGHT, sidePoints, WIDTH } from './facade'

const HOVER_DELAY = 90

/**
 * Floor outlines drawn over the picture of the building in `view`. It must fill a
 * box with the picture's proportions. Mouse and touch shortcut only: the floor list is the
 * keyboard equivalent. Without `onSelect` it is decoration. The floor of `unit`
 * is split into its homes, and the unit's own part is lit.
 */
export default function FloorBands({ view, unit, isEnabled, onHover, onSelect, onSelectUnit, className = '' }) {
  const activeLevel = unit?.level ?? null
  const parts = unit?.side ? getFloor(unit.level).units : []
  const split = parts.length > 1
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
            points={bandPoints(view, level)}
            onPointerEnter={interactive && enabled ? (event) => hover(event, level) : undefined}
            onPointerLeave={() => clearTimeout(timer.current)}
            onClick={interactive && enabled ? () => onSelect(level) : undefined}
            strokeWidth={active ? 5 : 1.6}
            className={`transition-[fill,stroke] duration-300 ${
              !interactive ? 'pointer-events-none' : enabled ? 'cursor-pointer' : 'cursor-not-allowed'
            } ${
              active
                ? `stroke-[#ffd9bd] [filter:drop-shadow(0_0_16px_#ff9a5c)] ${split ? 'fill-terracotta/25' : 'fill-terracotta/60'}`
                : enabled
                  ? 'fill-white/0 stroke-white/40 hover:fill-terracotta/35'
                  : 'fill-navy/55 stroke-white/10'
            }`}
          />
        )
      })}
      {split &&
        parts.flatMap((part) => sidePoints(view, unit.level, part.side, parts.length).map((points, i) => (
          <polygon
            key={part.id + i}
            data-unit={part.id}
            points={points}
            strokeWidth={1.6}
            // The pointer is still on the same floor here.
            onPointerEnter={interactive ? (event) => hover(event, unit.level) : undefined}
            onPointerLeave={() => clearTimeout(timer.current)}
            onClick={interactive ? () => onSelectUnit(part.id) : undefined}
            className={`stroke-[#ffd9bd]/70 transition-[fill] duration-300 ${interactive ? 'cursor-pointer' : 'pointer-events-none'} ${
              part.id === unit.id ? 'fill-terracotta/75' : 'fill-white/0 hover:fill-terracotta/40'
            }`}
          />
        )))}
    </svg>
  )
}
