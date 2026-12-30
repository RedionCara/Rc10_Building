// The pictures of the building all round, made by renders/building-360-source.
//   <ring>/<number>.webp        960 wide, used while the building turns
//   <ring>/half/<number>.webp   the same, halfway to the next one
//   <ring>/sharp/<number>.webp  1600 wide, shown when it stands still
//   <ring>/far.bin, <ring>/half/far.bin  how far away everything is on them (see components/hero/between.js)
//   rise/<number>/<step>.webp   960 wide, the climb from the street to above, for some of the numbers
// Loaded on demand (see components/hero/useTurntable.js), so the page does not wait for them.
const files = import.meta.glob('../assets/building/**/*.webp', { eager: true, import: 'default' })

const number = (frame) => String(frame).padStart(2, '0')
export const smallPicture = (ring, frame) => files[`../assets/building/${ring}/${frame % 1 ? 'half/' : ''}${number(Math.floor(frame))}.webp`]
export const risePicture = (frame, step) => files[`../assets/building/rise/${number(frame)}/${number(step)}.webp`]
export const sharpPicture = (ring, frame) => files[`../assets/building/${ring}/sharp/${number(frame)}.webp`]
const far = import.meta.glob('../assets/building/**/far.bin', { eager: true, import: 'default', query: '?url' })
export const distances = (ring, kind) => far[`../assets/building/${ring}/${kind === 'half' ? 'half/' : ''}far.bin`]
