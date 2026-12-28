import { MARGIN } from './margin'
import { box, Door, Piece } from './planParts'
import { roomsOf, ZONE_COLOURS, zoneOf } from './rooms'

/**
 * The plan as light lines on the dark stage. It lies exactly where the 3D model will
 * rise from it. `mini` leaves only walls and zones. MeasuredPlan is the one to read.
 */
export default function Plan2D({ plan, mini, className = '' }) {
  const [w, h] = plan.size
  const pad = mini ? 1.02 : MARGIN
  const view = [w / 2 - (w * pad) / 2, h / 2 - (h * pad) / 2, w * pad, h * pad]

  return (
    <svg viewBox={view.join(' ')} className={className} aria-hidden="true" style={{ color: '#f8f6f2', '--sheet': '#16233a' }}>
      {roomsOf(plan).flatMap((room) => room.rects.map((r) => <rect key={`${room.id} ${r}`} {...box(r)} fill={ZONE_COLOURS[zoneOf(room.id)]} fillOpacity="0.22" />))}
      {!mini && plan.furniture.map((item) => <Piece key={item.slice(0, 5).join()} item={item} />)}
      {plan.walls.map((r) => (
        <rect key={r.join()} {...box(r)} fill="#f8f6f2" stroke="#f8f6f2" strokeWidth={mini ? 8 : 1} />
      ))}
      {(plan.slants ?? []).map((p) => (
        <polygon key={p.join()} points={p.join(' ')} fill="#f8f6f2" />
      ))}
      {plan.openings.map((o) => {
        const [kind, x0, y0, x1, y1] = o
        if ('wfs'.includes(kind)) {
          const along = x1 - x0 > y1 - y0
          const [mx, my] = [(x0 + x1) / 2, (y0 + y1) / 2]
          return (
            <g key={o.join()}>
              <rect {...box([x0, y0, x1, y1])} fill="#6f94b8" fillOpacity="0.5" stroke="#f8f6f2" strokeWidth="2" />
              <path d={along ? `M${x0} ${my}H${x1}` : `M${mx} ${y0}V${y1}`} stroke="#f8f6f2" strokeWidth={mini ? 6 : 2} />
            </g>
          )
        }
        return !mini && kind === 'd' ? <Door key={o.join()} opening={o} /> : null
      })}
      {plan.rails.map(([x0, y0, x1, y1]) => (
        <path key={[x0, y0, x1, y1].join()} d={`M${x0} ${y0}L${x1} ${y1}`} stroke="#dfb382" strokeWidth={mini ? 9 : 5} />
      ))}
    </svg>
  )
}
