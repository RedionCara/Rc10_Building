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
}

/** The tour of a unit, if it has one, and the rooms it shows in the order of its points. */
export const tourOf = (unit) => TOURS[unit.id] ?? TOURS[unit.type]
export const tourRooms = (tour) => [...new Set(tour.points.map((p) => p.room))]
