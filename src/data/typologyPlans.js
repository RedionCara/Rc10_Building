// 3D plan for each unit type. `image` uses a rendered plan; `layout` is drawn by
// IsometricPlan. When a real render arrives, add it to assets/images and swap
// `layout` for `image` + `hotspots` (positions in % of the image).
//
// Layout units are roughly metres. floor: 'wood' | 'tile' | 'terrace' | 'carpet'
// `room` marks a clickable room; `photo` is what its preview shows.

const PHOTOS = {
  living: 'room-living',
  kitchen: 'room-kitchen',
  bedroom: 'room-bedroom',
  bathroom: 'room-bedroom',
  balcony: 'gym-terrace',
  workspace: 'offices-hero',
  meeting: 'offices-conference',
  lounge: 'offices-coworking',
}

export const roomPhoto = (room) => PHOTOS[room]

export const TYPOLOGY_PLANS = {
  '1+1': {
    width: 9,
    depth: 8,
    layout: [
      { room: 'living', x: 0, y: 0, w: 5.5, d: 4.5, floor: 'wood', furniture: 'living' },
      { room: 'kitchen', x: 5.5, y: 0, w: 3.5, d: 4.5, floor: 'tile', furniture: 'kitchen' },
      { room: 'bedroom', x: 0, y: 4.5, w: 5.5, d: 3.5, floor: 'carpet', furniture: 'bedroom' },
      { x: 5.5, y: 4.5, w: 3.5, d: 3.5, floor: 'tile', furniture: 'bath' },
      { room: 'balcony', x: 9, y: 0, w: 1.6, d: 4.5, floor: 'terrace', furniture: 'terrace' },
    ],
  },
  '2+1': {
    image: 'plan-isometric-2plus1',
    hotspots: [
      { room: 'living', left: 70, top: 47 },
      { room: 'kitchen', left: 57, top: 22 },
      { room: 'bathroom', left: 43, top: 17 },
      { room: 'bedroom', left: 45, top: 74 },
      { room: 'balcony', left: 84, top: 65 },
    ],
  },
  '3+1': {
    width: 13,
    depth: 9,
    layout: [
      { room: 'living', x: 0, y: 0, w: 6.5, d: 5, floor: 'wood', furniture: 'living' },
      { room: 'kitchen', x: 6.5, y: 0, w: 3.5, d: 5, floor: 'tile', furniture: 'kitchen' },
      { x: 10, y: 0, w: 3, d: 5, floor: 'tile', furniture: 'bath' },
      { room: 'bedroom', x: 0, y: 5, w: 5, d: 4, floor: 'carpet', furniture: 'bedroom' },
      { x: 5, y: 5, w: 4, d: 4, floor: 'carpet', furniture: 'bedroom' },
      { x: 9, y: 5, w: 4, d: 4, floor: 'carpet', furniture: 'bedroom' },
      { room: 'balcony', x: 13, y: 0, w: 1.7, d: 9, floor: 'terrace', furniture: 'terrace' },
    ],
  },
  penthouse: {
    width: 14,
    depth: 10,
    layout: [
      { room: 'living', x: 0, y: 0, w: 8, d: 6, floor: 'wood', furniture: 'living' },
      { room: 'kitchen', x: 8, y: 0, w: 6, d: 4, floor: 'tile', furniture: 'kitchen' },
      { x: 8, y: 4, w: 6, d: 2.5, floor: 'tile', furniture: 'bath' },
      { room: 'bedroom', x: 0, y: 6, w: 5.5, d: 4, floor: 'carpet', furniture: 'bedroom' },
      { x: 5.5, y: 6.5, w: 4, d: 3.5, floor: 'carpet', furniture: 'bedroom' },
      { x: 9.5, y: 6.5, w: 4.5, d: 3.5, floor: 'carpet', furniture: 'bedroom' },
      { room: 'balcony', x: 14, y: 0, w: 2.4, d: 12.2, floor: 'terrace', furniture: 'terrace' },
      { x: 0, y: 10, w: 14, d: 2.2, floor: 'terrace', furniture: 'terrace' },
    ],
  },
  office: {
    width: 14,
    depth: 9,
    layout: [
      { room: 'workspace', x: 0, y: 0, w: 8.5, d: 9, floor: 'carpet', furniture: 'desks' },
      { room: 'meeting', x: 8.5, y: 0, w: 5.5, d: 4.5, floor: 'wood', furniture: 'meeting' },
      { room: 'lounge', x: 8.5, y: 4.5, w: 5.5, d: 4.5, floor: 'wood', furniture: 'living' },
    ],
  },
}
