// Position of floors 1–10 on building-exterior.webp, in a 176 × 216 grid.
// If the photo is replaced, adjust these: x of the tower's left edge, corner
// and right edge, with the roof line and the bottom of floor 1 at each.
export const WIDTH = 176
export const HEIGHT = 216
export const EDGES = [
  { x: 83, roof: 34, base: 170 },
  { x: 115, roof: 22, base: 170 },
  { x: 176, roof: 38, base: 171 },
]

const lineAt = (edge, level) => edge.roof + ((edge.base - edge.roof) * (10 - level)) / 10

/** Outline of one floor, as SVG polygon points. */
export const bandPoints = (level) =>
  [
    ...EDGES.map((e) => `${e.x},${lineAt(e, level)}`),
    ...[...EDGES].reverse().map((e) => `${e.x},${lineAt(e, level - 1)}`),
  ].join(' ')

/** Vertical middle of a floor at the tower's left edge. */
export const bandMiddle = (level) => (lineAt(EDGES[0], level) + lineAt(EDGES[0], level - 1)) / 2
