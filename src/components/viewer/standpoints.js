// Finds where to stand in a room and which way to look, from the drawing alone.
// Everything in metres; yaw 0 looks up the plan, positive turns right.
const STEP = 0.1
const FAR = 9
const within = (r, x, z, by = 0) => x > r[0] + by && x < r[2] - by && z > r[1] + by && z < r[3] - by

function reach(rects, x, z, angle) {
  const dx = Math.sin(angle) * STEP
  const dz = -Math.cos(angle) * STEP
  let length = 0
  while (length < FAR) {
    x += dx
    z += dz
    if (!rects.some((r) => within(r, x, z))) break
    length += STEP
  }
  return length
}

export function standpoint(rects, furniture) {
  const things = furniture.map((f) => ({ ...f, x: (f.rect[0] + f.rect[2]) / 2, z: (f.rect[1] + f.rect[3]) / 2 }))
  const spots = []
  for (const by of [0.4, 0.25, 0.1]) {
    for (const r of rects) {
      const nx = Math.max(1, Math.round((r[2] - r[0]) / 0.45))
      const nz = Math.max(1, Math.round((r[3] - r[1]) / 0.45))
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const x = r[0] + ((i + 0.5) * (r[2] - r[0])) / nx
        const z = r[1] + ((j + 0.5) * (r[3] - r[1])) / nz
        if (within(r, x, z, by) && !things.some((t) => within(t.rect, x, z, -by * 0.7))) spots.push([x, z])
      }
    }
    if (spots.length) break
  }
  if (!spots.length) spots.push([(rects[0][0] + rects[0][2]) / 2, (rects[0][1] + rects[0][3]) / 2])

  let best = { score: -Infinity }
  for (const [x, z] of spots) {
    const rays = Array.from({ length: 24 }, (_, i) => reach(rects, x, z, (i * Math.PI) / 12))
    for (let i = 0; i < 24; i++) {
      let score = 0
      for (let k = -2; k <= 2; k++) score += rays[(i + k + 24) % 24]
      const yaw = (i * Math.PI) / 12
      for (const t of things) {
        const dx = t.x - x
        const dz = t.z - z
        const far = Math.hypot(dx, dz)
        const off = Math.abs(Math.atan2(Math.sin(Math.atan2(dx, -dz) - yaw), Math.cos(Math.atan2(dx, -dz) - yaw)))
        if (off < 0.6 && far > 1.1 && far < 7) score += t.weight
        if (off < 0.7 && far < 1.1) score -= t.weight < -2 ? 12 : 3
      }
      if (score > best.score) best = { score, x, z, yaw }
    }
  }
  return { x: best.x, z: best.z, yaw: best.yaw }
}
