// Small isometric engine: turns room rectangles into flat SVG polygons.
const COS = Math.cos(Math.PI / 6)
const SIN = 0.5
const SCALE = 24
const PADDING = 14

const WALL_HEIGHT = 1.15
const WALL_THICKNESS = 0.16
const RAIL_HEIGHT = 0.45

const FLOORS = { wood: '#cfa478', tile: '#e4e1da', carpet: '#d9c4ac', terrace: '#b7b9b4' }
const WALL = { top: '#ffffff', left: '#e6e4df', right: '#d3d1cb' }
const RAIL = { top: '#5b6b80', left: '#8796a8', right: '#75859a' }
const COLORS = {
  fabric: { top: '#efe9e0', left: '#d9d0c3', right: '#c8beb0' },
  wood: { top: '#a97850', left: '#8f6340', right: '#7a5435' },
  white: { top: '#fbfaf7', left: '#e3e0d9', right: '#d2cec5' },
  accent: { top: '#c87a4a', left: '#ad663b', right: '#95562f' },
  dark: { top: '#3b4a60', left: '#2a3850', right: '#1b2a41' },
  green: { top: '#7fa277', left: '#66875f', right: '#55734f' },
}

const project = (x, y, z = 0) => [(x - y) * COS * SCALE, ((x + y) * SIN - z) * SCALE]

const box = (x, y, w, d, h, color, z = 0) => ({ x, y, w, d, h, z, color })

/** Furniture for a room, positioned from its corner (x, y) with size w × d. */
const FURNITURE = {
  living: ({ x, y, w, d }) => [
    box(x + 0.5, y + 0.6, 0.9, Math.min(d - 1.4, 3), 0.5, 'fabric'),
    box(x + 1.4, y + 0.6, 1.5, 0.9, 0.5, 'fabric'),
    box(x + 2, y + 2.1, 1.2, 0.8, 0.3, 'wood'),
    box(x + w - 1.9, y + d - 1.7, 1.1, 0.9, 0.5, 'wood'),
    box(x + w - 0.8, y + 0.4, 0.4, 0.4, 0.9, 'green'),
  ],
  kitchen: ({ x, y, w, d }) => [
    box(x + 0.3, y + 0.3, w - 0.6, 0.6, 0.65, 'white'),
    box(x + w - 0.9, y + 0.9, 0.6, 1.2, 0.65, 'wood'),
    box(x + 0.9, y + d - 1.9, w - 2.1, 0.8, 0.6, 'white'),
  ],
  bedroom: ({ x, y, w, d }) => [
    box(x + w / 2 - 0.9, y + 0.35, 1.8, 0.2, 0.8, 'wood'),
    box(x + w / 2 - 0.85, y + 0.55, 1.7, 2, 0.4, 'fabric'),
    box(x + w / 2 - 0.85, y + 1.5, 1.7, 0.7, 0.44, 'accent'),
    box(x + 0.3, y + d - 1.6, 0.5, 1.2, 0.9, 'wood'),
  ],
  bath: ({ x, y, w }) => [
    box(x + 0.35, y + 0.35, 1.7, 0.75, 0.4, 'white'),
    box(x + w - 0.9, y + 0.4, 0.55, 0.9, 0.5, 'wood'),
  ],
  terrace: ({ x, y, w, d }) =>
    w > d
      ? [box(x + 1, y + 0.6, 1.8, 0.8, 0.35, 'fabric'), box(x + w - 1.4, y + 0.6, 0.5, 0.5, 0.7, 'green')]
      : [box(x + 0.4, y + 1.2, 0.8, 1.5, 0.35, 'fabric'), box(x + 0.5, y + d - 1.1, 0.5, 0.5, 0.7, 'green')],
  desks: ({ x, y, w, d }) => {
    const items = []
    for (let row = y + 0.9; row < y + d - 1.4; row += 2)
      for (let column = x + 0.8; column < x + w - 1.8; column += 2.4)
        items.push(box(column, row, 1.7, 0.8, 0.45, 'wood'), box(column + 0.6, row + 0.15, 0.5, 0.1, 0.35, 'dark', 0.45))
    return items
  },
  meeting: ({ x, y, w, d }) => [
    box(x + 1.2, y + d / 2 - 0.6, w - 2.4, 1.2, 0.45, 'wood'),
    box(x + 1.4, y + 0.3, w - 2.8, 0.1, 0.9, 'dark'),
  ],
}

/** Walls are cut into short pieces so that depth sorting stays correct. */
function wall(x, y, length, axis, height, color) {
  const pieces = Math.max(1, Math.round(length))
  const step = length / pieces
  return Array.from({ length: pieces }, (_, i) =>
    axis === 'x'
      ? box(x + i * step, y, step, WALL_THICKNESS, height, color)
      : box(x, y + i * step, WALL_THICKNESS, step, height, color),
  )
}

const path = (points) => `${points.map(([px, py], i) => `${i ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`).join('')}Z`

function faces({ x, y, w, d, h, z, color }) {
  const palette = color === 'wall' ? WALL : color === 'rail' ? RAIL : COLORS[color]
  const top = z + h
  const point = (px, py, pz) => project(px, py, pz)
  return [
    { fill: palette.left, d: path([point(x, y + d, z), point(x + w, y + d, z), point(x + w, y + d, top), point(x, y + d, top)]) },
    { fill: palette.right, d: path([point(x + w, y, z), point(x + w, y + d, z), point(x + w, y + d, top), point(x + w, y, top)]) },
    { fill: palette.top, d: path([point(x, y, top), point(x + w, y, top), point(x + w, y + d, top), point(x, y + d, top)]) },
  ]
}

export function buildPlan({ width, depth, layout }) {
  const boxes = []
  for (const room of layout) {
    boxes.push(...(FURNITURE[room.furniture]?.(room) ?? []))
    if (room.floor === 'terrace') {
      boxes.push(...wall(room.x + room.w - WALL_THICKNESS, room.y, room.d, 'y', RAIL_HEIGHT, 'rail'))
      boxes.push(...wall(room.x, room.y + room.d - WALL_THICKNESS, room.w, 'x', RAIL_HEIGHT, 'rail'))
    } else {
      boxes.push(...wall(room.x, room.y, room.w, 'x', WALL_HEIGHT, 'wall'))
      boxes.push(...wall(room.x, room.y, room.d, 'y', WALL_HEIGHT, 'wall'))
    }
  }
  // Front walls are cut low so the rooms stay visible.
  boxes.push(...wall(width - WALL_THICKNESS, 0, depth, 'y', RAIL_HEIGHT, 'wall'))
  boxes.push(...wall(0, depth - WALL_THICKNESS, width, 'x', RAIL_HEIGHT, 'wall'))
  boxes.sort((a, b) => a.x + a.y + (a.w + a.d) / 2 + a.z - (b.x + b.y + (b.w + b.d) / 2 + b.z))

  const maxX = Math.max(...layout.map((r) => r.x + r.w))
  const maxY = Math.max(...layout.map((r) => r.y + r.d))
  const left = project(0, maxY)[0] - PADDING
  const right = project(maxX, 0)[0] + PADDING
  const top = project(0, 0, WALL_HEIGHT)[1] - PADDING
  const bottom = project(maxX, maxY)[1] + PADDING

  return {
    viewBox: `${left} ${top} ${right - left} ${bottom - top}`,
    ratio: (right - left) / (bottom - top),
    shapes: [
      ...layout.map(({ x, y, w, d, floor }) => ({
        fill: FLOORS[floor],
        d: path([project(x, y), project(x + w, y), project(x + w, y + d), project(x, y + d)]),
      })),
      ...boxes.flatMap(faces),
    ],
    hotspots: layout
      .filter((r) => r.room)
      .map((r) => {
        const [px, py] = project(r.x + r.w / 2, r.y + r.d / 2, 0.5)
        return { room: r.room, left: ((px - left) / (right - left)) * 100, top: ((py - top) / (bottom - top)) * 100 }
      }),
  }
}
