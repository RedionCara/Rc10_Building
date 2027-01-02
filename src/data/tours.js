// 360° tours, by unit type or by unit (a unit's own tour wins). Each point is a place to stand, in metres:
//   at:  position (x towards the balcony, y up, z away from the kitchen wall)
//   level: how far down the view looks there, in degrees (-4 when not given)
//   yaw: first direction to look, in degrees (0 = towards the balcony); tallYaw on upright phones
// Points of the same `space` are reached by a camera flight, others open directly.
// `doors` are flights from one space into another; `way` leads through the opening, from the first point to the second.
// `map` is the home seen straight from above: assets/tour/<folder>/map.webp shows box [x0, z0, x1, z1].
// `sides`: points of the same room that are out of view wait at the side too, as doors do.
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
  // The 149 m² home with three bedrooms: made after its plan and the pictures of its rooms, in the numbers of data/plans/3C.json.
  '3C': {
    folder: '3c',
    rim: 16,
    fov: 70,
    own: true,
    map: [-0.15, -0.15, 20.36, 8.42],
    points: [
      { id: 'entry1', room: 'entry', space: 'hall', at: [12.25, 2, 4.25], yaw: 6, level: -12 },
      { id: 'hall1', room: 'hall', space: 'hall', at: [8.75, 2, 4.25], yaw: 180, level: -12 },
      { id: 'day1', room: 'day', space: 'day', at: [16.75, 2.42, 4.25], yaw: 135, level: -22 },
      { id: 'bedroom1', room: 'bedroom', space: 'bedroom', at: [2.45, 2.4, 6], yaw: 205, level: -24 },
      { id: 'bathroom1', room: 'bathroom', space: 'bathroom', at: [4.72, 2.36, 6.05], yaw: 125, tallYaw: 110, level: -30 },
      { id: 'bedroom2', room: 'bedroom2', space: 'bedroom2', at: [7, 2.4, 6.25], yaw: 70, level: -22 },
      { id: 'bedroom3', room: 'bedroom3', space: 'bedroom3', at: [11.35, 2.4, 6.15], yaw: 150, level: -24 },
      { id: 'bathroom2', room: 'bathroom2', space: 'bathroom2', at: [15.22, 2.36, 2.25], yaw: 235, tallYaw: 250, level: -30 },
      { id: 'balcony1', room: 'balcony', space: 'balcony', at: [19.35, 1.5, 4.92], yaw: 50 },
    ],
    // Through the doors. The inner door of the hall leads to the main bedroom and the first bathroom.
    doors: [
      { from: 'entry1', to: 'day1', way: [[13.4, 1.9, 4.25], [15, 2.15, 4.35]] },
      { from: 'entry1', to: 'bedroom3', way: [[11.85, 1.75, 4.45], [11.8, 1.65, 4.93], [11.65, 1.9, 5.5]] },
      { from: 'hall1', to: 'bedroom2', way: [[8, 1.75, 4.45], [7.89, 1.65, 4.93], [7.6, 1.9, 5.5]] },
      { from: 'hall1', to: 'bedroom1', way: [[7.6, 1.7, 4.22], [7.13, 1.65, 4.21], [4.4, 1.75, 4.25], [3.1, 1.95, 4.75]] },
      { from: 'hall1', to: 'bathroom1', way: [[7.6, 1.7, 4.22], [7.13, 1.65, 4.21], [5.3, 1.7, 4.25], [4.82, 1.65, 4.92], [4.78, 1.95, 5.45]] },
      { from: 'bedroom1', to: 'bathroom1', way: [[3.1, 1.95, 4.75], [4.3, 1.75, 4.3], [4.82, 1.65, 4.92], [4.78, 1.95, 5.45]] },
      { from: 'day1', to: 'bathroom2', way: [[15.75, 1.85, 4.15], [15.41, 1.65, 3.55], [15.3, 1.9, 3]] },
      { from: 'day1', to: 'balcony1', way: [[17.9, 1.75, 4.75], [18.8, 1.6, 4.9]] },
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
  // The home with two bedrooms on floor 4: made after its plan and the pictures of its rooms, in the numbers of data/plans/4B.json.
  '4B': {
    folder: '4b',
    rim: 16,
    fov: 70,
    own: true,
    map: [-0.15, -0.15, 10.64, 10.08],
    points: [
      { id: 'hall1', room: 'hall', space: 'hall', at: [3.55, 2, 1.25], yaw: 200, level: -12 },
      { id: 'day1', room: 'day', space: 'day', at: [2.75, 2.42, 6.3], yaw: 72, level: -22 },
      { id: 'bedroom1', room: 'bedroom', space: 'bedroom', at: [7.55, 2.4, 3.42], yaw: 62, level: -22 },
      { id: 'bathroom1', room: 'bathroom', space: 'bathroom', at: [5.62, 2.32, 1.5], yaw: -58, tallYaw: -62, level: -34 },
      { id: 'bedroom2', room: 'bedroom2', space: 'bedroom2', at: [6.45, 2.4, 7.25], yaw: 105, level: -26 },
      { id: 'bathroom2', room: 'bathroom2', space: 'bathroom2', at: [8.75, 2.34, 1.28], yaw: -72, tallYaw: -88, level: -30 },
      { id: 'balcony1', room: 'balcony', space: 'balcony', at: [9.78, 1.5, 7.62], yaw: -52, level: -8 },
    ],
    // Through the doors. The second bathroom is reached from the main bedroom, the balcony from the second one.
    doors: [
      { from: 'hall1', to: 'bathroom1', way: [[4.25, 1.75, 1.36], [4.63, 1.65, 1.36], [5.1, 1.85, 1.38]] },
      { from: 'hall1', to: 'day1', way: [[3.8, 1.8, 2.2], [3.75, 1.85, 3.3], [3.55, 2.1, 4.6]] },
      { from: 'day1', to: 'bedroom1', way: [[3.6, 1.95, 5.4], [4.7, 1.75, 4.82], [5.24, 1.65, 4.5], [5.28, 1.7, 3.8], [6.1, 2, 3.45]] },
      { from: 'day1', to: 'bedroom2', way: [[3.6, 1.95, 5.4], [4.7, 1.75, 4.82], [5.24, 1.65, 5.2], [5.28, 1.7, 5.9], [5.6, 1.95, 6.6]] },
      { from: 'bedroom1', to: 'bathroom2', way: [[8.4, 1.95, 2.95], [8.95, 1.7, 2.5], [8.95, 1.65, 2.1], [8.9, 1.9, 1.7]] },
      { from: 'bedroom2', to: 'balcony1', way: [[7.7, 1.95, 7.35], [8.6, 1.7, 7.42], [9.05, 1.6, 7.42]] },
    ],
  },
  // The 144.9 m² home on the fourth floor, in the numbers of data/plans/4C.json.
  '4C': {
    folder: '4c',
    rim: 16,
    fov: 70,
    own: true,
    map: [-0.15, -0.15, 10.28, 14.01],
    points: [
      { id: 'entry1', room: 'entry', space: 'entry', at: [4.86, 2, 8.1], yaw: -68, tallYaw: -84, level: -12 },
      { id: 'hall1', room: 'hall', space: 'hall', at: [5.15, 2, 5.28], yaw: 236, level: -12 },
      { id: 'day1', room: 'day', space: 'day', at: [4.12, 2.42, 2.72], yaw: 176, level: -22 },
      { id: 'bedroom1', room: 'bedroom', space: 'bedroom', at: [3.3, 2.4, 11.3], yaw: 90, level: -26 },
      { id: 'bathroom1', room: 'bathroom', space: 'bathroom', at: [2.1, 2.32, 9.24], yaw: -66, tallYaw: -92, level: -44 },
      { id: 'balcony1', room: 'balcony', space: 'balcony', at: [0.66, 1.5, 2.7], yaw: -108, level: -10 },
      { id: 'bedroom2', room: 'bedroom2', space: 'bedroom2', at: [7.9, 2.4, 3.55], yaw: -48, level: -24 },
      { id: 'bedroom3', room: 'bedroom3', space: 'bedroom3', at: [1.95, 2.4, 6.95], yaw: -90, level: -26 },
      { id: 'bathroom2', room: 'bathroom2', space: 'bathroom2', at: [7.35, 2.32, 7.28], yaw: -88, level: -40 },
      { id: 'balcony2', room: 'balcony2', space: 'balcony2', at: [0.66, 1.5, 12.34], yaw: 122, level: -18 },
    ],
    // Through the doors. The main bedroom has its own bathroom and balcony.
    doors: [
      { from: 'entry1', to: 'hall1', way: [[4.88, 1.95, 6.7]] },
      { from: 'hall1', to: 'day1', way: [[4.8, 2.05, 4.45]] },
      { from: 'hall1', to: 'bedroom2', way: [[6.3, 1.75, 4.92], [6.98, 1.65, 4.86], [7.45, 1.95, 4.45]] },
      { from: 'entry1', to: 'bathroom2', way: [[5.05, 1.75, 7.65], [5.7, 1.65, 7.42], [6.4, 1.9, 7.32]] },
      { from: 'entry1', to: 'bedroom3', way: [[4.6, 1.75, 7.75], [4, 1.65, 7.66], [3.2, 1.9, 7.4]] },
      { from: 'entry1', to: 'bedroom1', way: [[4.75, 1.75, 9.2], [4.6, 1.65, 9.96], [4.25, 1.95, 10.6]] },
      { from: 'bedroom1', to: 'bathroom1', way: [[3.28, 1.8, 10.5], [3.26, 1.65, 9.96], [2.9, 1.9, 9.5]] },
      { from: 'bedroom1', to: 'balcony2', way: [[2.4, 1.95, 11.7], [1.43, 1.62, 12.3]] },
      { from: 'day1', to: 'balcony1', way: [[2.9, 2, 2.75], [1.43, 1.62, 2.7]] },
    ],
  },
  // The 68.3 m² home on the fifth floor, in the numbers of data/plans/5A.json.
  '5A': {
    folder: '5a',
    rim: 16,
    fov: 70,
    own: true,
    map: [-0.15, -0.15, 12.55, 6.55],
    points: [
      { id: 'hall1', room: 'hall', space: 'hall', at: [4.42, 2.15, 0.98], yaw: 84, tallYaw: 90, level: -18 },
      { id: 'day1', room: 'day', space: 'day', at: [8.15, 2.4, 2.35], yaw: 180, level: -20 },
      { id: 'bedroom1', room: 'bedroom', space: 'bedroom', at: [2.62, 2.38, 2.6], yaw: 185, level: -22 },
      { id: 'bathroom1', room: 'bathroom', space: 'bathroom', at: [4.52, 2.25, 2.44], yaw: 160, level: -26 },
      { id: 'storage1', room: 'storage', space: 'storage', at: [4.94, 1.86, 4.19], yaw: 168, tallYaw: 172, level: -20 },
      { id: 'balcony1', room: 'balcony', space: 'balcony', at: [8.05, 1.5, 5.75], yaw: 12 },
    ],
    // Through the doors, and past the lamp over the table.
    doors: [
      { from: 'hall1', to: 'day1', way: [[5.3, 1.85, 0.95], [6.4, 2, 1.4]] },
      { from: 'hall1', to: 'bedroom1', way: [[3.5, 1.65, 0.75], [2.85, 1.85, 1.3]] },
      { from: 'hall1', to: 'bathroom1', way: [[4.36, 1.65, 1.5], [4.32, 1.7, 1.95]] },
      { from: 'day1', to: 'storage1', way: [[6.1, 1.95, 4.15], [5.4, 1.85, 4.25]] },
      { from: 'day1', to: 'balcony1', way: [[8.5, 1.75, 4.2], [8.45, 1.55, 5.1]] },
    ],
  },
  // The 115.2 m² home on the fifth floor, in the numbers of data/plans/5B.json.
  '5B': {
    folder: '5b',
    rim: 16,
    fov: 70,
    own: true,
    map: [-0.15, -0.15, 8.36, 12.01],
    points: [
      { id: 'hall1', room: 'hall', space: 'hall', at: [3.02, 2.2, 5.72], yaw: 195, level: -16 },
      { id: 'day1', room: 'day', space: 'day', at: [3.55, 2.4, 9.25], yaw: -20, level: -20 },
      { id: 'bedroom1', room: 'bedroom', space: 'bedroom', at: [5.75, 2.4, 2.15], yaw: 65, level: -24 },
      { id: 'bathroom1', room: 'bathroom', space: 'bathroom', at: [2.05, 2.25, 1.18], yaw: 180, level: -24 },
      { id: 'bedroom2', room: 'bedroom2', space: 'bedroom2', at: [5.35, 2.38, 5.88], yaw: 150, level: -22 },
      { id: 'bathroom2', room: 'bathroom2', space: 'bathroom2', at: [1.32, 2.25, 3.72], yaw: 212, tallYaw: 215, level: -30 },
      { id: 'balcony1', room: 'balcony', space: 'balcony', at: [7.5, 1.55, 10.2], yaw: -70 },
    ],
    // Through the doors. The bathroom with the shower belongs to the first bedroom.
    doors: [
      { from: 'hall1', to: 'day1', way: [[3.17, 2, 6.9], [3.25, 2.1, 8.1]] },
      { from: 'hall1', to: 'bedroom1', way: [[3.13, 1.7, 4.55], [3.13, 1.65, 3.9], [3.6, 1.95, 3.2]] },
      { from: 'hall1', to: 'bedroom2', way: [[3.3, 1.7, 5.85], [3.86, 1.65, 5.88], [4.5, 1.9, 5.88]] },
      { from: 'hall1', to: 'bathroom2', way: [[1.9, 1.85, 5.75], [1.36, 1.7, 5.4], [1.36, 1.65, 4.9]] },
      { from: 'bedroom1', to: 'bathroom1', way: [[3.6, 1.95, 2.9], [3.1, 1.65, 2.3], [3.05, 1.75, 1.6]] },
      { from: 'day1', to: 'balcony1', way: [[6.2, 1.75, 9], [7.2, 1.6, 9]] },
    ],
  },
  // The 145.8 m² home on the fifth floor, in the numbers of data/plans/5C.json.
  '5C': {
    folder: '5c',
    rim: 16,
    fov: 70,
    own: true,
    map: [-0.15, -0.15, 10.48, 13.81],
    points: [
      { id: 'entry1', room: 'entry', space: 'entry', at: [8.95, 2.15, 12.36], yaw: 178, level: -16 },
      { id: 'day1', room: 'day', space: 'day', at: [4.75, 2.42, 10.75], yaw: 130, level: -20 },
      { id: 'hall1', room: 'hall', space: 'hall', at: [4.22, 2.15, 7.6], yaw: 90, level: -14 },
      { id: 'bedroom1', room: 'bedroom', space: 'bedroom', at: [6.3, 2.4, 4.35], yaw: 0, level: -22 },
      { id: 'bathroom1', room: 'bathroom', space: 'bathroom', at: [6.4, 2.25, 7.32], yaw: 62, tallYaw: 22, level: -32 },
      { id: 'bedroom2', room: 'bedroom2', space: 'bedroom2', at: [2.6, 2.4, 4.75], yaw: 180, level: -22 },
      { id: 'bedroom3', room: 'bedroom3', space: 'bedroom3', at: [2.1, 2.4, 8.4], yaw: 200, tallYaw: 184, level: -24 },
      { id: 'bathroom2', room: 'bathroom2', space: 'bathroom2', at: [9.02, 2.25, 9.35], yaw: -60, level: -26 },
      { id: 'veranda1', room: 'balcony', space: 'balcony', at: [4.75, 1.6, 1.15], yaw: 165 },
    ],
    // Through the doors. The main bedroom has its own bathroom, and both big bedrooms open to the veranda.
    doors: [
      { from: 'entry1', to: 'day1', way: [[7.9, 2.05, 12.25], [6.9, 2.05, 11.2]] },
      { from: 'entry1', to: 'bathroom2', way: [[8.94, 1.65, 11.75], [9, 1.8, 11]] },
      { from: 'day1', to: 'hall1', way: [[4.25, 2.05, 9.4]] },
      { from: 'hall1', to: 'bedroom1', way: [[4.3, 1.8, 6.2], [4.95, 1.65, 6.08], [5.6, 1.95, 5.6]] },
      { from: 'hall1', to: 'bedroom2', way: [[4.15, 1.8, 6.3], [3.55, 1.65, 6.19], [3, 1.95, 5.6]] },
      { from: 'hall1', to: 'bedroom3', way: [[4.15, 1.8, 8.7], [3.55, 1.65, 8.81], [2.8, 1.95, 8.6]] },
      { from: 'bedroom1', to: 'bathroom1', way: [[5.6, 1.95, 5.6], [5.46, 1.65, 6.5], [5.55, 1.8, 7.1]] },
      { from: 'bedroom1', to: 'veranda1', way: [[6.9, 1.75, 3], [6.9, 1.65, 2.2]] },
      { from: 'bedroom2', to: 'veranda1', way: [[2.46, 1.75, 3.2], [2.46, 1.65, 2.2]] },
    ],
  },
  // The 70.5 m² home on the sixth floor, in the numbers of data/plans/6A.json.
  '6A': {
    folder: '6a',
    rim: 16,
    fov: 70,
    own: true,
    map: [-0.15, -0.15, 11.95, 7.05],
    points: [
      { id: 'hall1', room: 'hall', space: 'hall', at: [4.2, 2.15, 1.05], yaw: 8, level: -16 },
      { id: 'day1', room: 'day', space: 'day', at: [7.6, 2.4, 2.05], yaw: 20, level: -20 },
      { id: 'bedroom1', room: 'bedroom', space: 'bedroom', at: [2.45, 2.38, 2.95], yaw: 180, level: -22 },
      { id: 'bathroom1', room: 'bathroom', space: 'bathroom', at: [4.35, 2.25, 3.05], yaw: 160, level: -26 },
      { id: 'balcony1', room: 'balcony', space: 'balcony', at: [8.1, 1.5, 6.15], yaw: 12 },
    ],
    doors: [
      { from: 'hall1', to: 'day1', way: [[5.1, 1.95, 1.1], [6.3, 2.1, 1.5]] },
      { from: 'hall1', to: 'bedroom1', way: [[3.4, 1.65, 0.9], [2.85, 1.9, 1.5]] },
      { from: 'hall1', to: 'bathroom1', way: [[4.2, 1.7, 1.65], [4.2, 1.65, 2], [4.3, 1.9, 2.5]] },
      { from: 'day1', to: 'balcony1', way: [[7.95, 1.9, 4.2], [8.05, 1.6, 5.25]] },
    ],
  },
  // The 112.6 m² home on the sixth floor, in the numbers of data/plans/6B.json.
  '6B': {
    folder: '6b',
    rim: 16,
    fov: 70,
    own: true,
    map: [-0.15, -0.15, 12.34, 9.07],
    points: [
      { id: 'hall1', room: 'hall', space: 'hall', at: [7.6, 2.2, 2.51], yaw: 180, level: -14 },
      { id: 'day1', room: 'day', space: 'day', at: [2.8, 2.4, 3.55], yaw: 110, level: -20 },
      { id: 'bedroom1', room: 'bedroom', space: 'bedroom', at: [9.05, 2.4, 6.6], yaw: 200, level: -22 },
      { id: 'bathroom2', room: 'bathroom2', space: 'bathroom2', at: [11.05, 2.25, 3.52], yaw: 14, level: -36 },
      { id: 'bedroom2', room: 'bedroom2', space: 'bedroom2', at: [5.15, 2.38, 6], yaw: -25, tallYaw: -58, level: -22 },
      { id: 'bathroom1', room: 'bathroom', space: 'bathroom', at: [6.3, 2.25, 1.22], yaw: -50, level: -28 },
      { id: 'balcony1', room: 'balcony', space: 'balcony', at: [2.05, 1.55, 8.22], yaw: 42 },
    ],
    // Through the doors, past the open shelf at the living room. The main bedroom has its own bathroom.
    doors: [
      { from: 'hall1', to: 'day1', way: [[4.9, 2.05, 2.4], [3.8, 2.1, 2.45]] },
      { from: 'hall1', to: 'bathroom1', way: [[5.95, 1.75, 2.2], [5.77, 1.65, 1.83], [5.95, 1.85, 1.45]] },
      { from: 'hall1', to: 'bedroom2', way: [[5.4, 1.85, 2.7], [5.06, 1.65, 3.2], [5.1, 1.95, 4.2]] },
      { from: 'hall1', to: 'bedroom1', way: [[9.35, 1.85, 2.65], [9.73, 1.65, 3.2], [9.4, 1.95, 4.2]] },
      { from: 'bedroom1', to: 'bathroom2', way: [[9.6, 1.95, 4.4], [10.05, 1.7, 4.05], [10.4, 1.65, 4.05], [10.7, 1.85, 3.9]] },
      { from: 'day1', to: 'balcony1', way: [[2.95, 1.9, 6], [2.8, 1.65, 7.5]] },
    ],
  },
  // The 143.7 m² home on the sixth floor, in the numbers of data/plans/6C.json.
  '6C': {
    folder: '6c',
    rim: 16,
    fov: 70,
    own: true,
    map: [-0.15, -0.15, 13.3, 10.92],
    points: [
      { id: 'hall1', room: 'hall', space: 'hall', at: [7.35, 2.2, 5.52], yaw: 180, level: -14 },
      { id: 'kitchen1', room: 'kitchen', space: 'kitchen', at: [3.7, 2.4, 7.05], yaw: 96, level: -20 },
      { id: 'day1', room: 'living', space: 'day', at: [2.75, 2.4, 4.25], yaw: 200, level: -20 },
      { id: 'bedroom1', room: 'bedroom', space: 'bedroom', at: [10.6, 2.4, 3.55], yaw: -55, level: -22 },
      { id: 'bathroom2', room: 'bathroom2', space: 'bathroom2', at: [11.72, 2.25, 6.1], yaw: -40, level: -26 },
      { id: 'bedroom2', room: 'bedroom2', space: 'bedroom2', at: [5.95, 2.38, 3.75], yaw: -110, level: -22 },
      { id: 'bedroom3', room: 'bedroom3', space: 'bedroom3', at: [8.05, 2.38, 3.7], yaw: -70, level: -22 },
      { id: 'bathroom1', room: 'bathroom', space: 'bathroom', at: [9.1, 2.25, 6.78], yaw: 50, level: -26 },
      { id: 'balcony1', room: 'balcony', space: 'balcony', at: [2.2, 1.55, 1.05], yaw: -100 },
    ],
    // Through the doors; kitchen and living room are one open room. The main bedroom lies behind its own small corridor and has its own bathroom.
    doors: [
      { from: 'hall1', to: 'kitchen1', way: [[5.5, 2.05, 6.2]] },
      { from: 'kitchen1', to: 'day1', way: [[2.95, 2.2, 5.6]] },
      { from: 'hall1', to: 'bedroom2', way: [[6.65, 1.8, 5.3], [6.39, 1.65, 4.86], [6.3, 1.95, 4.3]] },
      { from: 'hall1', to: 'bedroom3', way: [[7.55, 1.8, 5.3], [7.63, 1.65, 4.86], [7.8, 1.95, 4.3]] },
      { from: 'hall1', to: 'bedroom1', way: [[8.2, 1.65, 5.47], [9.5, 1.9, 5.5], [10.4, 2.05, 4.7]] },
      { from: 'hall1', to: 'bathroom1', way: [[6.35, 1.85, 6.1], [6.2, 1.7, 6.7], [6.5, 1.65, 6.78], [7.3, 1.85, 6.85]] },
      { from: 'bedroom1', to: 'bathroom2', way: [[10.55, 1.9, 4.9], [11, 1.65, 5.32], [11.4, 1.75, 5.5]] },
      { from: 'day1', to: 'balcony1', way: [[2.75, 1.9, 2.4], [2.55, 1.65, 1.45]] },
    ],
  },
  // The 72.1 m² home on the seventh floor, in the numbers of data/plans/7A.json.
  '7A': {
    folder: '7a',
    rim: 16,
    fov: 70,
    own: true,
    map: [-0.15, -0.15, 13.05, 6.45],
    points: [
      { id: 'hall1', room: 'hall', space: 'hall', at: [0.98, 2.2, 1.1], yaw: 8, level: -14 },
      { id: 'day1', room: 'day', space: 'day', at: [5.6, 2.4, 2.45], yaw: 160, level: -20 },
      { id: 'bedroom1', room: 'bedroom', space: 'bedroom', at: [9.75, 2.4, 2.55], yaw: 8, level: -24 },
      { id: 'bathroom1', room: 'bathroom', space: 'bathroom', at: [1.02, 2.25, 3.1], yaw: 112, level: -26 },
      { id: 'balcony1', room: 'balcony', space: 'balcony', at: [8.95, 1.55, 5.98], yaw: 6 },
    ],
    // Through the doors; the balcony has a door to the living room too.
    doors: [
      { from: 'hall1', to: 'day1', way: [[1.7, 2.1, 1.12], [3.4, 2.15, 1.5]] },
      { from: 'hall1', to: 'bathroom1', way: [[0.88, 1.75, 1.6], [0.85, 1.65, 2.1], [0.92, 1.9, 2.6]] },
      { from: 'day1', to: 'bedroom1', way: [[7.95, 1.9, 2.3], [8.2, 1.7, 1.5], [8.6, 1.65, 1.32], [9.1, 1.9, 1.6]] },
      { from: 'day1', to: 'balcony1', way: [[7.3, 1.9, 4.1], [7.6, 1.65, 5.2], [8.0, 1.55, 5.85]] },
      { from: 'bedroom1', to: 'balcony1', way: [[9.6, 1.9, 4.3], [9.58, 1.65, 5.2]] },
    ],
  },
  // The 108.7 m² home on the seventh floor, in the numbers of data/plans/7B.json.
  '7B': {
    folder: '7b',
    rim: 16,
    fov: 70,
    own: true,
    map: [-0.15, -0.15, 8.38, 11.71],
    points: [
      { id: 'hall1', room: 'hall', space: 'hall', at: [5.1, 2.2, 6.72], yaw: 84, level: -14 },
      { id: 'day1', room: 'day', space: 'day', at: [4.45, 2.4, 8.72], yaw: 140, level: -20 },
      { id: 'bedroom1', room: 'bedroom', space: 'bedroom', at: [2.75, 2.4, 2.7], yaw: 226, level: -24 },
      { id: 'bathroom1', room: 'bathroom', space: 'bathroom', at: [6.55, 2.25, 2.42], yaw: 228, level: -26 },
      { id: 'bedroom2', room: 'bedroom2', space: 'bedroom2', at: [2.75, 2.4, 5.85], yaw: 226, level: -22 },
      { id: 'bathroom2', room: 'bathroom2', space: 'bathroom2', at: [7.0, 2.25, 5.22], yaw: 235, level: -26 },
      { id: 'balcony1', room: 'balcony', space: 'balcony', at: [0.7, 1.55, 9.72], yaw: -112 },
    ],
    // Through the doors. The first bedroom has its own bathroom behind the cupboards.
    doors: [
      { from: 'hall1', to: 'day1', way: [[4.95, 2.15, 7.6]] },
      { from: 'hall1', to: 'bedroom1', way: [[5.02, 1.8, 5.2], [5.05, 1.65, 3.95], [4.95, 1.8, 3.1], [3.8, 2.1, 2.7]] },
      { from: 'hall1', to: 'bedroom2', way: [[4.7, 1.75, 6.45], [4.37, 1.65, 6.37], [3.7, 1.95, 6.3]] },
      { from: 'hall1', to: 'bathroom2', way: [[6.4, 1.95, 6.75], [6.82, 1.65, 6.3], [6.84, 1.85, 5.8]] },
      { from: 'bedroom1', to: 'bathroom1', way: [[4.6, 1.95, 2.62], [5.7, 1.65, 2.52], [6.1, 1.85, 2.45]] },
      { from: 'day1', to: 'balcony1', way: [[2.9, 1.95, 8.7], [1.43, 1.65, 8.85], [0.8, 1.6, 9.2]] },
    ],
  },
  // The 122.8 m² home on the seventh floor, in the numbers of data/plans/7C.json.
  '7C': {
    folder: '7c',
    rim: 16,
    fov: 70,
    own: true,
    map: [-0.15, -0.15, 10.66, 11.26],
    points: [
      { id: 'entry1', room: 'entry', space: 'entry', at: [8.95, 2.1, 9.98], yaw: 165, level: -12 },
      { id: 'hall1', room: 'hall', space: 'hall', at: [4.215, 2.15, 4.4], yaw: 98, level: -14 },
      { id: 'day1', room: 'day', space: 'day', at: [4.75, 2.4, 8.35], yaw: 158, level: -20 },
      { id: 'bedroom1', room: 'bedroom', space: 'bedroom', at: [5.55, 2.35, 2.55], yaw: -24, level: -22 },
      { id: 'bathroom1', room: 'bathroom', space: 'bathroom', at: [5.95, 2.25, 4.62], yaw: 24, level: -24 },
      { id: 'bedroom2', room: 'bedroom2', space: 'bedroom2', at: [2.75, 2.35, 2.7], yaw: 205, level: -22 },
      { id: 'bedroom3', room: 'bedroom3', space: 'bedroom3', at: [2.55, 2.35, 5.75], yaw: 190, level: -22 },
      { id: 'bathroom2', room: 'bathroom2', space: 'bathroom2', at: [8.98, 2.25, 8.1], yaw: -52, level: -30 },
      { id: 'balcony1', room: 'balcony', space: 'balcony', at: [0.6, 1.58, 9.3], yaw: -142 },
    ],
    // Through the doors. The main bedroom has its own bathroom.
    doors: [
      { from: 'entry1', to: 'day1', way: [[7.6, 2, 9.4], [6.2, 2.1, 9.1]] },
      { from: 'entry1', to: 'bathroom2', way: [[8.95, 1.8, 9.65], [8.95, 1.65, 9.22], [8.95, 1.85, 8.8]] },
      { from: 'day1', to: 'hall1', way: [[4.72, 2.15, 7.3], [4.3, 2, 6.0]] },
      { from: 'day1', to: 'balcony1', way: [[2.9, 1.9, 8.4], [1.47, 1.65, 8.6], [0.9, 1.6, 8.9]] },
      { from: 'hall1', to: 'bedroom3', way: [[4.12, 1.85, 5.8], [3.57, 1.65, 6.2], [3.2, 1.85, 6.0]] },
      { from: 'hall1', to: 'bedroom2', way: [[4.12, 1.85, 3.75], [3.57, 1.65, 3.4], [3.1, 1.95, 3.2]] },
      { from: 'hall1', to: 'bedroom1', way: [[4.3, 1.85, 3.75], [4.86, 1.65, 3.4], [5.4, 1.95, 3.25]] },
      { from: 'bedroom1', to: 'bathroom1', way: [[5.5, 1.98, 3.15], [5.45, 1.65, 3.92], [5.5, 1.9, 4.3]] },
    ],
  },
  // The 79 m² home on the eighth floor, in the numbers of data/plans/8A.json.
  '8A': {
    folder: '8a',
    rim: 16,
    fov: 70,
    own: true,
    map: [-0.15, -0.15, 12.25, 7.45],
    points: [
      { id: 'hall1', room: 'hall', space: 'hall', at: [4.18, 2.15, 0.62], yaw: 84, level: -14 },
      { id: 'day1', room: 'day', space: 'day', at: [9.75, 2.4, 2.74], yaw: 176, level: -20 },
      { id: 'bedroom1', room: 'bedroom', space: 'bedroom', at: [2.62, 2.38, 2.35], yaw: 172, level: -22 },
      { id: 'bathroom1', room: 'bathroom', space: 'bathroom', at: [4.58, 2.25, 3.4], yaw: 145, level: -26 },
      { id: 'storage1', room: 'storage', space: 'storage', at: [3.92, 1.86, 2.2], yaw: 62, level: -22 },
      { id: 'balcony1', room: 'balcony', space: 'balcony', at: [8.67, 1.55, 6.95], yaw: 25 },
    ],
    // Through the doors; to the balcony through the middle pane.
    doors: [
      { from: 'hall1', to: 'day1', way: [[5, 2.1, 1.12], [6.6, 2.1, 1.8]] },
      { from: 'hall1', to: 'bedroom1', way: [[3.4, 1.65, 0.95], [2.8, 1.9, 1.45]] },
      { from: 'hall1', to: 'storage1', way: [[4.2, 1.8, 1.45], [4.18, 1.68, 2]] },
      { from: 'day1', to: 'bathroom1', way: [[6.3, 1.95, 3.25], [5, 1.65, 3.52]] },
      { from: 'day1', to: 'balcony1', way: [[9.35, 1.95, 4.4], [8.75, 1.65, 5.5]] },
    ],
  },
  // The 113.15 m² home on the eighth floor, in the numbers of data/plans/8B.json.
  '8B': {
    folder: '8b',
    rim: 16,
    fov: 70,
    own: true,
    map: [-0.15, -0.15, 8.28, 11.59],
    points: [
      { id: 'hall1', room: 'hall', space: 'hall', at: [5.45, 2.2, 6.25], yaw: 0, level: -14 },
      { id: 'day1', room: 'day', space: 'day', at: [4.55, 2.4, 2.7], yaw: -158, level: -20 },
      { id: 'bedroom1', room: 'bedroom', space: 'bedroom', at: [3.05, 2.4, 9.05], yaw: 135, level: -22 },
      { id: 'bathroom1', room: 'bathroom', space: 'bathroom', at: [5.75, 2.25, 10.2], yaw: 128, level: -34 },
      { id: 'bedroom2', room: 'bedroom2', space: 'bedroom2', at: [2.85, 2.4, 6.15], yaw: -122, level: -22 },
      { id: 'bathroom2', room: 'bathroom2', space: 'bathroom2', at: [6.95, 2.25, 7.95], yaw: 160, level: -26 },
      { id: 'balcony1', room: 'balcony', space: 'balcony', at: [0.66, 1.55, 3.1], yaw: -128 },
    ],
    // Through the doors. The first bedroom has its own bathroom.
    doors: [
      { from: 'hall1', to: 'day1', way: [[4.95, 2.15, 4.6]] },
      { from: 'hall1', to: 'bedroom1', way: [[4.96, 1.65, 6.91], [4.85, 1.9, 7.9]] },
      { from: 'hall1', to: 'bedroom2', way: [[4.95, 1.9, 5.35], [4.31, 1.65, 4.76], [3.5, 1.95, 4.9]] },
      { from: 'hall1', to: 'bathroom2', way: [[6.2, 1.95, 6.45], [6.74, 1.65, 6.91], [6.8, 1.9, 7.4]] },
      { from: 'bedroom1', to: 'bathroom1', way: [[4.72, 1.95, 9.0], [4.9, 1.65, 9.56], [5.02, 1.9, 9.95]] },
      { from: 'day1', to: 'balcony1', way: [[2.7, 1.95, 2.5], [1.39, 1.65, 2.4], [0.75, 1.6, 2.65]] },
    ],
  },
  // The 143.71 m² home on the eighth floor, in the numbers of data/plans/8C.json (the walls of 6C).
  '8C': {
    folder: '8c',
    rim: 16,
    fov: 70,
    own: true,
    map: [-0.15, -0.15, 13.3, 10.92],
    points: [
      { id: 'hall1', room: 'hall', space: 'hall', at: [7.35, 2.2, 5.44], yaw: 180, level: -14 },
      { id: 'kitchen1', room: 'kitchen', space: 'kitchen', at: [3.2, 2.4, 6.98], yaw: 96, level: -20 },
      { id: 'day1', room: 'living', space: 'day', at: [2.75, 2.4, 4.25], yaw: 200, level: -20 },
      { id: 'bedroom1', room: 'bedroom', space: 'bedroom', at: [10.6, 2.4, 3.55], yaw: -55, level: -22 },
      { id: 'bathroom2', room: 'bathroom2', space: 'bathroom2', at: [11.8, 2.25, 6.2], yaw: -50, level: -26 },
      { id: 'bedroom2', room: 'bedroom2', space: 'bedroom2', at: [5.95, 2.38, 3.75], yaw: -110, level: -22 },
      { id: 'bedroom3', room: 'bedroom3', space: 'bedroom3', at: [8.05, 2.38, 3.7], yaw: -70, level: -22 },
      { id: 'bathroom1', room: 'bathroom', space: 'bathroom', at: [8.02, 2.25, 6.74], yaw: 125, level: -26 },
      { id: 'balcony1', room: 'balcony', space: 'balcony', at: [2.2, 1.55, 1.05], yaw: -100 },
    ],
    // Through the doors; kitchen and living room are one open room. The main bedroom lies behind its own small corridor and has its own bathroom.
    doors: [
      { from: 'hall1', to: 'kitchen1', way: [[5.5, 2.05, 6.2]] },
      { from: 'kitchen1', to: 'day1', way: [[2.95, 2.2, 5.6]] },
      { from: 'hall1', to: 'bedroom2', way: [[6.65, 1.8, 5.3], [6.39, 1.65, 4.86], [6.3, 1.95, 4.3]] },
      { from: 'hall1', to: 'bedroom3', way: [[7.55, 1.8, 5.3], [7.63, 1.65, 4.86], [7.8, 1.95, 4.3]] },
      { from: 'hall1', to: 'bedroom1', way: [[8.2, 1.65, 5.47], [9.5, 1.9, 5.5], [10.4, 2.05, 4.7]] },
      { from: 'hall1', to: 'bathroom1', way: [[6.35, 1.85, 6.1], [6.2, 1.7, 6.7], [6.5, 1.65, 6.78], [7.1, 1.85, 6.8]] },
      { from: 'bedroom1', to: 'bathroom2', way: [[10.55, 1.9, 4.9], [11, 1.65, 5.32], [11.5, 1.75, 5.5]] },
      { from: 'day1', to: 'balcony1', way: [[2.7, 1.9, 2.4], [2.36, 1.65, 1.45]] },
    ],
  },
  // The 80.5 m² home on the ninth floor, in the numbers of data/plans/9A.json.
  '9A': {
    folder: '9a',
    rim: 16,
    fov: 70,
    own: true,
    map: [-0.15, -0.15, 12.25, 7.45],
    points: [
      { id: 'hall1', room: 'hall', space: 'hall', at: [4.14, 2.15, 0.95], yaw: 70, level: -14 },
      { id: 'day1', room: 'day', space: 'day', at: [9.42, 2.4, 2.62], yaw: 165, level: -20 },
      { id: 'bedroom1', room: 'bedroom', space: 'bedroom', at: [2.62, 2.38, 2.35], yaw: 165, level: -22 },
      { id: 'bathroom1', room: 'bathroom', space: 'bathroom', at: [4.4, 2.25, 3.35], yaw: 130, level: -26 },
      { id: 'balcony1', room: 'balcony', space: 'balcony', at: [8.64, 1.55, 6.95], yaw: 25 },
    ],
    // Through the doors; to the balcony through the middle pane.
    doors: [
      { from: 'hall1', to: 'day1', way: [[4.9, 2, 1.1], [6.4, 2.1, 1.1]] },
      { from: 'hall1', to: 'bedroom1', way: [[3.4, 1.65, 0.92], [2.8, 1.9, 1.45]] },
      { from: 'hall1', to: 'bathroom1', way: [[4.16, 1.65, 2.05], [4.16, 1.7, 2.6]] },
      { from: 'day1', to: 'balcony1', way: [[9.35, 1.95, 4.2], [9, 1.65, 5.6]] },
    ],
  },
  // The 109.3 m² home on the ninth floor, in the numbers of data/plans/9B.json.
  '9B': {
    folder: '9b',
    rim: 16,
    fov: 70,
    own: true,
    map: [-0.15, -0.15, 10.37, 10.56],
    points: [
      { id: 'hall1', room: 'hall', space: 'hall', at: [3.05, 2.2, 5.95], yaw: 80, level: -14 },
      { id: 'day1', room: 'day', space: 'day', at: [7.3, 2.4, 4.15], yaw: -46, level: -22 },
      { id: 'bedroom1', room: 'bedroom', space: 'bedroom', at: [4.35, 2.4, 3.2], yaw: -60, level: -22 },
      { id: 'bathroom1', room: 'bathroom', space: 'bathroom', at: [1.2, 2.25, 6.3], yaw: 158, level: -30 },
      { id: 'bedroom2', room: 'bedroom2', space: 'bedroom2', at: [2.55, 2.4, 3.3], yaw: -130, level: -22 },
      { id: 'bathroom2', room: 'bathroom2', space: 'bathroom2', at: [4.8, 2.25, 7.2], yaw: 60, level: -26 },
      { id: 'balcony1', room: 'balcony', space: 'balcony', at: [8.1, 1.55, 1.02], yaw: -110 },
    ],
    // Through the doors; to the balcony through the middle pane.
    doors: [
      { from: 'hall1', to: 'day1', way: [[4.7, 2, 5.45], [6.2, 2.1, 5.2]] },
      { from: 'hall1', to: 'bedroom1', way: [[3.8, 1.75, 5.2], [3.86, 1.75, 4.4]] },
      { from: 'hall1', to: 'bedroom2', way: [[2.7, 1.75, 5.2], [2.62, 1.75, 4.4]] },
      { from: 'hall1', to: 'bathroom1', way: [[2.35, 1.75, 5.92], [1.7, 1.75, 5.92]] },
      { from: 'hall1', to: 'bathroom2', way: [[4.2, 1.8, 5.5], [4.57, 1.7, 6.2]] },
      { from: 'day1', to: 'balcony1', way: [[7.8, 1.95, 2.7], [7.9, 1.65, 1.4]] },
    ],
  },
  // The 122.8 m² home on the ninth floor, with an office in the third bedroom, in the numbers of data/plans/9C.json.
  '9C': {
    folder: '9c',
    rim: 16,
    fov: 70,
    own: true,
    map: [-0.15, -0.15, 10.66, 11.26],
    points: [
      { id: 'entry1', room: 'entry', space: 'entry', at: [8.33, 2.05, 9.86], yaw: 20, tallYaw: 8, level: -12 },
      { id: 'hall1', room: 'hall', space: 'hall', at: [4.215, 2.15, 4.57], yaw: -90, level: -14 },
      { id: 'day1', room: 'day', space: 'day', at: [4.62, 2.25, 8.45], yaw: 170, level: -20 },
      { id: 'bedroom1', room: 'bedroom', space: 'bedroom', at: [5.36, 2.2, 2.35], yaw: -10, level: -18 },
      { id: 'bathroom1', room: 'bathroom', space: 'bathroom', at: [5.62, 2.12, 4.64], yaw: 4, level: -26 },
      { id: 'bedroom2', room: 'bedroom2', space: 'bedroom2', at: [2.62, 2.2, 2.75], yaw: 205, level: -22 },
      { id: 'office', room: 'office', space: 'office', at: [2.8, 2.2, 5.45], yaw: 160, level: -20 },
      { id: 'bathroom2', room: 'bathroom2', space: 'bathroom2', at: [9.13, 2.2, 8.32], yaw: -92, level: -28 },
      { id: 'balcony1', room: 'balcony', space: 'balcony', at: [0.62, 1.62, 9.42], yaw: -118, level: -14 },
    ],
    // Through the doors. The main bedroom has its own bathroom.
    doors: [
      { from: 'entry1', to: 'day1', way: [[7.4, 1.95, 9.55], [5.6, 2, 9.15]] },
      { from: 'entry1', to: 'bathroom2', way: [[8.8, 1.8, 9.65], [8.95, 1.65, 9.22], [9.05, 1.85, 8.8]] },
      { from: 'day1', to: 'hall1', way: [[4.3, 2.05, 7.3], [4.2, 1.95, 5.9]] },
      { from: 'day1', to: 'office', way: [[4.2, 1.95, 7], [3.95, 1.75, 6.4], [3.57, 1.65, 6.2], [3.2, 1.85, 5.95]] },
      { from: 'day1', to: 'balcony1', way: [[2.9, 1.8, 8.75], [1.6, 1.65, 9.1]] },
      { from: 'hall1', to: 'office', way: [[4.12, 1.85, 5.8], [3.57, 1.65, 6.2], [3.2, 1.85, 5.95]] },
      { from: 'hall1', to: 'bedroom2', way: [[4.12, 1.85, 3.75], [3.57, 1.65, 3.4], [2.6, 1.95, 3.35]] },
      { from: 'hall1', to: 'bedroom1', way: [[4.3, 1.85, 3.75], [4.86, 1.65, 3.4], [6, 1.98, 3.25]] },
      { from: 'bedroom1', to: 'bathroom1', way: [[6, 1.98, 3.15], [5.5, 1.7, 3.6], [5.45, 1.65, 3.92], [5.5, 1.9, 4.3]] },
    ],
  },
  // The penthouse, 513 m² with its terrace, in the numbers of data/plans/10A.json.
  '10A': {
    folder: '10a',
    rim: 16,
    fov: 70,
    own: true,
    map: [-0.15, -0.15, 28.65, 18.15],
    points: [
      { id: 'hall1', room: 'entry', space: 'entry', at: [14.48, 2.3, 4.75], yaw: -90, level: -16 },
      { id: 'day1', room: 'living', space: 'day', at: [12.75, 2.42, 7.45], yaw: 130, level: -18 },
      { id: 'day2', room: 'living', space: 'day', at: [10.45, 2.42, 11.55], yaw: -60, level: -18 },
      { id: 'day3', room: 'living', space: 'day', at: [14.65, 2.42, 12.35], yaw: -40, level: -18 },
      { id: 'day4', room: 'living', space: 'day', at: [18.75, 2.42, 9.6], yaw: 180, level: -18, way: [[16.4, 2.35, 8.3]] },
      { id: 'kitchen1', room: 'kitchen', space: 'kitchen', at: [11.95, 2.42, 5.3], yaw: -128, level: -22 },
      { id: 'kitchen2', room: 'kitchen', space: 'kitchen', at: [9.97, 2.42, 4.1], yaw: -60, level: -22 },
      { id: 'kitchen3', room: 'kitchen', space: 'kitchen', at: [9.97, 2.42, 1.35], yaw: 50, level: -22 },
      { id: 'kitchen4', room: 'kitchen', space: 'kitchen', at: [11.75, 2.42, 1.25], yaw: 125, level: -22 },
      { id: 'bedroom1', room: 'bedroom', space: 'bedroom', at: [6.35, 2.42, 11.55], yaw: -155, level: -22 },
      { id: 'bathroom1', room: 'masterBath', space: 'masterBath', at: [4.3, 2.35, 3.55], yaw: -70, level: -28 },
      { id: 'wardrobe1', room: 'dressing', space: 'dressing', at: [7.27, 2.35, 5.55], yaw: -90, level: -22 },
      { id: 'office1', room: 'study', space: 'study', at: [18.45, 2.42, 4.55], yaw: -60, level: -20 },
      { id: 'corridor1', room: 'corridor', space: 'corridor', at: [20.89, 2.35, 10], yaw: -90, level: -12 },
      { id: 'corridor2', room: 'corridor', space: 'corridor', at: [20.89, 2.35, 3.3], yaw: 90, level: -12 },
      { id: 'bedroom2', room: 'bedroom2', space: 'bedroom2', at: [23.6, 2.42, 12.1], yaw: -50, level: -22 },
      { id: 'bathroom2', room: 'bathroom2', space: 'bathroom2', at: [27.5, 2.3, 11.4], yaw: -130, level: -28 },
      { id: 'bedroom3', room: 'bedroom3', space: 'bedroom3', at: [23.4, 2.42, 7.75], yaw: -40, level: -22 },
      { id: 'bathroom3', room: 'bathroom3', space: 'bathroom3', at: [27.55, 2.3, 7.25], yaw: -125, level: -28 },
      { id: 'bedroom4', room: 'bedroom4', space: 'bedroom4', at: [23.55, 2.42, 3.55], yaw: -40, level: -22 },
      { id: 'bathroom4', room: 'bathroom4', space: 'bathroom4', at: [27.5, 2.3, 2.8], yaw: -125, level: -28 },
      { id: 'balcony1', room: 'terrace', space: 'terrace', at: [8.1, 1.75, 15.75], yaw: 165, level: -10 },
      { id: 'balcony2', room: 'terrace', space: 'terrace', at: [1.75, 1.75, 9.2], yaw: 90, level: -10, way: [[1.7, 1.75, 14.9]] },
      { id: 'balcony3', room: 'terrace', space: 'terrace', at: [14.35, 1.75, 15], yaw: 20, level: -10 },
      { id: 'balcony4', room: 'terrace', space: 'terrace', at: [27.8, 1.75, 15.35], yaw: 172, level: -10 },
    ],
    // Through the doors; to the terrace through the tall windows. The way to the whirlpool goes around the corner of the house.
    doors: [
      { from: 'hall1', to: 'day1', way: [[14.2, 2.2, 5.95]] },
      { from: 'hall1', to: 'day4', way: [[15.1, 2.2, 6.05]] },
      { from: 'day1', to: 'kitchen1', way: [[12, 2.2, 6.1]] },
      { from: 'day1', to: 'bedroom1', way: [[9.4, 1.9, 7.9], [8.3, 1.8, 7.95], [7.4, 2.1, 9]] },
      { from: 'bedroom1', to: 'wardrobe1', way: [[7.5, 1.9, 7.3], [7.5, 1.75, 6.5]] },
      { from: 'wardrobe1', to: 'bathroom1', way: [[6.4, 1.85, 5.65], [5.4, 1.75, 5.7], [4.5, 1.85, 5.55]] },
      { from: 'day4', to: 'office1', way: [[18.2, 1.9, 7], [18.2, 1.8, 5.9]] },
      { from: 'day4', to: 'corridor1', way: [[20.1, 2.2, 9.95]] },
      { from: 'corridor1', to: 'bedroom2', way: [[20.95, 1.9, 11.4], [21.7, 1.75, 11.5], [22.5, 2, 11.7]] },
      { from: 'corridor1', to: 'bedroom3', way: [[20.95, 1.9, 7.1], [21.7, 1.75, 6.98], [22.5, 2, 7.2]] },
      { from: 'corridor2', to: 'bedroom4', way: [[20.95, 1.9, 2.5], [21.7, 1.75, 2.4], [22.5, 2, 2.8]] },
      { from: 'bedroom2', to: 'bathroom2', way: [[25.6, 1.9, 12.9], [26.5, 1.75, 12.9], [27.62, 1.8, 12.95]] },
      { from: 'bedroom3', to: 'bathroom3', way: [[25.6, 1.9, 8.35], [26.5, 1.75, 8.35], [27.62, 1.8, 8.4]] },
      { from: 'bedroom4', to: 'bathroom4', way: [[25.6, 1.9, 3.8], [26.5, 1.75, 3.8], [27.62, 1.8, 3.85]] },
      { from: 'day2', to: 'balcony1', way: [[10.65, 1.9, 13.3], [10.3, 1.65, 14.6]] },
      { from: 'day3', to: 'balcony3', way: [[14.49, 1.8, 13.7]] },
      { from: 'bedroom1', to: 'balcony1', way: [[7.2, 1.9, 13.2], [7.3, 1.65, 14.5]] },
    ],
  },
  // The bakery on the ground floor: made after its plan and the pictures of its rooms, in the numbers of data/plans/101.json.
  101: {
    folder: '101',
    sides: true,
    rim: 16,
    fov: 70,
    own: true,
    map: [-0.15, -0.15, 14.15, 10.15],
    points: [
      { id: 'hall1', room: 'salesHall', space: 'salesHall', at: [7, 2.45, 8.35], yaw: -90, level: -14 },
      { id: 'hall2', room: 'salesHall', space: 'salesHall', at: [3.35, 2.45, 7.8], yaw: -125, level: -18 },
      { id: 'hall3', room: 'salesHall', space: 'salesHall', at: [10.4, 2.45, 7.3], yaw: -150, level: -16 },
      { id: 'lab1', room: 'bakeryLab', space: 'bakeryLab', at: [4.43, 2.45, 3.05], yaw: -140, level: -22 },
      { id: 'store1', room: 'flourStore', space: 'flourStore', at: [9.85, 2.35, 2.75], yaw: -80, level: -22 },
      { id: 'wash1', room: 'wc', space: 'wc', at: [12.2, 2.25, 2.75], yaw: -55, level: -24 },
    ],
    // Over the counter, under its lamps, and through the doors behind it.
    doors: [
      { from: 'hall2', to: 'lab1', way: [[4.12, 2.05, 6], [4.2, 1.85, 5.1], [4.22, 1.85, 4.3]] },
      { from: 'hall3', to: 'store1', way: [[10.3, 2.1, 6], [9.8, 1.85, 5.1], [9.72, 1.8, 4.2]] },
      { from: 'hall3', to: 'wash1', way: [[12.2, 2.1, 5.9], [12.5, 1.85, 5], [12.52, 1.8, 4.2]] },
    ],
  },
  // The organic grocer, in the numbers of data/plans/102.json.
  102: {
    folder: '102',
    sides: true,
    rim: 16,
    fov: 70,
    own: true,
    map: [-0.15, -0.15, 16.16, 13.9],
    points: [
      { id: 'hall1', room: 'salesHall', space: 'salesHall', at: [8, 2.45, 10.9], yaw: -90, level: -16 },
      { id: 'hall2', room: 'salesHall', space: 'salesHall', at: [2.25, 2.45, 8.3], yaw: -90, level: -16 },
      { id: 'hall3', room: 'salesHall', space: 'salesHall', at: [14.15, 2.45, 8.6], yaw: -100, level: -16 },
      { id: 'store1', room: 'storage', space: 'storage', at: [3.66, 2.35, 2.55], yaw: -90, level: -22 },
      { id: 'cold1', room: 'coldRoom', space: 'coldRoom', at: [9.2, 2.25, 2.6], yaw: -90, level: -22 },
      { id: 'office1', room: 'shopOffice', space: 'office', at: [12.45, 2.25, 3.05], yaw: -90, level: -38 },
      { id: 'wash1', room: 'wc', space: 'wc', at: [14.85, 2.2, 2.75], yaw: -120, level: -22 },
    ],
    doors: [
      { from: 'hall2', to: 'store1', way: [[3.19, 2.2, 5.91], [3.7, 1.85, 4.96], [3.7, 1.8, 4.26]] },
      { from: 'hall1', to: 'cold1', way: [[8.79, 2.2, 5.91], [9.21, 1.85, 4.96], [9.21, 1.8, 4.26]] },
      { from: 'hall3', to: 'office1', way: [[13.08, 2.2, 5.91], [12.51, 1.85, 4.96], [12.51, 1.8, 4.26]] },
      { from: 'hall3', to: 'wash1', way: [[14.58, 2.2, 5.91], [14.81, 1.85, 4.96], [14.81, 1.8, 4.26]] },
    ],
  },
  // The pharmacy, in the numbers of data/plans/103.json.
  103: {
    folder: '103',
    sides: true,
    rim: 16,
    fov: 70,
    own: true,
    map: [-0.15, -0.15, 15.15, 10.15],
    points: [
      { id: 'hall1', room: 'salesHall', space: 'salesHall', at: [7.5, 2.45, 7.95], yaw: -90, level: -16 },
      { id: 'hall2', room: 'salesHall', space: 'salesHall', at: [1.7, 2.45, 7.3], yaw: -60, level: -16 },
      { id: 'hall3', room: 'salesHall', space: 'salesHall', at: [13.35, 2.45, 7.3], yaw: -120, level: -16 },
      { id: 'store1', room: 'medStore', space: 'medStore', at: [2.8, 2.35, 1.95], yaw: -90, level: -22 },
      { id: 'consult1', room: 'consult', space: 'consult', at: [7.75, 2.25, 1.95], yaw: -172, level: -36 },
      { id: 'lab1', room: 'lab', space: 'lab', at: [11.25, 2.3, 2], yaw: -128, level: -34 },
      { id: 'wash1', room: 'wc', space: 'wc', at: [14.05, 2.15, 1.8], yaw: -152, level: -36 },
    ],
    doors: [
      { from: 'hall2', to: 'store1', way: [[2.42, 2.2, 4.95], [2.8, 1.85, 4], [2.8, 1.8, 3.3]] },
      { from: 'hall1', to: 'consult1', way: [[7.44, 2.2, 4.95], [7.41, 1.85, 4], [7.41, 1.8, 3.3]] },
      { from: 'hall3', to: 'lab1', way: [[11.96, 2.2, 4.95], [11.21, 1.85, 4], [11.21, 1.8, 3.3]] },
      { from: 'hall3', to: 'wash1', way: [[13.71, 2.2, 4.95], [13.91, 1.85, 4], [13.91, 1.8, 3.3]] },
    ],
  },
  // The concept store, in the numbers of data/plans/104.json.
  104: {
    folder: '104',
    sides: true,
    rim: 16,
    fov: 70,
    own: true,
    map: [-0.15, -0.15, 16.15, 10.14],
    points: [
      { id: 'hall1', room: 'salesHall', space: 'salesHall', at: [8, 2.45, 7.6], yaw: -90, level: -16 },
      { id: 'hall2', room: 'salesHall', space: 'salesHall', at: [2.7, 2.45, 7.25], yaw: -100, level: -16 },
      { id: 'hall3', room: 'salesHall', space: 'salesHall', at: [13.1, 2.45, 7.25], yaw: -80, level: -16 },
      { id: 'store1', room: 'storage', space: 'storage', at: [3.2, 2.35, 1.85], yaw: -35, level: -24 },
      { id: 'fitting1', room: 'fitting', space: 'fitting', at: [8.2, 2.25, 2.05], yaw: -90, level: -26 },
      { id: 'office1', room: 'shopOffice', space: 'office', at: [11.9, 2.25, 1.95], yaw: -90, level: -44 },
      { id: 'wash1', room: 'wc', space: 'wc', at: [14.7, 2.15, 1.75], yaw: -42, level: -36 },
    ],
    doors: [
      { from: 'hall2', to: 'store1', way: [[3.03, 2.2, 4.63], [3.2, 1.85, 3.68], [3.2, 1.8, 2.98]] },
      { from: 'hall1', to: 'fitting1', way: [[8.13, 2.2, 4.63], [8.2, 1.85, 3.68], [8.2, 1.8, 2.98]] },
      { from: 'hall3', to: 'office1', way: [[12.32, 2.2, 4.63], [11.9, 1.85, 3.68], [11.9, 1.8, 2.98]] },
      { from: 'hall3', to: 'wash1', way: [[14.14, 2.2, 4.63], [14.7, 1.85, 3.68], [14.7, 1.8, 2.98]] },
    ],
  },
  // The coworking bistro, in the numbers of data/plans/105.json.
  105: {
    folder: '105',
    sides: true,
    rim: 16,
    fov: 70,
    own: true,
    map: [-0.15, -0.15, 17.15, 10.15],
    points: [
      { id: 'hall1', room: 'coworkHall', space: 'coworkHall', at: [8.5, 2.45, 7.4], yaw: -90, level: -16 },
      { id: 'hall2', room: 'coworkHall', space: 'coworkHall', at: [3.6, 2.45, 7.9], yaw: -90, level: -16 },
      { id: 'hall3', room: 'coworkHall', space: 'coworkHall', at: [13.4, 2.45, 7.3], yaw: -90, level: -16 },
      { id: 'kitchen1', room: 'pantry', space: 'pantry', at: [3.2, 2.35, 2.75], yaw: -90, level: -30 },
      { id: 'store1', room: 'storage', space: 'storage', at: [7.4, 2.3, 1.95], yaw: -90, level: -30 },
      { id: 'meeting1', room: 'meeting', space: 'meeting', at: [10.8, 2.35, 2.45], yaw: -62, level: -46 },
      { id: 'washf1', room: 'wcF', space: 'wcF', at: [13.98, 2.15, 1.95], yaw: -130, level: -34 },
      { id: 'washm1', room: 'wcM', space: 'wcM', at: [15.9, 2.15, 1.95], yaw: -130, level: -34 },
    ],
    doors: [
      { from: 'hall2', to: 'kitchen1', way: [[3.34, 2.2, 5.14], [3.2, 1.85, 4.2], [3.2, 1.8, 3.5]] },
      { from: 'hall1', to: 'store1', way: [[7.79, 2.2, 5.14], [7.4, 1.85, 4.2], [7.4, 1.8, 3.5]] },
      { from: 'hall1', to: 'meeting1', way: [[10, 2.2, 5.14], [10.8, 1.85, 4.2], [10.8, 1.8, 3.5]] },
      { from: 'hall3', to: 'washf1', way: [[13.76, 2.2, 5.14], [13.95, 1.85, 4.2], [13.95, 1.8, 3.5]] },
      { from: 'hall3', to: 'washm1', way: [[14.99, 2.2, 5.14], [15.85, 1.85, 4.2], [15.85, 1.8, 3.5]] },
    ],
  },
  // The Al Fresco bistro with its terrace, in the numbers of data/plans/106.json.
  106: {
    folder: '106',
    sides: true,
    rim: 16,
    fov: 70,
    own: true,
    map: [-0.15, -0.15, 15.16, 12.85],
    points: [
      { id: 'hall1', room: 'diningHall', space: 'diningHall', at: [7.5, 2.45, 7.25], yaw: -90, level: -16 },
      { id: 'hall2', room: 'diningHall', space: 'diningHall', at: [2.6, 2.45, 7.25], yaw: -80, level: -16 },
      { id: 'hall3', room: 'diningHall', space: 'diningHall', at: [12.45, 2.45, 7.25], yaw: -110, level: -16 },
      { id: 'kitchen1', room: 'pantry', space: 'pantry', at: [3.98, 2.35, 2.85], yaw: -90, level: -30 },
      { id: 'store1', room: 'storage', space: 'storage', at: [9.4, 2.3, 1.95], yaw: -90, level: -30 },
      { id: 'washf1', room: 'wcF', space: 'wcF', at: [11.98, 2.15, 1.95], yaw: -130, level: -34 },
      { id: 'washm1', room: 'wcM', space: 'wcM', at: [13.9, 2.15, 1.95], yaw: -130, level: -34 },
      { id: 'terrace1', room: 'terrace', space: 'terrace', at: [3.7, 2.3, 10.72], yaw: -60, level: -8 },
      { id: 'terrace2', room: 'terrace', space: 'terrace', at: [11.35, 2.3, 10.72], yaw: -120, level: -8 },
    ],
    doors: [
      { from: 'hall2', to: 'kitchen1', way: [[3.51, 2.2, 5.14], [4, 1.85, 4.2], [4, 1.8, 3.5]] },
      { from: 'hall1', to: 'store1', way: [[8.74, 2.2, 5.14], [9.4, 1.85, 4.2], [9.4, 1.8, 3.5]] },
      { from: 'hall3', to: 'washf1', way: [[12.12, 2.2, 5.14], [11.95, 1.85, 4.2], [11.95, 1.8, 3.5]] },
      { from: 'hall3', to: 'washm1', way: [[13.36, 2.2, 5.14], [13.86, 1.85, 4.2], [13.86, 1.8, 3.5]] },
      { from: 'hall1', to: 'terrace1', way: [[7.5, 2, 8.2], [7.5, 1.8, 8.9], [6.55, 1.9, 9.8]] },
      { from: 'hall1', to: 'terrace2', way: [[7.5, 2, 8.2], [7.5, 1.8, 8.9], [8.46, 1.9, 9.8]] },
    ],
  },
}

/** The tour of a unit, if it has one, and the rooms it shows in the order of its points. */
export const tourOf = (unit) => TOURS[unit.id] ?? TOURS[unit.type]
export const tourRooms = (tour) => [...new Set(tour.points.map((p) => p.room))]
