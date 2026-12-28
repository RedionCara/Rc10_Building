import { useLayoutEffect, useRef, useState } from 'react'
import { useLanguage } from '../../i18n/LanguageContext'
import { boundsOf, formatLength, isWindow, openingWidth, roomSize, sideChain, areaOf as sizeOf } from './measure'
import { Door, Piece } from './planParts'
import { roomsOf } from './rooms'

// All in pixels: the text keeps its size when the drawing grows, so more measurements fit.
const PAD = { left: 54, top: 54, right: 36, bottom: 96 } // below: a line of measurements, then the buttons
const TEXT = 11
const wide = (text, size = TEXT) => text.length * size * 0.56
const INK = '#1b2a41'
const MEASURE = '#9a5530'
const GLASS = '#3c6e99'
const halo = { stroke: '#fdfcf8', strokeWidth: 3.5, strokeLinejoin: 'round', paintOrder: 'stroke' }

const meet = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]

/** A measured line with a tick at both ends. The number is left out where it has no room. */
function Measure({ from, to, at, across, label, beyond }) {
  const point = (along, off = 0) => (across ? `${along} ${at + off}` : `${at + off} ${along}`)
  const middle = (from + to) / 2
  const away = beyond ? 12 : -4 // the number is on the side away from the plan
  const tick = (p) => (across ? `M${p - 3} ${at + 3}L${p + 3} ${at - 3}` : `M${at - 3} ${p + 3}L${at + 3} ${p - 3}`)
  return (
    <g>
      <path d={`M${point(from)}L${point(to)}${tick(from)}${tick(to)}`} stroke={MEASURE} strokeWidth="1" fill="none" />
      {wide(label) + 2 < to - from && (
        <text transform={across ? `translate(${middle} ${at + away})` : `translate(${at + away} ${middle}) rotate(-90)`} textAnchor="middle" fontSize={TEXT} fill={MEASURE}>
          {label}
        </text>
      )}
    </g>
  )
}

/** Name, size and area in a room, clear of the boxes in `avoid`, or only its number where that does not fit. */
function RoomLabel({ number, name, size, area, box: [x0, y0, x1, y1], avoid }) {
  const [w, h] = [x1 - x0 - 6, y1 - y0 - 6]
  // The free place nearest to the middle for a label of this size.
  const place = (across, down) => {
    const [cx, cy] = [(x0 + x1) / 2, (y0 + y1) / 2]
    const steps = [0, 0.25, -0.25, 0.5, -0.5, 0.75, -0.75, 1, -1]
    const spots = steps.flatMap((i) => steps.map((j) => [cx + (i * Math.max(0, w - across)) / 2, cy + (j * Math.max(0, h - down)) / 2]))
    const far = ([x, y]) => Math.hypot(x - cx, y - cy)
    return spots.sort((p, q) => far(p) - far(q)).find(([x, y]) => !avoid.some((b) => meet(b, [x - across / 2, y - down / 2, x + across / 2, y + down / 2])))
  }
  const widthOf = (l) => wide(l.text, l.font) * (l.bold ? 1.06 : 1)
  const words = name.split(' ')
  const half = Math.ceil(words.length / 2)
  const lines = (names, font) => [...names.map((text) => ({ text, bold: true, font: font + 0.5 })), { text: size, font }, { text: area, font }]
  const choices = [[name], ...(words.length > 1 ? [[words.slice(0, half).join(' '), words.slice(half).join(' ')]] : [])]
    .flatMap((names) => [TEXT + 0.5, TEXT - 1].map((font) => lines(names, font)))
  const fit = (turned) => {
    for (const list of choices) {
      const [long, thick] = [Math.max(...list.map(widthOf)), list.length * 13.5]
      if (long > (turned ? h : w) || thick > (turned ? w : h)) continue
      const at = turned ? place(thick, long) : place(long, thick)
      if (at) return { list, at, turned }
    }
  }
  const label = fit(false) ?? fit(true)
  if (!label) {
    const [x, y] = place(18, 18) ?? [(x0 + x1) / 2, (y0 + y1) / 2]
    return (
      <g>
        <circle cx={x} cy={y} r="9" fill="#ffffff" stroke={INK} />
        <text x={x} y={y + 4} textAnchor="middle" fontSize={TEXT} fontWeight="700" fill={INK}>{number}</text>
      </g>
    )
  }
  return (
    <text transform={`translate(${label.at})${label.turned ? ' rotate(-90)' : ''}`} textAnchor="middle" fill={INK} {...halo}>
      {label.list.map((line, i) => (
        <tspan key={line.text} x="0" y={(i - (label.list.length - 1) / 2) * 13.5 + 4} fontSize={line.font} fontWeight={line.bold ? 700 : 500}>
          {line.text}
        </tspan>
      ))}
    </text>
  )
}

/**
 * The plan as an architect draws it: walls, doors, windows and furniture with all their
 * measurements. `space` is the room it has in pixels; with `zoom` it grows beyond it and
 * is moved by scrolling or dragging. The numbers of the rooms are those of SizeTable.
 */
export default function MeasuredPlan({ plan, label, nameOf, areaOf, onRoom, space, zoom }) {
  const { t, language } = useLanguage()
  const frame = useRef(null)
  const grab = useRef(null)
  const [held, setHeld] = useState(false)
  const [width, height] = space.map((v) => v * zoom)

  // Growing keeps the middle in the middle.
  const before = useRef(zoom)
  useLayoutEffect(() => {
    const el = frame.current
    const f = zoom / before.current
    before.current = zoom
    if (f === 1) return
    el.scrollLeft = (el.scrollLeft + el.clientWidth / 2) * f - el.clientWidth / 2
    el.scrollTop = (el.scrollTop + el.clientHeight / 2) * f - el.clientHeight / 2
  }, [zoom])

  const [w, h] = plan.size
  const s = Math.max(0.01, Math.min((width - PAD.left - PAD.right) / w, (height - PAD.top - PAD.bottom) / h))
  const X = (cm) => PAD.left + (width - PAD.left - PAD.right - w * s) / 2 + cm * s
  const Y = (cm) => PAD.top + (height - PAD.top - PAD.bottom - h * s) / 2 + cm * s
  const metres = (cm) => formatLength(cm, language)
  const rooms = roomsOf(plan)
  const outer = boundsOf(plan.walls)
  const inside = (x, y) => rooms.some((r) => r.rects.some((q) => x > q[0] && x < q[2] && y > q[1] && y < q[3]))

  const widths = []
  for (const o of plan.openings) {
    const [, x0, y0, x1, y1, , side] = o
    const across = x1 - x0 > y1 - y0
    const text = metres(openingWidth(o))
    // An assumed window has no true width.
    if (openingWidth(o) * s < wide(text, 9.5) || (isWindow(o) && plan.assumed?.includes('windows'))) continue
    const [mx, my] = [(x0 + x1) / 2, (y0 + y1) / 2]
    // Outside the home where one side of the wall is outside, otherwise where the door does not swing.
    const free = across ? !inside(mx, y0 - 30) : !inside(x0 - 30, my)
    const taken = across ? !inside(mx, y1 + 30) : !inside(x1 + 30, my)
    const before = free || (!taken && side === '+')
    const at = across ? [X(mx), before ? Y(y0) - 3 : Y(y1) + 10] : [before ? X(x0) - 3 : X(x1) + 10, Y(my)]
    const half = wide(text, 9.5) / 2 + 2
    const box = across ? [at[0] - half, at[1] - 9, at[0] + half, at[1] + 2] : [at[0] - 9, at[1] - half, at[0] + 2, at[1] + half]
    // Where two would lie on each other the first stays: the table has them all.
    if (!widths.some((other) => meet(other.box, box))) widths.push({ key: o.join(), at, across, text, glass: isWindow(o), box })
  }

  const chains = [
    ['top', true, Y(0) - 19], ['bottom', true, Y(h) + 19],
    ['left', false, X(0) - 19], ['right', false, X(w) + 19],
  ]

  const avoid = widths.map(({ box }) => box)

  return (
    <div
      ref={frame}
      role="group"
      aria-label={label}
      tabIndex={zoom > 1 ? 0 : -1}
      className={`h-full w-full overflow-auto overscroll-contain bg-[#fdfcf8] ${zoom > 1 ? (held ? 'cursor-grabbing' : 'cursor-grab') : ''}`}
      onPointerDown={(event) => {
        if (zoom === 1 || event.pointerType !== 'mouse' || event.button) return
        grab.current = { x: event.clientX, y: event.clientY, left: frame.current.scrollLeft, top: frame.current.scrollTop, moved: false }
      }}
      onPointerMove={(event) => {
        const g = grab.current
        if (!g) return
        const [dx, dy] = [event.clientX - g.x, event.clientY - g.y]
        if (!g.moved && Math.hypot(dx, dy) < 5) return
        g.moved = true
        setHeld(true)
        frame.current.scrollLeft = g.left - dx
        frame.current.scrollTop = g.top - dy
      }}
      onPointerUp={() => {
        // The click that ends a drag must not open a room.
        const moved = grab.current?.moved
        grab.current = moved ? { ended: true } : null
        setHeld(false)
        if (moved) setTimeout(() => (grab.current = null))
      }}
      onPointerLeave={() => {
        grab.current = null
        setHeld(false)
      }}
    >
      <svg width={width} height={height} role="img" aria-label={label} className="block font-sans tabular-nums">
        <g transform={`translate(${X(0)} ${Y(0)}) scale(${s})`} style={{ color: INK, '--sheet': '#fdfcf8' }}>
          {rooms.map((room) => (
            <g key={room.id} data-room={room.id} onClick={onRoom && (() => !grab.current && onRoom(room.id))} className={onRoom ? 'group/room cursor-pointer' : undefined}>
              {room.rects.map(([x0, y0, x1, y1]) => (
                <rect key={`${x0} ${y0}`} x={x0} y={y0} width={x1 - x0} height={y1 - y0} className={`transition-colors duration-200 ${plan.outdoor.includes(room) ? 'fill-[#eef0e6]' : 'fill-white'} group-hover/room:fill-[#f6e7da]`} />
              ))}
            </g>
          ))}
          <g pointerEvents="none">
            <g opacity="0.5">
              {plan.furniture.map((item) => <Piece key={item.slice(0, 5).join()} item={item} />)}
            </g>
            {plan.walls.map(([x0, y0, x1, y1]) => <rect key={`${x0} ${y0} ${x1}`} x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={INK} stroke={INK} />)}
            {(plan.slants ?? []).map((p) => <polygon key={p.join()} points={p.join(' ')} fill={INK} />)}
            {plan.openings.map((o) => {
              const [, x0, y0, x1, y1] = o
              if (!isWindow(o)) return o[0] === 'd' ? <Door key={o.join()} opening={o} /> : null
              const across = x1 - x0 > y1 - y0
              return (
                <g key={o.join()}>
                  <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="#ffffff" stroke={GLASS} strokeWidth="2.5" />
                  <path d={across ? `M${x0} ${(y0 + y1) / 2}H${x1}` : `M${(x0 + x1) / 2} ${y0}V${y1}`} stroke={GLASS} strokeWidth="2.5" />
                </g>
              )
            })}
            {plan.rails.map((r) => <path key={r.join()} d={`M${r[0]} ${r[1]}L${r[2]} ${r[3]}`} stroke={INK} strokeWidth="4" />)}
          </g>
        </g>

        <g pointerEvents="none">
          {rooms.map((room, i) => {
            const [x0, y0, x1, y1] = room.rects.reduce((a, b) => (sizeOf(a) >= sizeOf(b) ? a : b))
            const { width: rw, length } = roomSize(room)
            return <RoomLabel key={room.id} number={i + 1} name={nameOf(room.id)} size={`${metres(rw)} × ${metres(length)}`} area={areaOf(room.area)} box={[X(x0), Y(y0), X(x1), Y(y1)]} avoid={avoid} />
          })}
          {widths.map(({ key, at, across, text, glass }) => (
            <text key={key} transform={`translate(${at})${across ? '' : ' rotate(-90)'}`} textAnchor="middle" fontSize="9.5" fontWeight="600" fill={glass ? GLASS : MEASURE} {...halo}>
              {text}
            </text>
          ))}
          {chains.map(([side, across, at]) => (
            <g key={side}>
              {sideChain(plan, side).map(({ from, to }) => (
                <Measure key={from} across={across} at={at} beyond={side === 'bottom' || side === 'right'} from={across ? X(from) : Y(from)} to={across ? X(to) : Y(to)} label={metres(to - from)} />
              ))}
            </g>
          ))}
          <Measure across at={Y(0) - 38} from={X(outer[0])} to={X(outer[2])} label={metres(outer[2] - outer[0])} />
          <Measure at={X(0) - 38} from={Y(outer[1])} to={Y(outer[3])} label={metres(outer[3] - outer[1])} />
          <g transform={`translate(${PAD.left} ${height - 24})`} fontSize="9.5" fill={INK}>
            <path d={`M0 -3V0H${200 * s}V-3M${100 * s} -3V0`} stroke={INK} fill="none" />
            <text x={200 * s + 5} y="2">2 m</text>
            <title>{t('plan.scale')}</title>
          </g>
        </g>
      </svg>
    </div>
  )
}
