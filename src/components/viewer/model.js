import { BufferAttribute, BufferGeometry, Group, Mesh, MeshStandardMaterial } from 'three'
import { FURNITURE, plant } from './furniture'
import { Kit } from './kit'
import { standpoint } from './standpoints'
import { bedStyle, BLACK, CHARCOAL, floorOf, isBedroom, isOutside, isWet, styleOf } from './style'

export const HEIGHT = 2.8
const HEAD = 2.45 // top of windows and passages
const DOOR = 2.15
const CAP = '#23272e'
const TURN = { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 }
const FLAT = new Set(['table', 'planter', 'jacuzzi', 'mat'])
// How much a piece adds to a view, when choosing where to stand.
const WEIGHT = { sofa: 6, bed2: 9, bed1: 4, table: 3, kitchen: 4, island: 5, tub: 5, vanity: 4, bar: 5, treadmill: 0.6, desk: 1, flowers: 1.5, pool: 6, wardrobe: -1 }

const metres = (rect) => rect.map((v) => v / 100)
const overlap = (a0, a1, b0, b1) => [Math.max(a0, b0), Math.min(a1, b1)]
const contains = (r, x, z) => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3]

/** Stretches of wall around a room: [x0, z0, x1, z1, nx, nz], the normal pointing into the room. */
function wallRuns(rects, walls) {
  const runs = []
  for (const r of rects) for (const w of walls) {
    const across = overlap(r[0], r[2], w[0], w[2])
    const down = overlap(r[1], r[3], w[1], w[3])
    if (across[1] - across[0] > 0.08) {
      if (Math.abs(w[3] - r[1]) < 0.05) runs.push([across[0], r[1], across[1], r[1], 0, 1])
      if (Math.abs(w[1] - r[3]) < 0.05) runs.push([across[0], r[3], across[1], r[3], 0, -1])
    }
    if (down[1] - down[0] > 0.08) {
      if (Math.abs(w[2] - r[0]) < 0.05) runs.push([r[0], down[0], r[0], down[1], 1, 0])
      if (Math.abs(w[0] - r[2]) < 0.05) runs.push([r[2], down[0], r[2], down[1], -1, 0])
    }
  }
  return runs
}

/** A thin panel in front of a stretch of wall. */
function panel(k, material, [x0, z0, x1, z1, nx, nz], y0, y1, thick, hex, off = 0) {
  const from = off
  const to = off + thick
  if (nz) k.box(material, x0, y0, z0 + Math.min(from * nz, to * nz), x1, y1, z0 + Math.max(from * nz, to * nz), hex)
  else k.box(material, x0 + Math.min(from * nx, to * nx), y0, z0, x0 + Math.max(from * nx, to * nx), y1, z1, hex)
}

function windowIn(k, [x0, z0, x1, z1], sill, head) {
  const along = x1 - x0 > z1 - z0
  const length = along ? x1 - x0 : z1 - z0
  // Drawn along x, then turned for walls that run down the plan.
  k.place((x0 + x1) / 2, (z0 + z1) / 2, along ? 0 : Math.PI / 2)
  const h = length / 2
  k.box('metal', -h, sill, -0.035, h, sill + 0.05, 0.035, BLACK)
  k.box('metal', -h, head - 0.05, -0.035, h, head, 0.035, BLACK)
  const panes = Math.max(1, Math.round(length / 1.25))
  for (let i = 0; i <= panes; i++) {
    const x = -h + (length * i) / panes
    const half = i === 0 || i === panes ? 0.05 : 0.03
    k.box('metal', Math.max(-h, x - half), sill, -0.035, Math.min(h, x + half), head, 0.035, BLACK)
  }
  k.box('glass', -h, sill + 0.05, -0.008, h, head - 0.05, 0.008, '#cfe0e2')
  k.place(0, 0)
}

function leafOf([x0, z0, x1, z1], hinge, side) {
  const along = x1 - x0 > z1 - z0
  const length = along ? x1 - x0 : z1 - z0
  const at = hinge === 'a' ? (along ? x0 : z0) + 0.03 : (along ? x1 : z1) - 0.03
  const out = side === '+' ? (along ? z1 : x1) : (along ? z0 : x0) - length
  const r = along ? [at - 0.02, out, at + 0.02, out + length] : [out, at - 0.02, out + length, at + 0.02]
  return { r, along, at, out, length }
}

function doorLeaf(k, rect, hinge, side) {
  const { r, along, at, out, length } = leafOf(rect, hinge, side)
  k.box('walnut', r[0], 0.01, r[1], r[2], DOOR - 0.03, r[3], '#ffffff')
  k.cap(r[0], r[1], r[2], r[3], 0, DOOR - 0.03, '#4a3324')
  const tip = side === '+' ? out + length - 0.09 : out + 0.09
  if (along) k.box('metal', at - 0.055, 1.02, tip - 0.05, at + 0.055, 1.04, tip + 0.05, BLACK)
  else k.box('metal', tip - 0.05, 1.02, at - 0.055, tip + 0.05, 1.04, at + 0.055, BLACK)
}

function curtains(k, [x0, z0, x1, z1], inward, hex) {
  const along = x1 - x0 > z1 - z0
  const [a, b] = along ? [x0, x1] : [z0, z1]
  for (const [end, way] of [[a, 1], [b, -1]]) for (let i = 0; i < 5; i++) {
    const p = end - way * 0.12 + way * i * 0.068
    const q = inward + (i % 2 ? 0.018 : -0.018)
    k.disc('fabric', along ? p : q, 0.015, along ? q : p, 0.042, HEAD + 0.2, hex, 0.042, 8)
  }
}

/**
 * One space as meshes. `low` is what the cut-away view shows; `high` (ceilings,
 * lamps, wall cupboards) is only wanted when standing inside.
 */
export function buildModel(plan, space, materials) {
  const k = new Kit()
  const h = new Kit()
  const style = styleOf(space)
  const walls = plan.walls.map(metres)
  const rooms = [...plan.rooms, ...plan.outdoor].map((room) => ({ ...room, rects: room.rects.map(metres), outside: isOutside(room.id) }))
  const openings = plan.openings.map(([kind, a, b, c, d, hinge, side]) => ({ kind, rect: metres([a, b, c, d]), hinge, side }))
  const furniture = plan.furniture.map(([type, a, b, c, d, face, options = {}]) => {
    const rect = metres([a, b, c, d])
    const x = (rect[0] + rect[2]) / 2
    const z = (rect[1] + rect[3]) / 2
    const room = rooms.find((r) => r.rects.some((q) => contains(q, x, z))) ?? rooms[0]
    return { type, rect, x, z, face, options, room }
  })
  const [width, depth] = plan.size.map((v) => v / 100)
  const solid = (x, z) => walls.some((r) => contains(r, x, z))
  const roomAt = (x, z) => rooms.find((r) => r.rects.some((q) => contains(q, x, z)))

  // The slab under everything, then the floors.
  const under = (r) => k.box('paint', r[0], -0.24, r[1], r[2], -0.006, r[3], '#b9b4ab')
  walls.forEach(under)
  for (const { rect } of openings) {
    under(rect)
    k.box('oakFloor', rect[0], -0.006, rect[1], rect[2], 0, rect[3], '#8a7765', 'xXzZy')
  }
  for (const room of rooms) {
    const [material, tint] = floorOf(room.id, space, style)
    for (const r of room.rects) {
      under(r)
      k.box(material, r[0], -0.006, r[1], r[2], 0, r[3], tint, 'xXzZy')
      if (!room.outside) h.box('paint', r[0], HEIGHT - 0.03, r[1], r[2], HEIGHT, r[3], '#f4f1ea', 'xXzZY')
    }
  }

  // Walls and what is in them.
  const wall = (r, y0, y1) => k.box('wall', r[0], y0, r[1], r[2], y1, r[3], '#f1ede5')
  for (const r of walls) {
    wall(r, 0, HEIGHT)
    k.cap(r[0], r[1], r[2], r[3], 0, HEIGHT, CAP)
  }
  for (const s of plan.slants ?? []) {
    const p = s.map(metres)
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length]
      const n = [a[1] - b[1], b[0] - a[0]].map((v) => v / Math.hypot(a[1] - b[1], b[0] - a[0]))
      const long = Math.hypot(b[0] - a[0], b[1] - a[1])
      k.quad('wall', [[b[0], 0, b[1]], [a[0], 0, a[1]], [a[0], HEIGHT, a[1]], [b[0], HEIGHT, b[1]]], [-n[0], 0, -n[1]], [[long, 0], [0, 0], [0, HEIGHT], [long, HEIGHT]], '#f1ede5')
    })
    k.caps.push({ corners: [p[3], p[2], p[1], p[0]], y0: 0, y1: HEIGHT, colour: [0.017, 0.021, 0.028] })
  }
  for (const { kind, rect, hinge, side } of openings) {
    const head = { d: DOOR, l: DOOR, D: 2.4, e: 2.4 }[kind] ?? (kind === 's' ? 2.6 : HEAD)
    wall(rect, head, HEIGHT)
    if (kind === 'w' || kind === 'f' || kind === 's') {
      const sill = { w: 0.85, f: 0.02, s: 0.12 }[kind]
      wall(rect, 0, sill)
      windowIn(k, rect, sill, head)
    } else if (kind === 'd') doorLeaf(k, rect, hinge, side)
    else if (kind === 'l') k.box('walnut', rect[0] - 0.3, 0.01, rect[3] + 0.01, rect[0] + 0.45, DOOR, rect[3] + 0.045, '#ffffff')
    else if (kind === 'e' || kind === 'D') windowIn(k, rect, 0.02, head)
  }
  for (const line of plan.rails) {
    const [x0, z0, x1, z1] = metres(line)
    const along = Math.abs(x1 - x0) > Math.abs(z1 - z0)
    const [a, b] = along ? [0, 0.012] : [0.012, 0]
    k.box('glass', x0 - a, 0.04, z0 - b, x1 + a, 1.02, z1 + b, '#d5e6e8')
    k.box('metal', x0 - a * 2, 1.02, z0 - b * 2, x1 + a * 2, 1.055, z1 + b * 2, BLACK)
    k.box('metal', x0 - a * 2, 0, z0 - b * 2, x1 + a * 2, 0.05, z1 + b * 2, CHARCOAL)
  }

  // Finishes on the walls.
  const work = space.category === 'office' || space.category === 'gym' || space.category === 'retail'
  for (const room of rooms) {
    if (room.outside) continue
    const runs = wallRuns(room.rects, walls)
    if (isWet(room.id)) for (const run of runs) panel(k, space.category === 'penthouse' ? 'marble' : 'greyTile', run, 0, HEIGHT - 0.03, 0.012, '#f3f1ee')
    else {
      for (const run of runs) panel(k, 'paint', run, 0, 0.08, 0.012, work ? CHARCOAL : '#fbf9f5')
      for (const run of runs) panel(h, 'glow', run, HEIGHT - 0.07, HEIGHT - 0.05, 0.02, room.id === 'cardio' || room.id === 'strength' ? '#ffca8a' : '#fff1da', 0.02)
    }
    if (/^(openSpace|meeting|reception|cardio|yoga|cafeHall|diningHall|coworkHall|lounge)/.test(room.id)) {
      const longest = runs.toSorted((a, b) => Math.hypot(b[2] - b[0], b[3] - b[1]) - Math.hypot(a[2] - a[0], a[3] - a[1]))[0]
      if (longest) {
        const [x0, z0, x1, z1, nx, nz] = longest
        panel(k, 'paint', longest, 0.08, HEIGHT - 0.1, 0.01, BLACK, 0.012)
        const length = Math.hypot(x1 - x0, z1 - z0)
        for (let a = 0; a < length - 0.05; a += 0.1) {
          const slat = nz ? [x0 + a, z0, x0 + a + 0.055, z1, nx, nz] : [x0, z0 + a, x1, z0 + a + 0.055, nx, nz]
          panel(k, 'walnut', slat, 0.08, HEIGHT - 0.1, 0.025, '#d8c8ba', 0.02)
        }
      }
    }
    // Small ceiling lamps.
    for (const r of room.rects) {
      const nx = Math.max(1, Math.round((r[2] - r[0]) / 1.9))
      const nz = Math.max(1, Math.round((r[3] - r[1]) / 1.9))
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        h.disc('glow', r[0] + ((i + 0.5) * (r[2] - r[0])) / nx, HEIGHT - 0.036, r[1] + ((j + 0.5) * (r[3] - r[1])) / nz, 0.045, 0.004, '#ffffff', 0.045, 14)
      }
    }
  }

  // Curtains at the windows of living rooms and bedrooms.
  if (space.category === 'residence' || space.category === 'penthouse') {
    for (const { kind, rect } of openings) {
      if (kind !== 'w' && kind !== 'f') continue
      const along = rect[2] - rect[0] > rect[3] - rect[1]
      const middle = along ? (rect[0] + rect[2]) / 2 : (rect[1] + rect[3]) / 2
      for (const way of [-1, 1]) {
        const edge = way < 0 ? (along ? rect[1] : rect[0]) : along ? rect[3] : rect[2]
        const inside = edge + way * 0.09
        const room = along ? roomAt(middle, inside) : roomAt(inside, middle)
        if (room && !room.outside && (isBedroom(room.id) || /^(living|salon|study)/.test(room.id))) curtains(k, rect, inside, isBedroom(room.id) ? '#b9b4aa' : '#9a9b9c')
      }
    }
  }

  // Furniture.
  const beds = (room) => furniture.filter((f) => f.type === 'bed1' && f.room === room).length
  furniture.forEach((item, index) => {
    const { type, rect, x, z, face, options, room } = item
    const angle = (FLAT.has(type) ? 0 : TURN[face]) - ((options.rot ?? 0) * Math.PI) / 180
    const sideways = !FLAT.has(type) && (face === 'e' || face === 'w')
    const w = sideways ? rect[3] - rect[1] : rect[2] - rect[0]
    const d = sideways ? rect[2] - rect[0] : rect[3] - rect[1]
    // Positions along the back, from the drawing to the piece's own middle.
    const along = (v) => ({ s: v / 100 - x, n: x - v / 100, e: z - v / 100, w: v / 100 - z })[face]
    const o = { ...options, index }
    for (const key of ['hob', 'sink', 'oven']) if (key in o) o[key] = along(o[key])
    for (const key of ['fridge', 'tall']) if (key in o) o[key] = o[key].map(along)
    const local = {
      ...style,
      category: space.category === 'penthouse' ? 'residence' : space.category,
      rugColour: style.rug,
      wall: solid(x - Math.sin(angle) * (d / 2 + 0.12), z - Math.cos(angle) * (d / 2 + 0.12)),
      bed: style.beds?.[room.id] ?? style.bed ?? bedStyle(room.id, beds(room)),
      // A rug stays inside its room, whatever size it is asked for.
      rug(rw, rd, shift, hex) {
        const [ww, wd] = sideways ? [rd, rw] : [rw, rd]
        const cx = x + Math.sin(angle) * shift
        const cz = z + Math.cos(angle) * shift
        const r = room.rects.find((q) => contains(q, x, z))
        if (!r) return
        const [x0, x1] = overlap(cx - ww / 2, cx + ww / 2, r[0] + 0.12, r[2] - 0.12)
        const [z0, z1] = overlap(cz - wd / 2, cz + wd / 2, r[1] + 0.12, r[3] - 0.12)
        const [ox, oz, turned] = [k.x, k.z, k.angle]
        k.place(0, 0)
        k.box('carpet', x0, 0, z0, x1, 0.012, z1, hex, 'y')
        k.box('carpet', x0 + 0.07, 0.012, z0 + 0.07, x1 - 0.07, 0.014, z1 - 0.07, '#f1ede6', 'xXzZy')
        k.box('carpet', x0 + 0.085, 0.014, z0 + 0.085, x1 - 0.085, 0.016, z1 - 0.085, hex, 'xXzZy')
        k.place(ox, oz, turned)
      },
    }
    k.place(x, z, angle)
    h.place(x, z, angle)
    FURNITURE[type](k, h, w, d, o, local)
  })
  k.place(0, 0)

  // Greenery in free corners (not where the plan names its own plants), and something to sit on outside.
  const free = (x, z, by) =>
    !furniture.some((f) => x > f.rect[0] - by && x < f.rect[2] + by && z > f.rect[1] - by && z < f.rect[3] + by) &&
    !openings.some(({ rect: r }) => x > r[0] - 0.75 && x < r[2] + 0.75 && z > r[1] - 0.75 && z < r[3] + 0.75)
  if (style.plants !== false) for (const room of rooms) {
    if (!/^(living|salon|reception|openSpace|lounge|salesHall|cafeHall|diningHall|coworkHall|cardio|master$|study|entry)/.test(room.id)) continue
    let placed = 0
    for (const r of room.rects) for (const [x, z] of [[r[2] - 0.32, r[3] - 0.32], [r[0] + 0.32, r[3] - 0.32], [r[2] - 0.32, r[1] + 0.32], [r[0] + 0.32, r[1] + 0.32]]) {
      if (placed < 2 && free(x, z, 0.24)) plant(k, x, z, 1.45, placed++ ? '#b9aa94' : CHARCOAL)
    }
  }
  for (const room of rooms) {
    if (!room.outside || furniture.some((f) => f.room === room && f.type !== 'bench')) continue
    const r = room.rects.toSorted((a, b) => (b[2] - b[0]) * (b[3] - b[1]) - (a[2] - a[0]) * (a[3] - a[1]))[0]
    const along = r[2] - r[0] > r[3] - r[1]
    const long = along ? r[2] - r[0] : r[3] - r[1]
    const deep = along ? r[3] - r[1] : r[2] - r[0]
    k.place((r[0] + r[2]) / 2, (r[1] + r[3]) / 2, along ? 0 : Math.PI / 2)
    h.place(0, 0)
    const local = { ...style, category: 'residence', rug: () => {}, rugColour: style.rug }
    for (const side of [-1, 1]) plant(k, side * (long / 2 - 0.27), -deep / 2 + 0.27, 1.05, side < 0 ? CHARCOAL : '#b9aa94', 0.85)
    if (long > 2.6) {
      const [ox, oz, turned] = [k.x, k.z, k.angle]
      const seat = deep > 1.9 ? 'sofa' : 'table'
      if (seat === 'sofa') {
        FURNITURE.sofa(k, h, 1.9, 0.8, { out: 1 }, local)
        k.place(ox, oz + 0.85, turned)
        FURNITURE.coffee(k, h, 0.7, 0.7, { round: 1 }, local)
      } else FURNITURE.table(k, h, 0.55, 0.55, { chairs: along ? [0, 0, 1, 1] : [0, 0, 1, 1], cafe: 1, out: 1 }, local)
    }
    k.place(0, 0)
  }

  const low = new Group()
  const high = new Group()
  const caps = [...k.caps, ...h.caps]
  k.build(materials, low)
  h.build(materials, high)

  // The dark tops of the walls, at whatever height the building is cut.
  const cover = new Mesh(new BufferGeometry(), new MeshStandardMaterial({ vertexColors: true, roughness: 1 }))
  cover.castShadow = true
  cover.frustumCulled = false
  low.add(cover)
  const cutAt = (y) => {
    const position = []
    const normal = []
    const colour = []
    for (const c of caps) {
      if (y <= c.y0 || y >= c.y1) continue
      for (const i of [0, 1, 2, 0, 2, 3]) {
        position.push(c.corners[i][0], y - 0.003, c.corners[i][1])
        normal.push(0, 1, 0)
        colour.push(...c.colour)
      }
    }
    cover.geometry.dispose()
    cover.geometry = new BufferGeometry()
    for (const [name, list] of Object.entries({ position, normal, color: colour })) cover.geometry.setAttribute(name, new BufferAttribute(new Float32Array(list), 3))
    cover.visible = position.length > 0
  }

  const places = rooms.map((room) => {
    const things = furniture.filter((f) => f.room === room).map((f) => ({ rect: f.rect, weight: WEIGHT[f.type] ?? 0.5 }))
    for (const { kind, rect, hinge, side } of openings) {
      if (kind === 'd') things.push({ rect: leafOf(rect, hinge, side).r, weight: -12 })
      else if (!room.outside && 'wfs'.includes(kind) && room.rects.some((r) => overlap(r[0] - 0.1, r[2] + 0.1, rect[0], rect[2]).reduce((a, b) => b - a) > 0 && overlap(r[1] - 0.1, r[3] + 0.1, rect[1], rect[3]).reduce((a, b) => b - a) > 0)) things.push({ rect, weight: 5 })
    }
    const big = room.rects.toSorted((a, b) => (b[2] - b[0]) * (b[3] - b[1]) - (a[2] - a[0]) * (a[3] - a[1]))[0]
    return {
      id: room.id,
      outside: room.outside,
      centre: [(big[0] + big[2]) / 2, (big[1] + big[3]) / 2],
      size: [big[2] - big[0], big[3] - big[1]],
      stand: standpoint(room.rects, things),
    }
  })

  return {
    low, high, width, depth, places, cutAt,
    dispose() {
      for (const group of [low, high]) group.traverse((o) => o.geometry?.dispose())
      cover.material.dispose()
    },
  }
}
