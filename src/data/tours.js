// 360° tours, by unit type or by unit (a unit's own tour wins). Each point is a place to stand, in metres:
//   at:  position (x towards the balcony, y up, z away from the kitchen wall)
//   level: how far down the view looks there, in degrees (-4 when not given)
//   yaw: first direction to look, in degrees (0 = towards the balcony); tallYaw on upright phones
// Points of the same `space` are reached by a camera flight, others open directly.
// `doors` are flights from one space into another; `way` leads through the opening, from the first point to the second.
// `map` is the home seen straight from above: assets/tour/<folder>/map.webp shows box [x0, z0, x1, z1].
// `fov` is how much a wide screen shows from top to bottom, in degrees (52 when not given).
// The pictures are assets/tour/<folder>/<point>-<size>.webp: six cube faces in a 3 × 2 sheet,
// each with `rim` spare pixels around it, so that no colour of the next face shows at its edge.
const sheets = import.meta.glob('../assets/tour/**/*.webp', { eager: true, import: 'default', query: '?url' })
const meshes = import.meta.glob('../assets/tour/**/*.bin', { eager: true, import: 'default', query: '?url' })

export const tourImage = (folder, point, size) => sheets[`../assets/tour/${folder}/${point}-${size}.webp`]
export const tourMap = (folder) => sheets[`../assets/tour/${folder}/map.webp`]
export const tourMesh = (folder) => meshes[`../assets/tour/${folder}/shape.bin`]

// The way around the kitchen island.
const AROUND_ISLAND = [[3.7, 1.5, 3.25], [2.2, 1.5, 3.3], [1.05, 1.5, 2.75]]

const TOURS = {
  '2+1': {
    folder: '2plus1',
    points: [
      { id: 'living1', room: 'living', space: 'day', at: [7.15, 1.5, 3.1], yaw: 194 },
      { id: 'living2', room: 'living', space: 'day', at: [7.45, 1.5, 5.45], yaw: 212 },
      { id: 'kitchen1', room: 'kitchen', space: 'day', at: [3.95, 1.5, 3.1], yaw: 218 },
      { id: 'kitchen2', room: 'kitchen', space: 'day', at: [1.15, 1.5, 1.4], yaw: 22, way: AROUND_ISLAND },
      { id: 'bathroom1', room: 'bathroom', space: 'bathroom', at: [-1.55, 1.5, 1.32], yaw: 236, tallYaw: 262 },
      { id: 'bedroom1', room: 'bedroom', space: 'bedroom', at: [6.35, 1.5, 7.42], yaw: 80, tallYaw: 97 },
      { id: 'balcony1', room: 'balcony', space: 'balcony', at: [9.4, 1.5, 3.1], yaw: 20 },
    ],
  },
  // The 63.3 m² home: made after its plan and the pictures of its rooms, in the numbers of data/plans/3A.json.
  '3A': {
    folder: '3a',
    rim: 16,
    fov: 70,
    own: true,
    map: [-0.15, -0.15, 12.35, 6.05],
    points: [
      { id: 'hall1', room: 'hall', space: 'hall', at: [4.5, 2, 0.98], yaw: 100, tallYaw: 92, level: -12 },
      { id: 'day1', room: 'day', space: 'day', at: [8.7, 2.45, 2.25], yaw: 172, level: -22 },
      { id: 'bedroom1', room: 'bedroom', space: 'bedroom', at: [2.62, 2.35, 2.42], yaw: 180, level: -24 },
      { id: 'bathroom1', room: 'bathroom', space: 'bathroom', at: [4.62, 2.4, 2.7], yaw: 112, tallYaw: 105, level: -30 },
      { id: 'balcony1', room: 'balcony', space: 'balcony', at: [10.05, 1.5, 5.3], yaw: 72 },
    ],
    // Through the doors, and past the lamp over the dining table.
    doors: [
      { from: 'hall1', to: 'day1', way: [[5.45, 1.75, 1.15], [6.5, 1.95, 1.3]] },
      { from: 'hall1', to: 'bedroom1', way: [[3.55, 1.65, 0.98], [3, 1.85, 1.35]] },
      { from: 'hall1', to: 'bathroom1', way: [[4.46, 1.65, 1.5], [4.46, 1.7, 1.95]] },
      { from: 'day1', to: 'balcony1', way: [[9.05, 1.75, 4.1], [9.2, 1.55, 4.85]] },
    ],
  },
  // The 114 m² home with two bedrooms: made after its plan and the pictures of its rooms, in the numbers of data/plans/3B.json.
  '3B': {
    folder: '3b',
    rim: 16,
    fov: 70,
    own: true,
    map: [-0.15, -0.15, 11.85, 8.45],
    points: [
      { id: 'hall1', room: 'hall', space: 'hall', at: [5.8, 2, 3.02], yaw: -82, tallYaw: -84, level: -12 },
      { id: 'day1', room: 'day', space: 'day', at: [8.95, 2.45, 3.45], yaw: -52, level: -22 },
      { id: 'bedroom1', room: 'bedroom', space: 'bedroom', at: [2.4, 2.4, 6.15], yaw: 188, level: -26 },
      { id: 'bathroom1', room: 'bathroom', space: 'bathroom', at: [0.92, 2.4, 2.45], yaw: -62, tallYaw: -70, level: -30 },
      { id: 'bedroom2', room: 'bedroom2', space: 'bedroom2', at: [5.95, 2.4, 5.98], yaw: 180, level: -22 },
      { id: 'bathroom2', room: 'bathroom2', space: 'bathroom2', at: [3.85, 2.4, 1.42], yaw: 222, tallYaw: 230, level: -34 },
      { id: 'balcony1', room: 'balcony', space: 'balcony', at: [9.1, 1.5, 7.72], yaw: 32, level: -12 },
    ],
    // Through the doors. The first bathroom is reached from its bedroom.
    doors: [
      { from: 'hall1', to: 'day1', way: [[6.7, 1.8, 3.2], [7.7, 2.1, 3.3]] },
      { from: 'hall1', to: 'bathroom2', way: [[5.5, 1.7, 1.75], [5.1, 1.65, 1.41], [4.6, 1.8, 1.41]] },
      { from: 'hall1', to: 'bedroom2', way: [[6.42, 1.7, 3.3], [6.47, 1.65, 3.95], [6.4, 1.8, 4.6]] },
      { from: 'hall1', to: 'bedroom1', way: [[4.9, 1.7, 3.17], [4.4, 1.65, 3.17], [2.95, 1.75, 3.3], [2.5, 1.95, 4.5]] },
      { from: 'bedroom1', to: 'bathroom1', way: [[2.5, 1.95, 4.5], [2.5, 1.75, 3.4], [1.88, 1.65, 3.22], [1.3, 1.75, 3.1]] },
      { from: 'day1', to: 'balcony1', way: [[9.75, 1.75, 5.2], [9.73, 1.6, 6.8]] },
    ],
  },
  // The 65.6 m² home: made after its plan and the pictures of its rooms.
  '4A': {
    folder: '1plus1',
    rim: 16,
    fov: 70,
    own: true, // shows this very home, not a similar one
    map: [-1.9, -1.75, 9.0, 6.85],
    // One point in the middle of every room, seen from the top. The two in the hallway are a little lower, to see through the doors.
    points: [
      { id: 'entry1', room: 'entry', space: 'entry', at: [7.7, 2, 2.28], yaw: 112, level: -14 },
      // Where the doors of the living room, the bedroom and the office meet.
      { id: 'hall1', room: 'hall', space: 'hall', at: [5.65, 2, 3.95], yaw: -95, tallYaw: -110, level: -14 },
      { id: 'day1', room: 'day', space: 'day', at: [3.22, 2.45, 1.52], yaw: 172, level: -22 },
      { id: 'bedroom1', room: 'bedroom', space: 'bedroom', at: [3, 2.4, 5.1], yaw: -122, level: -24 },
      { id: 'office1', room: 'office', space: 'office', at: [6.9, 2.4, 5.5], yaw: -14, level: -34 },
      { id: 'bathroom1', room: 'bathroom', space: 'bathroom', at: [7.65, 2.4, 0.15], yaw: -28, tallYaw: -12, level: -34 },
      // At eye height, for the view of the city.
      { id: 'balcony1', room: 'balcony', space: 'balcony', at: [-0.8, 1.5, 2.42], yaw: -122 },
    ],
    // Down through the door, and past the lamp over the dining table.
    doors: [
      { from: 'entry1', to: 'hall1', way: [[7.5, 2, 3.2], [6.9, 2, 3.75]] },
      { from: 'entry1', to: 'bathroom1', way: [[7.32, 1.65, 1.75], [7.32, 1.65, 1.3]] },
      { from: 'hall1', to: 'day1', way: [[5.5, 1.65, 3.45], [5.3, 1.75, 2.8], [4.7, 2.2, 1.6]] },
      { from: 'day1', to: 'balcony1', way: [[0.5, 1.75, 1.62], [-0.1, 1.55, 1.7]] },
      { from: 'hall1', to: 'bedroom1', way: [[5.05, 1.65, 3.98], [4.5, 1.8, 4.2]] },
      { from: 'hall1', to: 'office1', way: [[6.2, 1.65, 4.4], [6.3, 1.7, 4.8]] },
    ],
  },
}

/** The tour of a unit, if it has one, and the rooms it shows in the order of its points. */
export const tourOf = (unit) => TOURS[unit.id] ?? TOURS[unit.type]
export const tourRooms = (tour) => [...new Set(tour.points.map((p) => p.room))]
