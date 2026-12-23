import { IMAGES } from '../../data/images'
import { TYPOLOGY_PLANS } from '../../data/typologyPlans'
import { buildPlan } from './isometric'

const RENDER_RATIO = 304 / 240

const PLANS = Object.fromEntries(
  Object.entries(TYPOLOGY_PLANS).map(([type, plan]) => [
    type,
    plan.image ? { ...plan, ratio: RENDER_RATIO } : buildPlan(plan),
  ]),
)

/** Rooms that can be opened for a unit type, in display order. */
export const planRooms = (type) => PLANS[type].hotspots.map((spot) => spot.room)

/** 3D cutaway plan. `renderHotspot(room, style)` places markers over its rooms. */
export default function TypologyPlan({ type, label, renderHotspot }) {
  const plan = PLANS[type]

  return (
    <div className="relative mx-auto w-full max-w-xl" style={{ aspectRatio: plan.ratio }}>
      {plan.image ? (
        <img src={IMAGES[plan.image]} alt={label} loading="lazy" className="h-full w-full" />
      ) : (
        <svg viewBox={plan.viewBox} role="img" aria-label={label} className="h-full w-full drop-shadow-xl">
          {plan.shapes.map((shape, i) => (
            <path key={i} d={shape.d} fill={shape.fill} stroke={shape.fill} strokeWidth="0.4" />
          ))}
        </svg>
      )}
      {renderHotspot && plan.hotspots.map((s) => renderHotspot(s.room, { left: `${s.left}%`, top: `${s.top}%` }))}
    </div>
  )
}
