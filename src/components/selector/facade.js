// The tower as numbers, so that floors can be outlined on any picture of it. The
// pictures (data/building.js) come from a 3D model with these same measures and
// cameras: renders/building-360-source (tower5.py, sky5.py). Change both together.
//
// Metres. x: along the long street front, y: away from that street, z: up. The centre
// of the tower is 0, 0. Pictures are 1600 × 1000.
export const WIDTH = 1600
export const HEIGHT = 1000
/** Pictures in one full turn. Between two of them there is a smaller one, number 0.5, 1.5 and so on, for smooth turning. */
export const FRAMES = 90
/** The picture the site opens with: the street corner, 36° from the long front. */
export const HOME = 9
export const RINGS = ['street', 'above']
/**
 * The climb from the street to above, which can be made at every 5th picture (4, 9, 14 …).
 * Its pictures are evenly spaced in time; the start and the end are the pictures of the two rings.
 */
export const RISE_STEPS = 96
export const nearestRise = (angle) => angleOf(Math.round((angle / angleOf(1) - 4) / 5) * 5 + 4)
/** How high the camera is (0 = street, 1 = above) after a part of the climb: it leaves and arrives gently. */
export const climb = (part) => part * part * (3 - 2 * part)

const A = 13.5
const B = 12
export const RING_CAMERAS = {
  street: { distance: 112, height: 11, pitch: 0, tan: 0.272, middle: 0.1 },
  above: { distance: 107, height: 62, pitch: (-16.6 * Math.PI) / 180, tan: 0.352, middle: 0 },
}
const FLOOR_1 = 5.2
const STOREY = 3.4

// The walk round the tower, seen from above: street front, right side, back, left side.
const CORNERS = [[-A, -B], [A, -B], [A, B], [-A, B]]
const LENGTHS = [2 * A, 2 * B, 2 * A, 2 * B]
const STARTS = [0, 2 * A, 2 * A + 2 * B, 4 * A + 2 * B]
const ROUND = 4 * A + 4 * B

// Which part of that walk belongs to each home. Nobody has drawn a whole floor yet, so
// this is assumed (derivedZoneMapping in nexus12Manifest.js). It ends at brick columns.
const LEFT_SPLIT = -(B + 1.56)
const BACK_SPLIT = STARTS[2] + A + 3.1
const PARTS = {
  3: { corner: [LEFT_SPLIT, A], right: [A, BACK_SPLIT], left: [BACK_SPLIT, ROUND + LEFT_SPLIT] },
  2: { right: [0, STARTS[2] + A], left: [STARTS[2] + A, ROUND] },
}

const mod = (value, size) => ((value % size) + size) % size
export const angleOf = (frame) => (frame * 360) / FRAMES
export const frameOf = (angle) => mod(Math.round((angle * FRAMES) / 180) / 2, FRAMES)
/** The nearest angle that has a sharp picture. */
export const restingAngle = (angle) => angleOf(Math.round((angle * FRAMES) / 360))

/** The camera at a height between the street (0) and above (1). */
const cameraAt = (rise) =>
  Object.fromEntries(Object.entries(RING_CAMERAS.street).map(([key, value]) => [key, value + (RING_CAMERAS.above[key] - value) * rise]))

/** Turns a point of the model into a point of the picture. A view is [rise, frame]. */
function lens(rise, frame) {
  const { distance, height, pitch, tan, middle } = cameraAt(rise)
  const turn = (angleOf(frame) * Math.PI) / 180
  const [sin, cos, sinP, cosP] = [Math.sin(turn), Math.cos(turn), Math.sin(pitch), Math.cos(pitch)]
  const scale = HEIGHT / 2 / tan
  return (x, y, z) => {
    const ahead = x * sin + y * cos + distance
    const up = z - height
    const depth = ahead * cosP + up * sinP
    return [WIDTH / 2 + ((x * cos - y * sin) / depth) * scale, HEIGHT / 2 - ((up * cosP - ahead * sinP) / depth - middle) * scale]
  }
}

/** The stretch of the walk that faces the camera: one side or two that meet. */
function facing(rise, frame) {
  const turn = (angleOf(frame) * Math.PI) / 180
  const { distance } = cameraAt(rise)
  const [x, y] = [-Math.sin(turn) * distance, -Math.cos(turn) * distance]
  const seen = [y < -B, x > A, y > B, x < -A]
  const first = seen.findIndex((side, i) => side && !seen[mod(i - 1, 4)])
  const both = seen[(first + 1) % 4]
  return [STARTS[first], STARTS[first] + LENGTHS[first] + (both ? LENGTHS[(first + 1) % 4] : 0)]
}

function pointAt(distance) {
  const s = mod(distance, ROUND)
  const side = STARTS.findLastIndex((start) => s >= start)
  const [from, to] = [CORNERS[side], CORNERS[(side + 1) % 4]]
  const t = (s - STARTS[side]) / LENGTHS[side]
  return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t]
}

const heights = (level) => {
  if (level === 0) return [0, FLOOR_1 - 0.2]
  const floor = FLOOR_1 + (level - 1) * STOREY
  return level === 10 ? [floor - 0.25, floor + 5.1] : [floor - 0.2, floor + STOREY - 0.2]
}

function outline(project, [from, to], level) {
  const stops = [from, to]
  for (let turn = -1; turn <= 1; turn++) for (const start of STARTS) if (start + turn * ROUND > from && start + turn * ROUND < to) stops.push(start + turn * ROUND)
  const walk = stops.sort((a, b) => a - b).map(pointAt)
  const [low, high] = heights(level)
  return [...walk.map(([x, y]) => project(x, y, high)), ...walk.toReversed().map(([x, y]) => project(x, y, low))]
}

const text = (points) => points.map((point) => point.map((n) => n.toFixed(1)).join(',')).join(' ')

/** The visible stretches of one home's part of a floor. */
function visible(view, side, count) {
  const [a, b] = facing(...view)
  const [from, to] = PARTS[count][side]
  return [-1, 0, 1]
    .map((turn) => [Math.max(a, from + turn * ROUND), Math.min(b, to + turn * ROUND)])
    .filter(([start, end]) => end - start > 0.2)
}

/** Outline of one floor on a picture, as SVG polygon points. */
export const bandPoints = (view, level) => text(outline(lens(...view), facing(...view), level))

/** Outlines of the visible part of a home: none, one or two, as SVG polygon points. */
export const sidePoints = (view, level, side, count) => visible(view, side, count).map((stretch) => text(outline(lens(...view), stretch, level)))

/** How much of the picture's width a home takes, compared with its whole floor. */
function share(view, side, count, level = 5) {
  const project = lens(...view)
  const width = (stretch) => {
    const xs = outline(project, stretch, level).map(([x]) => x)
    return Math.max(...xs) - Math.min(...xs)
  }
  return visible(view, side, count).reduce((sum, stretch) => sum + width(stretch), 0) / width(facing(...view))
}

/** The picture to turn to so that a home can be seen, or the same one if it already can. */
export function frameFor([rise, frame], side, count) {
  if (!side || count < 2 || share([rise, frame], side, count) > 0.22) return frame
  for (let step = 1; step <= FRAMES / 2; step++)
    for (const next of [mod(frame + step, FRAMES), mod(frame - step, FRAMES)]) if (share([rise, next], side, count) > 0.42) return next
  return frame
}

/** Where the left edge of the tower meets the middle of a floor, as parts of the picture's width and height. */
export function bandAnchor(view, level) {
  const [x, y] = pointAt(facing(...view)[0])
  const [low, high] = heights(level)
  const [px, py] = lens(...view)(x, y, (low + high) / 2)
  return [px / WIDTH, py / HEIGHT]
}
