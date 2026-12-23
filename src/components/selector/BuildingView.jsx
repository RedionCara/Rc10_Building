import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { FLOORS } from '../../data/floorsData'
import { IMAGES } from '../../data/images'
import { useLanguage } from '../../i18n/LanguageContext'
import UnitCard from './UnitCard'

// Position of floors 1–10 on building-exterior.webp, in a 176 × 216 grid.
// If the photo is replaced, adjust these: x of the tower's left edge, corner
// and right edge, with the roof line and the bottom of floor 1 at each.
const WIDTH = 176
const HEIGHT = 216
const EDGES = [
  { x: 83, roof: 34, base: 170 },
  { x: 115, roof: 22, base: 170 },
  { x: 176, roof: 38, base: 171 },
]
const HOVER_DELAY = 90

const lineAt = (edge, level) => edge.roof + ((edge.base - edge.roof) * (10 - level)) / 10
const bandPoints = (level) =>
  [
    ...EDGES.map((e) => `${e.x},${lineAt(e, level)}`),
    ...[...EDGES].reverse().map((e) => `${e.x},${lineAt(e, level - 1)}`),
  ].join(' ')
const middle = (level) => (lineAt(EDGES[0], level) + lineAt(EDGES[0], level - 1)) / 2

export default function BuildingView({ unit, isEnabled, onHover, onSelect, onViewPlan }) {
  const { t } = useLanguage()
  const timer = useRef(null)
  const y = middle(unit.level)
  const cardTop = `clamp(0.5rem, calc(${(y / HEIGHT) * 100}% - 6.5rem), calc(100% - 15rem))`

  useEffect(() => () => clearTimeout(timer.current), [])

  // The short delay lets the pointer cross other floors on its way to the card.
  const hover = (event, level) => {
    if (event.pointerType !== 'mouse') return
    clearTimeout(timer.current)
    timer.current = setTimeout(() => onHover(level), HOVER_DELAY)
  }

  return (
    <div
      onPointerLeave={() => {
        clearTimeout(timer.current)
        onHover(null)
      }}
    >
      <div className="relative overflow-hidden rounded-xl" style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}>
        <img src={IMAGES['building-exterior']} alt={t('selector.imageAlt')} loading="lazy" className="h-full w-full" />
        {/* Mouse and touch shortcut; the floor list is the keyboard equivalent. */}
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
          {FLOORS.map(({ level }) => {
            const active = level === unit.level
            const enabled = isEnabled(level)
            return (
              <polygon
                key={level}
                data-floor={level}
                points={bandPoints(level)}
                onPointerEnter={(event) => enabled && hover(event, level)}
                onPointerLeave={() => clearTimeout(timer.current)}
                onClick={() => enabled && onSelect(level)}
                strokeWidth={active ? 1 : 0.3}
                className={`transition-all duration-300 ${enabled ? 'cursor-pointer' : 'cursor-not-allowed'} ${
                  active
                    ? 'fill-terracotta/60 stroke-[#ffd9bd] [filter:drop-shadow(0_0_4px_#ff9a5c)]'
                    : enabled
                      ? 'fill-white/0 stroke-white/40 hover:fill-terracotta/35'
                      : 'fill-navy/55 stroke-white/10'
                }`}
              />
            )
          })}
          <g className="max-sm:hidden" stroke="#ffffff" strokeWidth="0.8" pointerEvents="none">
            <line x1="70" x2={EDGES[0].x} y1={y} y2={y} />
            <circle cx={EDGES[0].x} cy={y} r="1.8" fill="#c87a4a" />
          </g>
        </svg>

        <div className="absolute left-[2%] w-[41%] max-sm:hidden" style={{ top: cardTop }}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={unit.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              transition={{ duration: 0.25 }}
            >
              <UnitCard unit={unit} onViewPlan={onViewPlan} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-4 sm:hidden">
        <UnitCard unit={unit} onViewPlan={onViewPlan} />
      </div>
    </div>
  )
}
