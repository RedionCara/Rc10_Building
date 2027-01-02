// The doors of the shops, seen from the pavement. Made by renders/building-360-source (w9).
//   assets/entrance/<shop>/<step>.webp       1280 wide, the flight from the street view to the door, evenly spaced in time
//   assets/entrance/<shop>/view-<size>.webp  the picture all round in front of the door: six cube faces in a 3 × 2 sheet,
//                                            +x -x +y / -y +z -z, each with a rim of 1/96 of its size
// `frame` is the picture of the turning building where the flight starts. `look` is where the camera
// looks when it arrives (x right, y up, z back), `tan` half the height of that view, `focus` the part of
// its width that stays in the middle of a narrow screen.
const files = import.meta.glob('../assets/entrance/**/*.webp', { eager: true, import: 'default', query: '?url' })

/** Steps of a flight. The first and the last picture belong to the building and to the door. */
export const FLIGHT_STEPS = 192
export const VIEW_SIZES = { small: 1152, large: 1920 }

const ENTRANCES = {
  101: { frame: 3, look: [-1.35, 0.83, -8.2], tan: 0.56, focus: 0.55 },
  102: { frame: 87, look: [0.7, 0.83, -8.2], tan: 0.56, focus: 0.49 },
  103: { frame: 66, look: [-6.75, 0.73, 1.15], tan: 0.62, focus: 0.51 },
  104: { frame: 70, look: [-6.75, 0.73, 1.1], tan: 0.62, focus: 0.51 },
  105: { frame: 24, look: [6.75, 0.73, 1], tan: 0.62, focus: 0.49 },
  106: { frame: 20, look: [7.1, 0.73, 0.2], tan: 0.62, focus: 0.48 },
}

export const entranceOf = (id) => ENTRANCES[id] ?? null
export const flightPicture = (id, step) => files[`../assets/entrance/${id}/${String(step).padStart(3, '0')}.webp`]
export const viewPicture = (id, size) => files[`../assets/entrance/${id}/view-${size}.webp`]
