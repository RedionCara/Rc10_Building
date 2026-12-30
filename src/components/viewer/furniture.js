import { CylinderGeometry, Matrix4 } from 'three'
import { BLACK, BRONZE, CHARCOAL, CREAM, WHITE } from './style'

// Each piece is drawn around its own middle: x along its back, +z the side it
// faces, sizes in metres.
//   k  what the cut-away view shows         h  what hangs higher up, seen from inside only
//   o  options from the plan                s  colours of the room: { sofa, accents, rug, stone, bed }
const GREEN = '#4f6242'
const WALNUT = '#ffffff'

const oval = (k, material, x, y, z, rx, rz, height, hex, flare = 1) =>
  k.geometry(material, new CylinderGeometry(flare, 1, height, 36), new Matrix4().makeScale(rx, 1, rz).setPosition(x, y + height / 2, z), hex)

const spread = (count, width) => Array.from({ length: count }, (_, i) => -width / 2 + (width * (i + 0.5)) / count)

function legs(k, w, d, height, inset = 0.05, hex = BLACK) {
  for (const x of [-w / 2 + inset, w / 2 - inset]) for (const z of [-d / 2 + inset, d / 2 - inset]) k.box('metal', x - 0.02, 0, z - 0.02, x + 0.02, height, z + 0.02, hex)
}

function pendants(h, xs, z, bottom, hex = BLACK) {
  for (const x of xs) {
    h.rod('metal', [x, bottom + 0.2, z], [x, 2.75, z], 0.008, BLACK)
    h.disc('metal', x, bottom, z, 0.13, 0.2, hex, 0.04)
    h.disc('glow', x, bottom - 0.004, z, 0.1, 0.01, '#ffffff')
  }
}

function plant(k, x, z, height = 1.3, pot = CHARCOAL, reach = 1) {
  const potHeight = Math.min(0.42, height * 0.35)
  k.disc('paint', x, 0, z, 0.13 * reach, potHeight, pot, 0.17 * reach)
  k.rod('walnut', [x, potHeight, z], [x, height * 0.7, z], 0.015, WALNUT, 6)
  const leaves = [[0, 0.9, 0, 0.42], [0.16, 0.72, 0.06, 0.34], [-0.15, 0.76, -0.05, 0.34], [0.03, 0.62, -0.16, 0.32], [-0.04, 0.64, 0.17, 0.32]]
  leaves.forEach(([dx, y, dz, size], i) => k.ball('leaf', x + dx * reach, height * y, z + dz * reach, size * reach, size * height * 0.75, size * reach, i % 2 ? '#5d7350' : GREEN, 7))
}

function vase(k, x, y, z, hex, size = 1) {
  k.disc('gloss', x, y, z, 0.045 * size, 0.16 * size, hex, 0.03 * size, 16)
  for (const [dx, dz] of [[0.03, 0], [-0.03, 0.02], [0, -0.03]]) k.ball('leaf', x + dx * size, y + 0.27 * size, z + dz * size, 0.1 * size, 0.2 * size, 0.1 * size, GREEN, 6)
}

function books(k, x, y, z, s) {
  k.box('paint', x - 0.14, y, z - 0.1, x + 0.14, y + 0.03, z + 0.1, s.accents[0])
  k.box('paint', x - 0.12, y + 0.03, z - 0.085, x + 0.11, y + 0.055, z + 0.085, CREAM)
}

/** A chair whose back is on the -z side. */
function chair(k, x, z, angle, hex, kind = 'dining') {
  const [ox, oz, turned] = [k.x, k.z, k.angle]
  const cos = Math.cos(turned)
  const sin = Math.sin(turned)
  k.place(ox + x * cos + z * sin, oz - x * sin + z * cos, turned + angle)
  if (kind === 'stool') {
    k.disc('metal', 0, 0, 0, 0.17, 0.02, BLACK)
    k.rod('metal', [0, 0, 0], [0, 0.64, 0], 0.02, BLACK)
    k.soft('fabric', 0, 0.64, 0, 0.38, 0.09, 0.36, 0.04, hex)
    k.soft('fabric', 0, 0.71, -0.16, 0.36, 0.16, 0.05, 0.025, hex)
  } else if (kind === 'office') {
    for (let i = 0; i < 5; i++) k.rod('metal', [0, 0.06, 0], [Math.cos(i * 1.257) * 0.27, 0.04, Math.sin(i * 1.257) * 0.27], 0.018, BLACK, 6)
    k.rod('metal', [0, 0.06, 0], [0, 0.42, 0], 0.025, BLACK)
    k.soft('fabric', 0, 0.42, 0, 0.48, 0.09, 0.46, 0.04, hex)
    k.soft('fabric', 0, 0.55, -0.22, 0.44, 0.52, 0.06, 0.03, hex, -0.12)
  } else {
    legs(k, 0.44, 0.44, 0.43, 0.04, kind === 'outdoor' ? BRONZE : BLACK)
    k.soft('fabric', 0, 0.42, 0, 0.46, 0.08, 0.45, 0.035, hex)
    k.soft('fabric', 0, 0.5, -0.2, 0.46, 0.34, 0.06, 0.03, hex, -0.14)
  }
  k.place(ox, oz, turned)
}

function goodsOn(k, kind, x0, x1, y, z, depth, s, seed) {
  const colours = {
    bread: ['#c48a4e', '#a96d36', '#d8a96b', '#8f5a2c'],
    food: ['#7d8f4e', '#c8693a', '#d8b04a', '#8d3f35', CREAM],
    care: [WHITE, '#8fb0c4', '#cfd8dc', '#5f7f9c'],
    store: [BLACK, CREAM, '#c08457', '#8f9194'],
    books: ['#5c1318', '#23402f', '#1d2b4d', '#7a5a28', '#3a2016'],
    boxes: ['#c9b08c', '#b79c76', '#8f9194'],
  }[kind] ?? [CREAM, '#c08457', '#8f9194']
  let n = seed
  for (let x = x0; x < x1 - 0.07; ) {
    n = (n * 137 + 41) % 997
    const width = kind === 'books' ? 0.045 + (n % 5) * 0.006 : 0.1 + (n % 9) * 0.014
    const height = kind === 'books' ? 0.24 + (n % 5) * 0.018 : 0.12 + (n % 7) * 0.02
    if (n % 6) {
      const hex = colours[n % colours.length]
      const right = Math.min(x + width - (kind === 'books' ? 0 : 0.015), x1)
      if (kind === 'bread') k.ball('paint', (x + right) / 2, y + 0.05, z, width, 0.11, depth * 0.75, hex, 6)
      else k.box('paint', x, y, z - depth * 0.38, right, y + height, z + depth * 0.38, hex)
    }
    x += width + (kind === 'books' ? 0.004 : 0.015)
  }
}

function flowerRow(k, x0, x1, y, z, plants, seed) {
  const blooms = plants ? [GREEN, '#5d7350', '#74855a'] : ['#b98a92', '#d8c07a', '#a8443f', WHITE, '#8d7aa5', '#d58a5a']
  let n = seed
  for (let x = x0 + 0.13; x < x1 - 0.05; x += 0.26) {
    n = (n * 137 + 41) % 997
    k.disc('paint', x, y, z, 0.07, 0.17, n % 2 ? CHARCOAL : '#b9aa94', 0.09, 12)
    k.ball('leaf', x, y + 0.25, z, 0.22, 0.2, 0.22, GREEN, 6)
    k.ball('leaf', x, y + 0.33, z, 0.2, 0.17, 0.2, blooms[n % blooms.length], 6)
  }
}

function shelving(k, w, d, height, s, kind, both = false) {
  k.box('walnut', -w / 2, 0, -d / 2, -w / 2 + 0.03, height, d / 2, WALNUT)
  k.box('walnut', w / 2 - 0.03, 0, -d / 2, w / 2, height, d / 2, WALNUT)
  if (both) k.box('paint', -w / 2, 0, -0.01, w / 2, height, 0.01, CHARCOAL)
  else k.box('paint', -w / 2, 0, -d / 2, w / 2, height, -d / 2 + 0.02, CHARCOAL)
  const levels = Math.max(2, Math.round(height / 0.42))
  for (let i = 0; i <= levels; i++) {
    const y = 0.08 + (i * (height - 0.1)) / levels
    k.box('walnut', -w / 2, y - 0.02, -d / 2, w / 2, y, d / 2, WALNUT)
    if (i === levels) break
    if (kind === 'flowers') flowerRow(k, -w / 2, w / 2, y, 0, false, i * 53 + 7)
    else if (both) for (const z of [-d / 4, d / 4]) goodsOn(k, kind, -w / 2 + 0.05, w / 2 - 0.05, y, z, d / 2, s, i * 71 + (z > 0 ? 9 : 5))
    else goodsOn(k, kind, -w / 2 + 0.05, w / 2 - 0.05, y, 0.01, d * 0.8, s, i * 71 + 5)
  }
  k.cap(-w / 2, -d / 2, w / 2, d / 2, 0, height, '#4a3324')
}

function counter(k, w, d, s, height = 1.05) {
  k.box('walnut', -w / 2, 0.08, -d / 2 + 0.03, w / 2, height - 0.05, d / 2 - 0.03, WALNUT)
  k.box('paint', -w / 2 + 0.04, 0, -d / 2 + 0.07, w / 2 - 0.04, 0.08, d / 2 - 0.07, BLACK)
  for (let x = -w / 2 + 0.04; x < w / 2 - 0.02; x += 0.09) k.box('walnut', x, 0.08, d / 2 - 0.03, x + 0.045, height - 0.09, d / 2 - 0.008, '#c9b9ab')
  k.box('glow', -w / 2, height - 0.075, d / 2 - 0.03, w / 2, height - 0.055, d / 2 - 0.004, '#ffffff')
  k.box(s.stone, -w / 2 - 0.02, height - 0.05, -d / 2, w / 2 + 0.02, height, d / 2 + 0.02, '#ffffff')
}

const screen = (k, x, y, z, w = 0.5) => {
  k.box('metal', x - 0.03, y, z - 0.03, x + 0.03, y + 0.14, z, BLACK)
  k.box('gloss', x - w / 2, y + 0.12, z - 0.005, x + w / 2, y + 0.42, z + 0.02, '#15171b')
}

export const FURNITURE = {
  wardrobe(k, h, w, d) {
    const height = 2.4
    k.box('walnut', -w / 2, 0, -d / 2, w / 2, height, d / 2 - 0.02, WALNUT)
    const doors = Math.max(1, Math.round(w / 0.58))
    spread(doors, w).forEach((x, i) => {
      const half = w / doors / 2 - 0.006
      const wood = doors > 2 && i % 3 === 1
      k.box(wood ? 'walnut' : 'paint', x - half, 0.04, d / 2 - 0.02, x + half, height - 0.02, d / 2, wood ? WALNUT : '#8c8d8f')
      const at = x + (i % 2 ? -1 : 1) * (half - 0.045)
      k.box('metal', at - 0.008, 0.9, d / 2, at + 0.008, 1.45, d / 2 + 0.022, BLACK)
    })
    k.cap(-w / 2, -d / 2, w / 2, d / 2, 0, height, '#6d6e70')
  },

  bed2(k, h, w, d, o, s) {
    const { head, cover, accents, rug } = s.bed
    s.rug(w + 0.9, d - 0.5, 0.45, rug)
    const wide = w + 0.12
    k.box('walnut', -w / 2, 0.06, -d / 2 + 0.1, w / 2, 0.3, d / 2 - 0.02, WALNUT)
    for (const x of spread(Math.round(wide / 0.24), wide)) k.soft('fabric', x, 0.05, -d / 2 + 0.05, wide / Math.round(wide / 0.24) - 0.004, 1.1, 0.1, 0.045, head)
    k.soft('fabric', 0, 0.3, 0.05, w - 0.04, 0.24, d - 0.14, 0.07, WHITE)
    k.soft('fabric', 0, 0.36, 0.33, w + 0.05, 0.23, d - 0.76, 0.08, cover)
    k.soft('fabric', 0, 0.355, d / 2 - 0.42, w + 0.07, 0.245, 0.48, 0.07, accents[0])
    const half = w / 4
    for (const x of [-half, half]) {
      k.soft('fabric', x, 0.52, -d / 2 + 0.28, half * 1.8, 0.4, 0.14, 0.07, WHITE, -0.42)
      k.soft('fabric', x, 0.52, -d / 2 + 0.43, half * 1.45, 0.34, 0.12, 0.06, accents[1], -0.5)
    }
    k.soft('fabric', 0, 0.55, -d / 2 + 0.57, 0.42, 0.24, 0.11, 0.05, accents[0], -0.55)
    if (!s.wall) return
    h.box('paint', -0.45, 1.5, -d / 2 + 0.005, 0.45, 2.1, -d / 2 + 0.03, BLACK)
    h.box('paint', -0.42, 1.53, -d / 2 + 0.03, 0.42, 2.07, -d / 2 + 0.035, accents[2])
    h.box('paint', -0.25, 1.62, -d / 2 + 0.035, 0.05, 1.98, -d / 2 + 0.038, accents[0])
    h.box('paint', 0.05, 1.62, -d / 2 + 0.035, 0.26, 1.8, -d / 2 + 0.038, accents[1])
  },

  bed1(k, h, w, d, o, s) {
    const { head, cover, accents } = s.bed
    k.box('walnut', -w / 2, 0.06, -d / 2 + 0.08, w / 2, 0.28, d / 2, WALNUT)
    for (const x of spread(4, w)) k.soft('fabric', x, 0.05, -d / 2 + 0.05, w / 4 - 0.004, 0.95, 0.09, 0.04, head)
    k.soft('fabric', 0, 0.28, 0.04, w - 0.03, 0.22, d - 0.1, 0.07, WHITE)
    k.soft('fabric', 0, 0.33, 0.3, w + 0.03, 0.21, d - 0.65, 0.07, cover)
    k.soft('fabric', 0, 0.325, d / 2 - 0.36, w + 0.05, 0.225, 0.5, 0.06, accents[0])
    k.soft('fabric', 0, 0.48, -d / 2 + 0.26, w * 0.78, 0.36, 0.13, 0.06, WHITE, -0.42)
    k.soft('fabric', 0, 0.48, -d / 2 + 0.4, w * 0.5, 0.28, 0.11, 0.05, accents[1], -0.5)
  },

  night(k, h, w, d, o) {
    const size = Math.min(w, d, 0.48)
    if (o.round) {
      k.disc('walnut', 0, 0.06, 0, size / 2, 0.4, WALNUT)
      k.disc('marble', 0, 0.46, 0, size / 2 + 0.01, 0.02, '#ffffff')
    } else {
      k.box('walnut', -w / 2, 0.08, -d / 2, w / 2, 0.46, d / 2, WALNUT)
      k.box('paint', -w / 2 + 0.01, 0.1, d / 2, w / 2 - 0.01, 0.27, d / 2 + 0.012, CHARCOAL)
      k.box('paint', -w / 2 + 0.01, 0.285, d / 2, w / 2 - 0.01, 0.445, d / 2 + 0.012, CHARCOAL)
    }
    k.disc('metal', 0, 0.48, 0, 0.06, 0.015, BRONZE)
    k.rod('metal', [0, 0.48, 0], [0, 0.72, 0], 0.01, BRONZE)
    k.disc('glow', 0, 0.68, 0, 0.1, 0.15, '#ffeed2', 0.075)
  },

  vanity(k, h, w, d, o, s) {
    k.box('walnut', -w / 2, 0.32, -d / 2, w / 2, 0.8, d / 2, WALNUT)
    k.box('paint', -w / 2, 0.55, d / 2 - 0.002, w / 2, 0.562, d / 2 + 0.004, BLACK)
    k.box(s.stone, -w / 2 - 0.005, 0.8, -d / 2, w / 2 + 0.005, 0.85, d / 2 + 0.015, '#ffffff')
    for (const x of o.double ? [-w / 4, w / 4] : [0]) {
      oval(k, 'gloss', x, 0.85, 0.02, Math.min(0.23, w / 2.4), Math.min(0.17, d / 2.6), 0.1, WHITE, 1.12)
      oval(k, 'gloss', x, 0.952, 0.02, Math.min(0.2, w / 2.8), Math.min(0.14, d / 3.2), 0.002, '#cfcdc9')
      k.rod('metal', [x, 0.85, -d / 2 + 0.05], [x, 1.08, -d / 2 + 0.05], 0.012, BLACK)
      k.rod('metal', [x, 1.08, -d / 2 + 0.05], [x, 1.06, -d / 2 + 0.19], 0.012, BLACK)
      const wide = Math.min(o.double ? w / 2 - 0.1 : w - 0.04, 0.8) / 2
      h.box('glow', x - wide - 0.02, 1.18, -d / 2 + 0.012, x + wide + 0.02, 2.02, -d / 2 + 0.02, '#ffffff')
      h.box('metal', x - wide, 1.2, -d / 2 + 0.01, x + wide, 2, -d / 2 + 0.035, BLACK)
      h.box('mirror', x - wide + 0.015, 1.215, -d / 2 + 0.035, x + wide - 0.015, 1.985, -d / 2 + 0.038, '#dfe5e8')
    }
  },

  wc(k, h, w, d) {
    k.soft('gloss', 0, 0.12, 0.04, Math.min(w, 0.37), 0.3, Math.min(d, 0.56) - 0.06, 0.13, WHITE)
    k.soft('gloss', 0, 0.4, 0.04, Math.min(w, 0.36), 0.04, Math.min(d, 0.55) - 0.07, 0.02, '#ffffff')
    k.box('metal', -0.12, 1, -d / 2, 0.12, 1.15, -d / 2 + 0.015, BLACK)
  },
  bidet(k, h, w, d) {
    k.soft('gloss', 0, 0.12, 0.04, Math.min(w, 0.36), 0.29, Math.min(d, 0.54) - 0.06, 0.13, WHITE)
    oval(k, 'gloss', 0, 0.41, 0.06, 0.12, 0.15, 0.003, '#c9c7c3')
    k.rod('metal', [0, 0.4, -d / 2 + 0.12], [0, 0.52, -d / 2 + 0.16], 0.012, BLACK)
  },

  shower(k, h, w, d) {
    k.box('slate', -w / 2, 0, -d / 2, w / 2, 0.025, d / 2, '#ffffff')
    k.box('metal', -w / 2 + 0.06, 0.025, -d / 2 + 0.05, w / 2 - 0.06, 0.032, -d / 2 + 0.1, BLACK)
    const pane = Math.max(w * 0.62, 0.5)
    k.box('glass', -w / 2, 0.025, d / 2 - 0.012, -w / 2 + pane, 2.05, d / 2, '#cfe0e2')
    k.box('metal', -w / 2, 2.05, d / 2 - 0.018, -w / 2 + pane, 2.075, d / 2 + 0.006, BLACK)
    k.box('metal', -w / 2 + pane - 0.012, 0.025, d / 2 - 0.018, -w / 2 + pane, 2.05, d / 2 + 0.006, BLACK)
    k.rod('metal', [0, 0.9, -d / 2 + 0.04], [0, 2.15, -d / 2 + 0.04], 0.012, BLACK)
    h.rod('metal', [0, 2.15, -d / 2 + 0.04], [0, 2.15, -d / 2 + 0.36], 0.012, BLACK)
    h.disc('metal', 0, 2.11, -d / 2 + 0.36, 0.13, 0.015, BLACK)
  },

  tub(k, h, w, d) {
    oval(k, 'gloss', 0, 0.02, 0, w / 2.3, d / 2.3, 0.56, WHITE, 1.14)
    oval(k, 'gloss', 0, 0.581, 0, w / 2.25, d / 2.2, 0.002, '#dfe3e2')
    oval(k, 'water', 0, 0.584, 0, w / 2.5, d / 2.35, 0.002, '#a9c4c8')
    k.rod('metal', [w / 2.1, 0, 0], [w / 2.1, 0.95, 0], 0.016, BLACK)
    k.rod('metal', [w / 2.1, 0.95, 0], [w / 3.4, 0.9, 0], 0.016, BLACK)
  },

  washer(k, h, w, d) {
    k.box('gloss', -w / 2 + 0.01, 0.01, -d / 2, w / 2 - 0.01, 0.86, d / 2 - 0.01, '#d9dadb')
    k.geometry('gloss', new CylinderGeometry(0.17, 0.17, 0.02, 28), new Matrix4().makeRotationX(Math.PI / 2).setPosition(0, 0.42, d / 2), BLACK)
    k.box('walnut', -w / 2, 0.86, -d / 2, w / 2, 0.9, d / 2 + 0.005, WALNUT)
  },

  kitchen(k, h, w, d, o, s) {
    const tall = [o.fridge, o.tall].filter(Boolean).map(([a, b]) => [Math.min(a, b), Math.max(a, b)]).sort((a, b) => a[0] - b[0])
    const low = []
    const front = s.front ? ['paint', s.front] : ['walnut', WALNUT]
    let from = -w / 2
    for (const [a, b] of tall) {
      if (a - from > 0.05) low.push([from, a])
      from = Math.max(from, b)
    }
    if (w / 2 - from > 0.05) low.push([from, w / 2])
    for (const [a, b] of tall) {
      k.box('paint', a + 0.003, 0.06, -d / 2, b - 0.003, 2.4, d / 2, s.front ?? CHARCOAL)
      k.box('metal', (a + b) / 2 - 0.004, 0.06, d / 2, (a + b) / 2 + 0.004, 2.38, d / 2 + 0.004, BLACK)
      k.box('metal', b - 0.06, 0.8, d / 2, b - 0.044, 1.6, d / 2 + 0.026, BRONZE)
      k.cap(a, -d / 2, b, d / 2, 0, 2.4, '#505257')
    }
    for (const [a, b] of low) {
      const wide = b - a
      k.box('paint', a, 0, -d / 2, b, 0.08, d / 2 - 0.06, BLACK)
      k.box(front[0], a, 0.08, -d / 2, b, 0.88, d / 2 - 0.02, front[1])
      const doors = Math.max(1, Math.round(wide / 0.6))
      spread(doors, wide).forEach((x) => k.box(front[0], a + wide / 2 + x - wide / doors / 2 + 0.004, 0.09, d / 2 - 0.02, a + wide / 2 + x + wide / doors / 2 - 0.004, 0.84, d / 2, front[1]))
      k.box(s.stone, a, 0.88, -d / 2, b, 0.92, d / 2 + 0.012, '#ffffff')
      k.box(s.stone, a, 0.92, -d / 2, b, 1.45, -d / 2 + 0.015, '#ffffff')
      if (!o.bare && (wide > 0.9 || !tall.length)) {
        h.box('paint', a, 1.45, -d / 2, b, 2.4, -d / 2 + 0.34, CHARCOAL)
        for (const x of spread(doors, wide)) h.box('paint', a + wide / 2 + x - wide / doors / 2 + 0.004, 1.46, -d / 2 + 0.34, a + wide / 2 + x + wide / doors / 2 - 0.004, 2.39, -d / 2 + 0.355, s.front ?? '#8c8d8f')
        h.box('glow', a + 0.03, 1.435, -d / 2 + 0.05, b - 0.03, 1.45, -d / 2 + 0.08, '#ffffff')
      }
    }
    if (o.hob !== undefined) {
      k.box('gloss', o.hob - 0.29, 0.92, -0.24, o.hob + 0.29, 0.928, 0.24, '#101113')
      for (const x of [-0.14, 0.14]) for (const z of [-0.11, 0.11]) k.disc('metal', o.hob + x, 0.928, z, 0.075, 0.002, '#55585d')
    }
    if (o.sink !== undefined) {
      k.box('steel', o.sink - 0.27, 0.921, -0.19, o.sink + 0.27, 0.924, 0.19, '#7c7f83')
      k.rod('metal', [o.sink, 0.92, -d / 2 + 0.07], [o.sink, 1.22, -d / 2 + 0.07], 0.013, BLACK)
      k.rod('metal', [o.sink, 1.22, -d / 2 + 0.07], [o.sink, 1.19, -d / 2 + 0.26], 0.013, BLACK)
    }
    if (o.oven !== undefined) {
      const y = tall.some(([a, b]) => o.oven > a && o.oven < b) ? 0.75 : 0.18
      k.box('gloss', o.oven - 0.27, y, d / 2, o.oven + 0.27, y + 0.58, d / 2 + 0.012, '#101113')
      k.rod('metal', [o.oven - 0.2, y + 0.5, d / 2 + 0.035], [o.oven + 0.2, y + 0.5, d / 2 + 0.035], 0.01, BRONZE)
    }
    const free = low.find(([a, b]) => b - a > 0.8)
    if (free) {
      vase(k, free[1] - 0.18, 0.92, -d / 2 + 0.18, s.accents[0], 0.9)
      k.box('walnut', free[1] - 0.6, 0.92, -d / 2 + 0.03, free[1] - 0.34, 1.26, -d / 2 + 0.055, WALNUT)
    }
  },

  island(k, h, w, d, o, s) {
    k.box('walnut', -w / 2 + 0.05, 0.08, -d / 2 + 0.05, w / 2 - 0.05, 0.88, d / 2 - (o.stools ? 0.28 : 0.05), WALNUT)
    k.box(s.stone, -w / 2, 0.87, -d / 2, w / 2, 0.93, d / 2, '#ffffff')
    k.box(s.stone, -w / 2, 0, -d / 2, -w / 2 + 0.05, 0.87, d / 2, '#ffffff')
    k.box(s.stone, w / 2 - 0.05, 0, -d / 2, w / 2, 0.87, d / 2, '#ffffff')
    for (const x of spread(o.stools ?? 0, w * 0.86)) chair(k, x, d / 2 + 0.16, Math.PI, s.accents[0], 'stool')
    if (o.hob !== undefined) k.box('gloss', o.hob - 0.29, 0.93, -0.22, o.hob + 0.29, 0.937, 0.18, '#101113')
    k.disc('gloss', w * 0.24, 0.93, -0.04, 0.09, 0.07, s.accents[1], 0.16)
    for (const [x, z, hex] of [[0.02, 0, '#7d8f4e'], [-0.05, 0.03, '#c8693a'], [0.04, -0.06, '#d8b04a']]) k.ball('paint', w * 0.24 + x, 1.02, -0.04 + z, 0.09, 0.09, 0.09, hex, 6)
    pendants(h, spread(3, w * 0.8), 0, 1.6, BRONZE)
  },

  table(k, h, w, d, o, s) {
    const [n, south, west, east] = o.chairs ?? [0, 0, 0, 0]
    const height = o.high ? 1.02 : 0.74
    const top = o.out ? 'travertine' : o.office ? 'walnut' : s.stone
    if (o.round) {
      k.disc(top, 0, height - 0.035, 0, w / 2, 0.035, '#ffffff')
      k.disc('metal', 0, 0, 0, 0.26, 0.02, BLACK)
      k.disc('metal', 0, 0, 0, 0.09, height - 0.03, BLACK, 0.05)
    } else if (o.cafe) {
      k.disc(top, 0, height - 0.03, 0, Math.min(w, d) / 2, 0.03, '#ffffff')
      k.disc('metal', 0, 0, 0, 0.2, 0.015, BLACK)
      k.rod('metal', [0, 0, 0], [0, height - 0.03, 0], 0.025, BLACK)
    } else {
      k.box(top, -w / 2, height - 0.04, -d / 2, w / 2, height, d / 2, '#ffffff')
      if (o.high) legs(k, w, d, height - 0.04)
      else for (const x of [-w * 0.32, w * 0.32]) {
        k.box('metal', x - 0.03, 0, -d * 0.36, x + 0.03, height - 0.04, -d * 0.36 + 0.03, BLACK)
        k.box('metal', x - 0.03, 0, d * 0.36 - 0.03, x + 0.03, height - 0.04, d * 0.36, BLACK)
        k.box('metal', x - 0.03, 0, -d * 0.36, x + 0.03, 0.025, d * 0.36, BLACK)
      }
    }
    const kind = o.high ? 'stool' : o.office ? 'office' : o.out ? 'outdoor' : 'dining'
    const hex = (i) => (o.office ? (i % 2 ? CHARCOAL : '#6f7377') : o.out ? CREAM : i % 2 ? s.accents[0] : s.chair ?? '#7b7e82')
    const gap = 0.12
    spread(n, w * 0.94).forEach((x, i) => chair(k, x, -d / 2 - gap, 0, hex(i), kind))
    spread(south, w * 0.94).forEach((x, i) => chair(k, x, d / 2 + gap, Math.PI, hex(i + 1), kind))
    spread(west, d * 0.94).forEach((z, i) => chair(k, -w / 2 - gap, z, Math.PI / 2, hex(i), kind))
    spread(east, d * 0.94).forEach((z, i) => chair(k, w / 2 + gap, z, -Math.PI / 2, hex(i + 1), kind))
    if (o.office) {
      for (const x of spread(Math.max(1, Math.round(w / 0.9)), w * 0.8)) k.box('gloss', x - 0.15, height, -0.1, x + 0.15, height + 0.012, 0.1, CHARCOAL)
    } else if (o.cafe) {
      k.disc('gloss', 0.06, height, 0.05, 0.03, 0.05, WHITE, 0.04, 14)
      k.disc('gloss', -0.07, height, -0.05, 0.022, 0.09, s.accents[0], 0.018, 14)
    } else {
      vase(k, 0, height, 0, s.accents[1], 1.1)
      for (const x of w > d ? [-w * 0.25, w * 0.25] : [0]) k.disc('gloss', x, height, w > d ? 0.12 : d * 0.3, 0.12, 0.012, s.accents[2] ?? CREAM, 0.13)
    }
    if (!o.cafe && !o.out && !o.high) {
      const wide = w >= d
      if (o.office) {
        h.box('metal', wide ? -w * 0.4 : -0.03, 1.95, wide ? -0.03 : -d * 0.4, wide ? w * 0.4 : 0.03, 2, wide ? 0.03 : d * 0.4, BLACK)
        h.box('glow', wide ? -w * 0.4 : -0.02, 1.94, wide ? -0.02 : -d * 0.4, wide ? w * 0.4 : 0.02, 1.95, wide ? 0.02 : d * 0.4, '#ffffff')
      } else if (wide) pendants(h, spread(w > 1.8 ? 3 : 2, w * 0.8), 0, 1.55)
      else for (const z of spread(d > 1.8 ? 3 : 2, d * 0.8)) pendants(h, [0], z, 1.55)
    }
  },

  coffee(k, h, w, d, o, s) {
    s.rug(w + 1.7, d + 1.3, 0, s.rugColour)
    if (o.round) {
      const r = Math.min(w / 2, 0.4)
      k.disc(s.stone, 0, 0.33, 0, r, 0.035, '#ffffff')
      k.disc('metal', 0, 0, 0, r * 0.62, 0.33, BLACK, r * 0.72)
      k.disc('walnut', r * 1.05, 0.24, r * 0.55, r * 0.55, 0.03, WALNUT)
      k.rod('metal', [r * 1.05, 0, r * 0.55], [r * 1.05, 0.24, r * 0.55], 0.03, BLACK)
      books(k, -r * 0.25, 0.365, 0, s)
      vase(k, r * 0.35, 0.365, -r * 0.2, s.accents[1], 0.8)
      return
    }
    k.box(s.stone, -w / 2, 0.3, -d / 2, w / 2, 0.34, d / 2, '#ffffff')
    k.box('metal', -w / 2 + 0.05, 0.12, -d / 2 + 0.05, w / 2 - 0.05, 0.135, d / 2 - 0.05, BLACK)
    legs(k, w, d, 0.3, 0.06, BRONZE)
    books(k, -w * 0.22, 0.34, 0, s)
    vase(k, w * 0.24, 0.34, -d * 0.12, s.accents[1], 0.9)
  },

  sofa(k, h, w, d, o, s) {
    const hex = o.out ? CREAM : s.sofa
    const arm = Math.min(0.2, w * 0.1)
    if (o.out) k.box('walnut', -w / 2, 0.1, -d / 2, w / 2, 0.28, d / 2, WALNUT)
    else k.soft('fabric', 0, 0.09, 0, w, 0.24, d, 0.05, hex)
    legs(k, w, d, 0.1, 0.09)
    const inner = w - arm * 2
    const seats = Math.max(1, Math.round(inner / 0.78))
    const wide = inner / seats
    spread(seats, inner).forEach((x) => {
      k.soft('fabric', x, 0.3, 0.09, wide - 0.012, 0.17, d - 0.24, 0.055, hex)
      k.soft('fabric', x, 0.44, -d / 2 + 0.23, wide - 0.02, 0.4, 0.18, 0.08, hex, -0.2)
    })
    k.soft('fabric', 0, 0.12, -d / 2 + 0.08, w, 0.62, 0.16, 0.06, hex)
    for (const x of [-w / 2 + arm / 2, w / 2 - arm / 2]) k.soft('fabric', x, 0.12, 0, arm, 0.48, d, 0.06, hex)
    const cushions = [[-inner / 2 + 0.22, 0], [inner / 2 - 0.22, 1], [inner / 2 - 0.58, 2]]
    cushions.slice(0, w > 1.6 ? 3 : 2).forEach(([x, i]) => k.soft('fabric', x, 0.47, -d / 2 + 0.38, 0.44, 0.42, 0.13, 0.06, s.accents[i] ?? CREAM, -0.32, i ? -0.15 : 0.15))
    if (w > 1.8 && !o.out) {
      k.soft('fabric', -w * 0.17, 0.335, 0.1, 0.42, 0.15, d - 0.16, 0.05, s.accents[1])
      if (!s.wall) return
      h.box('paint', -0.62, 1.35, -d / 2 + 0.005, 0.62, 2.15, -d / 2 + 0.03, BLACK)
      h.box('paint', -0.59, 1.38, -d / 2 + 0.03, 0.59, 2.12, -d / 2 + 0.034, CREAM)
      h.box('paint', -0.45, 1.5, -d / 2 + 0.034, 0.02, 2, -d / 2 + 0.038, s.accents[0])
      h.box('paint', 0.02, 1.5, -d / 2 + 0.034, 0.42, 1.76, -d / 2 + 0.038, s.accents[1])
      h.box('paint', 0.1, 1.8, -d / 2 + 0.034, 0.3, 2, -d / 2 + 0.038, BLACK)
    }
  },
  pouf(k, h, w, d, o, s) {
    k.soft('fabric', 0, 0.08, 0, w, 0.36, d, 0.07, s.sofa)
    legs(k, w, d, 0.09, 0.09)
    k.soft('fabric', 0, 0.36, 0, Math.min(0.42, w * 0.55), 0.095, d + 0.02, 0.03, s.accents[0])
  },
  chaise(k, h, w, d, o, s) {
    k.soft('fabric', 0, 0.09, 0, w, 0.24, d, 0.05, s.sofa)
    k.soft('fabric', 0, 0.3, 0, w - 0.02, 0.17, d - 0.02, 0.06, s.sofa)
    legs(k, w, d, 0.1, 0.09)
    k.soft('fabric', w * 0.12, 0.45, 0, 0.44, 0.03, d + 0.03, 0.012, s.accents[1])
  },
  armchair(k, h, w, d, o, s) {
    const hex = o.plain ? s.sofa : s.accents[0]
    const size = Math.min(w, d, 0.82)
    legs(k, size, size, 0.16, 0.12, BRONZE)
    k.soft('fabric', 0, 0.15, 0, size, 0.24, size, 0.09, hex)
    k.soft('fabric', 0, 0.34, 0.06, size - 0.26, 0.14, size - 0.18, 0.06, hex)
    k.soft('fabric', 0, 0.2, -size / 2 + 0.08, size, 0.58, 0.18, 0.08, hex, -0.12)
    for (const x of [-size / 2 + 0.07, size / 2 - 0.07]) k.soft('fabric', x, 0.2, 0, 0.14, 0.38, size - 0.05, 0.065, hex)
    k.soft('fabric', 0, 0.46, -size / 2 + 0.25, 0.4, 0.32, 0.12, 0.05, CREAM, -0.3)
  },

  tv(k, h, w, d, o, s) {
    const depth = Math.min(d, 0.42)
    const z = -d / 2
    k.box('walnut', -w / 2, 0.16, z, w / 2, 0.48, z + depth, WALNUT)
    k.box('paint', -w / 6, 0.18, z + depth, w / 2 - 0.01, 0.46, z + depth + 0.01, CHARCOAL)
    k.box(s.stone, -w / 2, 0.48, z, w / 2, 0.5, z + depth + 0.012, '#ffffff')
    const wide = Math.min(1.45, w * 0.72)
    k.box('gloss', -wide / 2, 0.72, z + 0.05, wide / 2, 0.72 + wide * 0.56, z + 0.085, '#101215')
    k.box('metal', -0.05, 0.5, z + 0.05, 0.05, 0.74, z + 0.07, BLACK)
    vase(k, w / 2 - 0.16, 0.5, z + depth / 2, s.accents[0], 1)
    books(k, -w / 2 + 0.2, 0.5, z + depth / 2, s)
    for (let x = -w / 2; x < w / 2 - 0.03; x += 0.085) k.box('walnut', x, 0.5, z, x + 0.045, 2.7, z + 0.022, '#d8c8ba')
    k.box('paint', -w / 2, 0.5, z, w / 2, 2.7, z + 0.006, BLACK)
  },

  desk(k, h, w, d, o, s) {
    const work = s.category !== 'residence'
    k.box('walnut', -w / 2, 0.7, -d / 2, w / 2, 0.74, d / 2, WALNUT)
    legs(k, w, d, 0.7, 0.05)
    if (work && !o.boss) k.soft('fabric', 0, 0.62, -d / 2 + 0.02, w, 0.5, 0.04, 0.018, s.accents[0])
    if (work) screen(k, 0, 0.74, -d / 2 + (o.boss ? 0.2 : 0.16), 0.56)
    k.box('gloss', -0.2, 0.74, 0.02, 0.2, 0.752, 0.17, CHARCOAL)
    const at = w / 2 - 0.13
    k.disc('metal', at, 0.74, -d / 2 + 0.14, 0.06, 0.012, BLACK)
    k.rod('metal', [at, 0.74, -d / 2 + 0.14], [at - 0.03, 1.06, -d / 2 + 0.1], 0.009, BLACK)
    k.rod('metal', [at - 0.03, 1.06, -d / 2 + 0.1], [at - 0.17, 1.12, -d / 2 + 0.22], 0.009, BLACK)
    k.disc('glow', at - 0.17, 1.08, -d / 2 + 0.22, 0.05, 0.03, '#ffffff', 0.03)
    chair(k, 0, d / 2 + 0.2, Math.PI, work ? CHARCOAL : s.accents[0], work ? 'office' : 'dining')
    if (o.boss) for (const x of [-0.35, 0.35]) chair(k, x, -d / 2 - 0.3, 0, s.accents[1])
  },

  shelf(k, h, w, d, o, s) {
    shelving(k, w, d, o.goods ? 1.95 : 2.05, s, o.goods ?? (o.books ? 'books' : 'boxes'))
  },
  console(k, h, w, d, o, s) {
    k.box('walnut', -w / 2, 0.55, -d / 2, w / 2, 0.8, d / 2, WALNUT)
    k.box(s.stone, -w / 2, 0.8, -d / 2, w / 2, 0.82, d / 2, '#ffffff')
    legs(k, w, d, 0.55, 0.04)
    vase(k, w * 0.3, 0.82, 0, s.accents[0], 1)
    h.box('metal', -0.32, 1.05, -d / 2 + 0.005, 0.32, 2, -d / 2 + 0.03, BLACK)
    h.box('mirror', -0.305, 1.065, -d / 2 + 0.03, 0.305, 1.985, -d / 2 + 0.033, '#dfe5e8')
  },
  bench(k, h, w, d, o, s) {
    legs(k, w, d, 0.34, 0.06)
    k.soft('fabric', 0, 0.33, 0, w, 0.12, d, 0.045, s.accents[1])
  },

  bar(k, h, w, d, o, s) {
    counter(k, w, d, s, o.reception ? 1.08 : 1.05)
    if (o.glass) {
      k.box('glass', -w / 2 + 0.05, 1.05, -d / 2 + 0.08, w * 0.24, 1.36, d / 2 - 0.05, '#cfe0e2')
      goodsOn(k, 'bread', -w / 2 + 0.12, w * 0.22, 1.06, 0, d * 0.5, s, 11)
    }
    if (o.coffee) {
      const x = o.glass ? w * 0.36 : -w * 0.28
      k.soft('steel', x, 1.05, -0.02, Math.min(0.75, w * 0.3), 0.4, Math.min(0.5, d * 0.75), 0.05, '#b9bcc0')
      k.box('metal', x - 0.28, 1.14, d * 0.2, x + 0.28, 1.2, d * 0.3, BLACK)
      for (const dx of [-0.2, -0.08, 0.05, 0.18]) k.disc('gloss', x + dx, 1.45, -0.02, 0.035, 0.05, WHITE, 0.045, 14)
    }
    screen(k, w * 0.4, 1.05, 0, 0.32)
    pendants(h, spread(Math.max(2, Math.round(w / 1.3)), w * 0.9), 0, 1.85, BRONZE)
  },

  planter(k, h, w, d) {
    const r = Math.min(w, d) / 2
    k.disc('paint', 0, 0, 0, r * 0.72, 0.5, CHARCOAL, r * 0.95)
    k.disc('paint', 0, 0.485, 0, r * 0.86, 0.02, '#3f3126')
    k.rod('walnut', [0, 0.5, 0], [0, 1.35, 0], 0.03, WALNUT, 7)
    const crown = [[0, 1.75, 0, 0.95], [0.26, 1.5, 0.12, 0.66], [-0.24, 1.55, -0.1, 0.68], [0.04, 1.45, -0.27, 0.6], [-0.08, 1.48, 0.27, 0.6]]
    crown.forEach(([x, y, z, size], i) => k.ball('leaf', x, y, z, size, size * 0.9, size, i % 2 ? '#6b7d52' : '#58704a', 8))
    for (const [x, z] of [[0.2, 0.1], [-0.18, 0.12], [0.02, -0.22]]) k.ball('leaf', x * r * 2.4, 0.55, z * r * 2.4, 0.26, 0.2, 0.26, '#8d9a63', 6)
  },
  pool(k, h, w, d) {
    const e = 0.16
    for (const [x0, z0, x1, z1] of [[-w / 2, -d / 2, w / 2, -d / 2 + e], [-w / 2, d / 2 - e, w / 2, d / 2], [-w / 2, -d / 2 + e, -w / 2 + e, d / 2 - e], [w / 2 - e, -d / 2 + e, w / 2, d / 2 - e]]) k.box('travertine', x0, 0, z0, x1, 0.34, z1, '#efe6d8')
    k.box('greyTile', -w / 2 + e, 0, -d / 2 + e, w / 2 - e, 0.02, d / 2 - e, '#7fb6c4')
    k.box('water', -w / 2 + e, 0.02, -d / 2 + e, w / 2 - e, 0.28, d / 2 - e, '#4f9fb4')
  },
  jacuzzi(k, h, w) {
    k.disc('walnut', 0, 0, 0, w / 2, 0.72, WALNUT)
    k.disc('gloss', 0, 0.72, 0, w / 2 + 0.03, 0.05, CHARCOAL)
    k.disc('water', 0, 0.772, 0, w / 2 - 0.12, 0.004, '#6fb3c2')
  },
  lounger(k, h, w, d, o, s) {
    k.box('walnut', -w / 2, 0.16, -d / 2, w / 2, 0.24, d / 2, WALNUT)
    legs(k, w, d, 0.16, 0.08)
    k.soft('fabric', 0, 0.24, -0.25, w - 0.04, 0.12, d * 0.68, 0.05, CREAM)
    k.soft('fabric', 0, 0.36, d / 2 - 0.34, w - 0.04, 0.12, 0.72, 0.05, CREAM, -0.55)
    k.soft('fabric', 0, 0.52, d / 2 - 0.26, w * 0.7, 0.1, 0.26, 0.045, s.accents[0], -0.55)
  },
  fire(k, h, w, d, o, s) {
    if (o.mantel) {
      const back = -d / 2
      for (const x of [-1, 1]) k.box('travertine', Math.min(x * 0.32, x * w / 2), 0, back, Math.max(x * 0.32, x * w / 2), 0.98, d / 2, '#e2b978')
      k.box('travertine', -0.32, 0.74, back, 0.32, 0.98, d / 2, '#e2b978')
      k.box('travertine', -w / 2 - 0.05, 0.98, back, w / 2 + 0.05, 1.05, d / 2 + 0.05, '#ecc78a')
      k.box('paint', -0.32, 0, back, 0.32, 0.74, back + 0.02, BLACK)
      for (const [i, x] of spread(5, 0.5).entries()) k.ball('glow', x, 0.16, 0, 0.08, 0.15 + (i % 3) * 0.05, 0.07, i % 2 ? '#ff9a3c' : '#ffc067', 6)
      vase(k, -w * 0.36, 1.05, 0, s.accents[0], 0.8)
      vase(k, w * 0.36, 1.05, 0, s.accents[0], 0.8)
      h.box('metal', -0.4, 1.2, back + 0.005, 0.4, 2.35, back + 0.04, s.accents[1])
      h.box('mirror', -0.35, 1.25, back + 0.04, 0.35, 2.3, back + 0.044, '#dfe5e8')
      return
    }
    k.box('nero', -w / 2, 0, -d / 2, w / 2, 0.42, d / 2, '#ffffff')
    k.box('metal', -w / 2 + 0.15, 0.42, -d / 5, w / 2 - 0.15, 0.43, d / 5, BLACK)
    for (const [i, x] of spread(Math.round(w / 0.13), w - 0.5).entries()) k.ball('glow', x, 0.5, 0, 0.09, 0.13 + (i % 3) * 0.05, 0.07, i % 2 ? '#ff9a3c' : '#ffc067', 6)
    k.box('glass', -w / 2 + 0.08, 0.42, -d / 4, w / 2 - 0.08, 0.75, -d / 4 + 0.01, '#cfe0e2')
    k.box('glass', -w / 2 + 0.08, 0.42, d / 4, w / 2 - 0.08, 0.75, d / 4 + 0.01, '#cfe0e2')
  },
  lift(k, h, w, d) {
    k.box('nero', -w / 2, 0, -d / 2, w / 2, 2.72, d / 2, '#ffffff')
    k.box('steel', -0.46, 0.02, d / 2, -0.004, 2.15, d / 2 + 0.015, '#a98a68')
    k.box('steel', 0.004, 0.02, d / 2, 0.46, 2.15, d / 2 + 0.015, '#a98a68')
    k.box('glow', 0.56, 1.05, d / 2, 0.6, 1.2, d / 2 + 0.01, '#ffffff')
    k.cap(-w / 2, -d / 2, w / 2, d / 2, 0, 2.72, '#2b2c30')
  },

  prokitchen(k, h, w, d) {
    k.box('steel', -w / 2, 0.1, -d / 2, w / 2, 0.86, d / 2 - 0.02, '#a4a7ab')
    k.box('steel', -w / 2, 0.86, -d / 2, w / 2, 0.9, d / 2, '#c3c6c9')
    for (const x of spread(Math.max(2, Math.round(w / 0.85)), w)) k.box('steel', x - 0.36, 0.14, d / 2 - 0.02, x + 0.36, 0.82, d / 2, '#8d9094')
    k.box('gloss', -w * 0.42, 0.9, -0.2, -w * 0.2, 0.92, 0.2, '#101113')
    k.box('gloss', w * 0.06, 0.18, d / 2, w * 0.2, 0.78, d / 2 + 0.012, '#101113')
    k.box('steel', w * 0.28, 0.901, -0.18, w * 0.4, 0.905, 0.18, '#6f7276')
    k.disc('steel', -w * 0.31, 0.92, 0, 0.13, 0.18, '#b9bcc0')
    h.box('steel', -w * 0.46, 1.9, -d / 2, -w * 0.14, 2.35, d / 2, '#b1b4b8')
    h.box('steel', -w * 0.05, 1.5, -d / 2, w / 2, 1.53, -d / 2 + 0.32, '#c3c6c9')
  },
  lockers(k, h, w, d) {
    k.box('paint', -w / 2, 0, -d / 2, w / 2, 1.9, d / 2 - 0.02, BLACK)
    const n = Math.round(w / 0.4)
    for (const x of spread(n, w)) for (const y of [0.05, 0.98]) {
      k.box('walnut', x - w / n / 2 + 0.006, y, d / 2 - 0.02, x + w / n / 2 - 0.006, y + 0.9, d / 2, WALNUT)
      k.box('metal', x + w / n / 2 - 0.05, y + 0.42, d / 2, x + w / n / 2 - 0.035, y + 0.54, d / 2 + 0.015, BRONZE)
    }
    k.cap(-w / 2, -d / 2, w / 2, d / 2, 0, 1.9, '#4a3324')
  },
  mat(k, h, w, d, o, s) {
    k.soft('fabric', 0, 0, 0, w, 0.018, d, 0.008, s.accents[(o.index ?? 0) % 3])
    if ((o.index ?? 0) % 4 === 0) k.ball('gloss', w * 0.1, 0.3, d * 0.25, 0.58, 0.58, 0.58, '#8f9194', 14)
  },
  rack(k, h, w, d) {
    k.box('walnut', -w / 2, 0, -d / 2, w / 2, 0.03, d / 2, WALNUT)
    for (const x of [-0.6, 0.6]) {
      for (const z of [-0.55, 0.2]) k.box('metal', x - 0.035, 0.03, z - 0.035, x + 0.035, 2.25, z + 0.035, BLACK)
      k.box('metal', x - 0.03, 2.19, -0.55, x + 0.03, 2.25, 0.2, BLACK)
      k.box('metal', x - 0.02, 0.75, -0.5, x + 0.02, 0.79, 0.5, BRONZE)
    }
    k.box('metal', -0.6, 2.19, 0.165, 0.6, 2.25, 0.235, BLACK)
    k.rod('steel', [-1.0, 1.32, 0.28], [1.0, 1.32, 0.28], 0.015, '#c3c6c9')
    for (const x of [-0.86, -0.8, 0.8, 0.86]) k.geometry('gloss', new CylinderGeometry(0.22, 0.22, 0.045, 26), new Matrix4().makeRotationZ(Math.PI / 2).setPosition(x, 1.32, 0.28), CHARCOAL)
  },
  gymbench(k, h, w, d, o, s) {
    k.box('metal', -0.04, 0, -d * 0.4, 0.04, 0.36, -d * 0.4 + 0.06, BLACK)
    k.box('metal', -0.04, 0, d * 0.35, 0.04, 0.36, d * 0.35 + 0.06, BLACK)
    k.box('metal', -0.22, 0, d * 0.35, 0.22, 0.05, d * 0.35 + 0.06, BLACK)
    k.soft('leather', 0, 0.36, 0.1, 0.32, 0.09, d * 0.62, 0.035, BLACK)
    k.soft('leather', 0, 0.46, -d * 0.36, 0.3, 0.09, 0.62, 0.035, s.accents[0], 0.5)
    for (const x of [-0.42, 0.42]) {
      k.rod('steel', [x, 0.09, -0.12], [x, 0.09, 0.12], 0.014, '#c3c6c9')
      for (const z of [-0.15, 0.15]) k.soft('gloss', x, 0.02, z, 0.14, 0.14, 0.08, 0.03, BLACK)
    }
  },
  treadmill(k, h, w, d) {
    k.soft('paint', 0, 0.05, 0.08, w, 0.15, d - 0.2, 0.04, CHARCOAL)
    k.box('paint', -w * 0.34, 0.2, -d * 0.3, w * 0.34, 0.205, d * 0.46, BLACK)
    for (const x of [-w / 2 + 0.05, w / 2 - 0.05]) {
      k.box('metal', x - 0.025, 0.1, -d * 0.42, x + 0.025, 1.2, -d * 0.42 + 0.06, BLACK)
      k.rod('metal', [x, 1.05, -d * 0.42], [x, 0.98, -d * 0.1], 0.02, BLACK)
    }
    k.soft('gloss', 0, 1.1, -d * 0.4, w, 0.36, 0.05, 0.02, '#15171b', -0.35)
    k.box('glow', -w * 0.3, 1.24, -d * 0.4 + 0.035, w * 0.3, 1.3, -d * 0.4 + 0.04, '#ffffff')
  },

  flowers(k, h, w, d, o) {
    const steps = d > 1 ? 2 : 1
    k.box('walnut', -w / 2, 0, -d / 2, w / 2, 0.42, d / 2, WALNUT)
    if (steps === 2) k.box('walnut', -w / 2 + 0.05, 0.42, -0.25, w / 2 - 0.05, 0.72, 0.25, WALNUT)
    const rows = steps === 2 ? [[0.42, -d / 2 + 0.24], [0.72, 0], [0.42, d / 2 - 0.24]] : [[0.42, d > 0.5 ? 0.12 : 0]]
    if (steps === 1 && d > 0.5) {
      k.box('walnut', -w / 2, 0.42, -d / 2, w / 2, 0.8, -0.06, WALNUT)
      rows.push([0.8, -d / 4 - 0.02])
    }
    rows.forEach(([y, z], i) => flowerRow(k, -w / 2 + 0.03, w / 2 - 0.03, y, z, o.plants, i * 91 + 13))
  },
  produce(k, h, w, d) {
    k.box('walnut', -w / 2, 0, -d / 2, w / 2, 0.62, d / 2, WALNUT)
    const colours = ['#c8693a', '#7d8f4e', '#a8443f', '#d8b04a', '#5d7350', '#d58a5a']
    const n = Math.max(2, Math.round(w / 0.55))
    spread(n, w).forEach((x, i) => {
      const half = w / n / 2 - 0.02
      k.box('walnut', x - half, 0.62, -d / 2 + 0.03, x + half, 0.7, d / 2 - 0.03, '#c9b9ab')
      for (let a = -half + 0.07; a < half - 0.03; a += 0.115) for (let b = -d / 2 + 0.11; b < d / 2 - 0.06; b += 0.115) k.ball('paint', x + a, 0.74, b, 0.11, 0.11, 0.11, colours[(i * 2 + (b > 0 ? 1 : 0)) % 6], 5)
    })
  },
  cooler(k, h, w, d, o, s) {
    k.box('paint', -w / 2, 0, -d / 2, w / 2, 2, -d / 2 + 0.05, BLACK)
    for (const [a, b] of [[0, 0.16], [1.88, 2]]) k.box('paint', -w / 2, a, -d / 2, w / 2, b, d / 2, BLACK)
    for (const y of [0.16, 0.6, 1.04, 1.48]) {
      k.box('steel', -w / 2, y - 0.015, -d / 2, w / 2, y, d / 2 - 0.05, '#8d9094')
      goodsOn(k, 'food', -w / 2 + 0.05, w / 2 - 0.05, y, 0, d * 0.6, s, Math.round(y * 100) + 3)
    }
    k.box('glow', -w / 2 + 0.04, 1.84, d / 2 - 0.08, w / 2 - 0.04, 1.87, d / 2 - 0.05, '#ffffff')
    k.box('glass', -w / 2, 0.16, d / 2 - 0.015, w / 2, 1.88, d / 2, '#cfe0e2')
    k.cap(-w / 2, -d / 2, w / 2, d / 2, 0, 2, BLACK)
  },
  gondola(k, h, w, d, o, s) {
    shelving(k, w, d, 1.42, s, o.goods, true)
  },
  display(k, h, w, d, o, s) {
    k.box(o.glass ? 'paint' : 'walnut', -w / 2, 0.08, -d / 2, w / 2, 0.72, d / 2, o.glass ? CHARCOAL : WALNUT)
    k.box(s.stone, -w / 2 - 0.02, 0.72, -d / 2 - 0.02, w / 2 + 0.02, 0.76, d / 2 + 0.02, '#ffffff')
    for (const z of [-d / 4, d / 4]) goodsOn(k, o.goods, -w / 2 + 0.12, w / 2 - 0.12, 0.76, z, d * 0.4, s, z > 0 ? 17 : 29)
    if (o.glass) k.box('glass', -w / 2 + 0.03, 0.76, -d / 2 + 0.03, w / 2 - 0.03, 1.12, d / 2 - 0.03, '#cfe0e2')
  },
  checkout(k, h, w, d, o, s) {
    counter(k, w, d, s, 0.95)
    screen(k, 0, 0.95, 0, 0.34)
  },
  podium(k, h, w, d, o, s) {
    k.box(s.stone, -w / 2, 0, -d / 2, w / 2, 0.45, d / 2, '#ffffff')
    k.soft('leather', -0.2, 0.45, 0, 0.36, 0.3, 0.16, 0.05, '#8c5a35')
    k.disc('gloss', 0.24, 0.45, 0.05, 0.09, 0.42, CREAM, 0.05)
  },
  rail(k, h, w) {
    for (const x of [-w / 2 + 0.05, w / 2 - 0.05]) {
      k.rod('metal', [x, 0, 0], [x, 1.55, 0], 0.014, BRONZE)
      k.rod('metal', [x, 0.02, -0.26], [x, 0.02, 0.26], 0.014, BRONZE)
    }
    k.rod('metal', [-w / 2 + 0.05, 1.55, 0], [w / 2 - 0.05, 1.55, 0], 0.014, BRONZE)
    const cloth = [BLACK, CREAM, '#8f9194', '#c08457', '#2f4a69', '#6d7449']
    let i = 0
    for (let x = -w / 2 + 0.16; x < w / 2 - 0.12; x += 0.075) k.soft('fabric', x, 0.62 + (i % 3) * 0.08, 0, 0.045, 0.88 - (i % 3) * 0.08, 0.42, 0.02, cloth[(i++ * 5) % 6])
  },
  server(k, h, w, d) {
    for (const x of spread(Math.max(2, Math.round(w / 0.62)), w)) {
      k.box('metal', x - 0.29, 0, -d / 2, x + 0.29, 2, d / 2, BLACK)
      for (let y = 0.2; y < 1.9; y += 0.22) k.box('glow', x - 0.22, y, d / 2, x - 0.16, y + 0.02, d / 2 + 0.004, '#9fd0c0')
    }
    k.cap(-w / 2, -d / 2, w / 2, d / 2, 0, 2, BLACK)
  },
}

export { plant }
