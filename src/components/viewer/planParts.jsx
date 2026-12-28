// Furniture and doors as lines, in centimetres. They take the text colour; `--sheet` is the paper.
export const box = ([x0, y0, x1, y1]) => ({ x: Math.min(x0, x1), y: Math.min(y0, y1), width: Math.abs(x1 - x0), height: Math.abs(y1 - y0) })
const line = { fill: 'none', stroke: 'currentColor', strokeOpacity: 0.5, strokeWidth: 2 }
const soft = { fill: 'currentColor', fillOpacity: 0.07, stroke: 'currentColor', strokeOpacity: 0.5, strokeWidth: 2 }

/** A furnishing seen from above, as drawn on an architect's plan. */
export function Piece({ item: [type, x0, y0, x1, y1, face, o = {}] }) {
  const cx = (x0 + x1) / 2
  const cy = (y0 + y1) / 2
  const sideways = face === 'e' || face === 'w'
  const w = sideways ? y1 - y0 : x1 - x0
  const d = sideways ? x1 - x0 : y1 - y0
  const turn = { s: 0, n: 180, e: -90, w: 90 }[face] + (o.rot ?? 0)
  const upright = type === 'table' || type === 'planter' || type === 'jacuzzi'
  const L = -w / 2
  const T = -d / 2
  const r = Math.min(x1 - x0, y1 - y0) / 2

  if (upright) {
    if (type === 'planter') return <circle cx={cx} cy={cy} r={r} {...soft} fill="#8fa36b" fillOpacity="0.45" />
    if (o.round || o.cafe || type === 'jacuzzi') return <circle cx={cx} cy={cy} r={r} {...soft} />
    const [n = 0, s = 0, west = 0, east = 0] = o.chairs ?? []
    const seats = []
    const put = (count, along, at) => {
      for (let i = 0; i < count; i++) {
        const p = (i + 0.5) / count
        seats.push(along ? [x0 + (x1 - x0) * p, at] : [at, y0 + (y1 - y0) * p])
      }
    }
    put(n, true, y0 - 16)
    put(s, true, y1 + 16)
    put(west, false, x0 - 16)
    put(east, false, x1 + 16)
    return (
      <g>
        {seats.map(([x, y]) => (
          <rect key={`${x} ${y}`} x={x - 20} y={y - 20} width="40" height="40" rx="10" {...line} />
        ))}
        <rect {...box([x0, y0, x1, y1])} rx="4" {...soft} fill="var(--sheet)" fillOpacity="1" />
      </g>
    )
  }

  const inner = {
    bed2: (
      <>
        <rect x={L + 10} y={T + 12} width={w / 2 - 16} height="40" rx="8" {...line} />
        <rect x="6" y={T + 12} width={w / 2 - 16} height="40" rx="8" {...line} />
        <path d={`M${L} ${T + 72}h${w}`} {...line} />
      </>
    ),
    bed1: (
      <>
        <rect x={L + 10} y={T + 12} width={w - 20} height="36" rx="8" {...line} />
        <path d={`M${L} ${T + 66}h${w}`} {...line} />
      </>
    ),
    sofa: <path d={`M${L + 18} ${-T}V${T + 22}H${-L - 18}V${-T}`} {...line} />,
    armchair: <path d={`M${L + 14} ${-T}V${T + 18}H${-L - 14}V${-T}`} {...line} />,
    wardrobe: <path d={`M${L} 0H${-L}`} {...line} strokeDasharray="10 7" />,
    shower: <path d={`M${L} ${T}L${-L} ${-T}M${-L} ${T}L${L} ${-T}`} {...line} strokeOpacity="0.28" />,
    tub: <rect x={L + 10} y={T + 10} width={w - 20} height={d - 20} rx={Math.min(w, d) / 2 - 10} {...line} />,
    wc: <ellipse cx="0" cy={d * 0.12} rx={w * 0.38} ry={d * 0.34} {...line} />,
    bidet: <ellipse cx="0" cy={d * 0.1} rx={w * 0.34} ry={d * 0.32} {...line} />,
    vanity: <ellipse cx="0" cy="0" rx={Math.min(w * 0.3, 24)} ry={d * 0.28} {...line} />,
    washer: <circle r={Math.min(w, d) * 0.3} {...line} />,
    lift: <path d={`M${L} ${T}L${-L} ${-T}M${-L} ${T}L${L} ${-T}`} {...line} />,
    tv: <path d={`M${L * 0.7} ${T + 8}H${-L * 0.7}`} {...line} strokeWidth="6" />,
    pool: <rect x={L + 16} y={T + 16} width={w - 32} height={d - 32} fill="#5fa3a0" fillOpacity="0.5" />,
  }[type]
  // Hob and sink are given as positions on the plan, not on the piece.
  const spots = (type === 'kitchen' || type === 'island') && [['hob', o.hob], ['sink', o.sink]].filter(([, at]) => at !== undefined)

  return (
    <>
      <g transform={`translate(${cx} ${cy}) rotate(${turn})`}>
        <rect x={L} y={T} width={w} height={d} rx={/sofa|bed|armchair|pouf|chaise|lounger/.test(type) ? 10 : 3} {...soft} />
        {inner}
      </g>
      {spots && spots.map(([name, at]) => {
        const [x, y] = sideways ? [cx, at] : [at, cy]
        return name === 'hob' ? (
          <g key={name}>{[-12, 12].flatMap((a) => [-11, 11].map((b) => <circle key={`${a} ${b}`} cx={x + a} cy={y + b} r="7" {...line} />))}</g>
        ) : (
          <rect key={name} x={x - 20} y={y - 16} width="40" height="32" rx="7" {...line} />
        )
      })}
    </>
  )
}

export function Door({ opening: [, x0, y0, x1, y1, hinge, side] }) {
  const along = x1 - x0 > y1 - y0
  const size = along ? x1 - x0 : y1 - y0
  const out = side === '+' ? 1 : -1
  const a = hinge === 'a'
  const pivot = along ? [a ? x0 : x1, side === '+' ? y1 : y0] : [side === '+' ? x1 : x0, a ? y0 : y1]
  const tip = along ? [pivot[0], pivot[1] + out * size] : [pivot[0] + out * size, pivot[1]]
  const shut = along ? [a ? x1 : x0, pivot[1]] : [pivot[0], a ? y1 : y0]
  const sweep = Number((along ? out : -out) * (a ? 1 : -1) < 0)
  return <path d={`M${pivot}L${tip}A${size} ${size} 0 0 ${sweep} ${shut}`} {...line} strokeOpacity="0.75" />
}
