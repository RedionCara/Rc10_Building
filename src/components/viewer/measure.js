// Measurements of a plan, in centimetres as in src/data/plans.

export const boundsOf = (rects) => rects.reduce((a, r) => [Math.min(a[0], r[0]), Math.min(a[1], r[1]), Math.max(a[2], r[2]), Math.max(a[3], r[3])])
export const areaOf = ([x0, y0, x1, y1]) => (x1 - x0) * (y1 - y0)

/** 4.95 in English, 4,95 in Albanian: metres, to the centimetre. */
export const formatLength = (cm, language) => {
  const text = (cm / 100).toFixed(2)
  return language === 'sq' ? text.replace('.', ',') : text
}

/** Width (across the drawing) and length (down the drawing) of a room. `plain`: it is a simple rectangle. */
export function roomSize({ rects }) {
  const box = boundsOf(rects)
  return { width: box[2] - box[0], length: box[3] - box[1], plain: areaOf(box) - rects.reduce((sum, r) => sum + areaOf(r), 0) < 500 }
}

/**
 * What stands along one side of a home: the clear width of every room that is met
 * first when looking in from there. A balcony counts where it lies within the walls,
 * and is looked past where it hangs outside.
 */
export function sideChain(plan, side) {
  const across = side === 'top' || side === 'bottom' // measured from left to right
  const [a0, a1, d0, d1] = across ? [0, 2, 1, 3] : [1, 3, 0, 2]
  const near = side === 'top' || side === 'left'
  const outer = boundsOf(plan.walls)
  const within = plan.outdoor.filter(({ rects: list }) => list.every((r) => r[0] >= outer[0] && r[1] >= outer[1] && r[2] <= outer[2] && r[3] <= outer[3]))
  const rects = [...plan.rooms, ...within].flatMap((room) => room.rects.map((r) => ({ id: room.id, r })))
  const edges = [...new Set(rects.flatMap(({ r }) => [r[a0], r[a1]]))].sort((a, b) => a - b)
  const chain = []
  for (let i = 0; i < edges.length - 1; i++) {
    const middle = (edges[i] + edges[i + 1]) / 2
    const met = rects.filter(({ r }) => r[a0] < middle && r[a1] > middle).sort((p, q) => (near ? p.r[d0] - q.r[d0] : q.r[d1] - p.r[d1]))[0]
    const last = chain.at(-1)
    if (!met) continue
    if (last?.id === met.id && last.to === edges[i]) last.to = edges[i + 1]
    else chain.push({ id: met.id, from: edges[i], to: edges[i + 1] })
  }
  return chain
}

export const isWindow = ([kind]) => 'wfs'.includes(kind)
/** Clear width of a door or window. */
export const openingWidth = ([, x0, y0, x1, y1]) => Math.max(x1 - x0, y1 - y0)

/** [[90, 3], [80, 2]]: every width there is and how often, the widest first. */
export function countWidths(openings) {
  const counts = new Map()
  for (const o of openings) counts.set(openingWidth(o), (counts.get(openingWidth(o)) ?? 0) + 1)
  return [...counts].sort((a, b) => b[0] - a[0])
}
