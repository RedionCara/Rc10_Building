// Every space in the building and the plan it comes from. The rest of the site
// asks this file, so no component holds a path to a plan or a picture.
//
//   plan             drawing data in src/data/plans/<plan>.json (made by scripts/plans/build.py)
//   verifiedPlanRef  what the source picture in renders/mainBuilding really says
//   derivedZoneMapping  what no source confirms: where the space sits on its floor
//
// A new picture needs no code: save it as src/assets/renders/<id>/<view>.webp
// (see data/renders.js).
//
// This file must stay plain JavaScript: the scripts read it with Node.

export const SOURCE_FOLDER = 'renders/mainBuilding'

const drawing = (file, area) => ({ file, kind: 'drawing', area })
// `labelled` is the floor and block printed on the screenshot, which is not always the floor of its folder.
const screenshot = (file, area, floor, block, extra) => ({ file, kind: 'screenshot', area, labelled: { floor, block }, ...extra })

/**
 * Side of the tower, seen from the street corner in the Hero photo. Assumed: there is
 * no drawing of a whole floor, so nothing shows how the homes sit together.
 */
const zone = (side) => ({ side, confirmed: false, basis: 'No plan of the whole floor in the source folder. Placed by size: 1+1 left, 3+1 corner, 2+1 right.' })
const placedByLevel = (basis) => ({ side: null, confirmed: false, basis })

const SIDES = { '1+1': 'left', '3+1': 'corner', '2+1': 'right' }

const home = (id, type, verifiedPlanRef, plan = id) => ({
  id, category: 'residence', type, level: Number.parseInt(id, 10), area: verifiedPlanRef.area, plan, verifiedPlanRef, derivedZoneMapping: zone(SIDES[type]),
})
const shop = (id, file, area) => ({
  id, category: 'retail', type: 'retail', level: 0, area, plan: id, verifiedPlanRef: drawing(`bussineses/${file}.png`, area),
  derivedZoneMapping: placedByLevel('Numbered to match the shops already on the site, by use and area.'),
})

export const SPACES = [
  // Floors 3 to 9: one 1+1, one 2+1 and one 3+1 on each.
  home('3A', '1+1', drawing('3rdFloor/Ap1+1/2d.png', 63.3)),
  home('4A', '1+1', drawing('4thfloor/Ap1+1/apartament_1+1_65.6m2.png', 65.6)),
  home('5A', '1+1', drawing('5thFloor/Ap1+1/apartament_1+1_balancuar.png', 68.3)),
  home('6A', '1+1', drawing('6thFloor/Ap1+1/apartament_1+1_standard.png', 70.5)),
  home('7A', '1+1', drawing('7thFloor/Ap1+1/apartament_1+1_komod.png', 72.1)),
  home('8A', '1+1', drawing('8thfloor/Ap1+1/apartament_1+1_me_depo.png', 79)),
  home('9A', '1+1', drawing('9thfloor/Ap1+1/apartament_1+1_top.png', 80.5)),

  home('3B', '2+1', screenshot('3rdFloor/Ap2+1/2d.png', 114.04, 1, 'A')),
  home('4B', '2+1', screenshot('4thfloor/Ap2+1/Screenshot 2026-12-25 220818.png', 122.83, 1, 'A')),
  home('5B', '2+1', screenshot('5thFloor/Ap2+1/Screenshot 2026-12-25 220929.png', 115.19, 2, 'A')),
  home('6B', '2+1', screenshot('6thFloor/Ap2+1/Screenshot 2026-12-25 221016.png', 112.63, 2, 'A')),
  home('7B', '2+1', screenshot('7thFloor/Ap2+1/Screenshot 2026-12-25 221052.png', 108.7, 2, 'A')),
  home('8B', '2+1', screenshot('8thfloor/Ap2+1/Screenshot 2026-12-25 221130.png', 113.15, 5, 'A')),
  home('9B', '2+1', screenshot('9thfloor/Ap2+1/Screenshot 2026-12-25 221201.png', 109.28, 1, 'A')),

  home('3C', '3+1', screenshot('3rdFloor/Ap3+1/Screenshot 2026-12-25 220555.png', 149.11, 4, 'D')),
  home('4C', '3+1', screenshot('4thfloor/Ap3+1/Screenshot 2026-12-25 223335.png', 144.93, 2, 'A')),
  home('5C', '3+1', screenshot('5thFloor/Ap3+1/Screenshot 2026-12-25 223429.png', 145.78, 5, 'C')),
  home('6C', '3+1', screenshot('6thFloor/Ap3+1/Screenshot 2026-12-25 223502.png', 143.71, 7, 'C')),
  home('7C', '3+1', screenshot('7thFloor/Ap3+1/Screenshot 2026-12-25 223531.png', 122.83, 8, 'C')),
  // Floor 8 has the same drawing as floor 6; floor 9 has the walls of floor 7 and its own rooms.
  home('8C', '3+1', screenshot('8thfloor/Ap3+1/Screenshot 2026-12-25 223613.png', 143.71, 9, 'C', { sameAs: '6C' }), '6C'),
  home('9C', '3+1', screenshot('9thfloor/Ap3+1/2d.png', 122.83, 8, 'C')),

  // Floor 10: one penthouse. `inside` and `terrace` are printed on the plan.
  // The folder also holds a second one (Penthouse/penthouse_luksoz_2_4+1.png, 513 m²). Together they are
  // larger than a floor, so it is not on the site. Its drawing data is ready as src/data/plans/10B.json.
  {
    id: '10A', category: 'penthouse', type: 'penthouse', level: 10, area: 450, inside: 308, terrace: 142, plan: '10A',
    verifiedPlanRef: drawing('Penthouse/penthouse_luksoz_3+1.png', 450),
    derivedZoneMapping: placedByLevel('The only home on floor 10.'),
  },

  ...[
    ['1A', 1, 'zyra_1A_180', 180, 'left'],
    ['1B', 1, 'zyra_1B_320', 320, 'right'],
    ['2A', 2, 'zyra_2A_240', 240, 'left'],
  ].map(([id, level, file, area, side]) => ({
    id, category: 'office', type: 'office', level, area, plan: id,
    verifiedPlanRef: drawing(`offices&and gym/${file}.png`, area),
    derivedZoneMapping: { side, confirmed: false, basis: 'The plan shows no windows and no place on the floor.' },
  })),
  {
    id: 'gym', category: 'gym', type: 'gym', level: 2, area: 260, plan: 'gym',
    verifiedPlanRef: drawing('offices&and gym/palestra_260.png', 260),
    derivedZoneMapping: { side: 'right', confirmed: false, basis: 'Placed on floor 2 because 240 + 260 m² equals the 500 m² of floor 1.' },
  },

  // Ground floor.
  shop('101', 'dyqan_4_furre', 140),
  shop('102', 'kafene_130', 130),
  shop('103', 'dyqan_1_ushqimore_bio', 220),
  shop('104', 'dyqan_5_lulishte', 90),
  shop('105', 'dyqan_3_farmaci', 150),
  shop('106', 'dyqan_2_concept_store', 160),
  shop('107', 'bistro_coworking_170', 170),
  shop('108', 'bistro_al_fresco_190', 190),
]

/** Views of the whole building. `verified: false` means there is no picture of that side yet. */
export const EXTERIORS = [
  { id: 'exterior-front', angle: 'front', file: 'outsideView/sideview2.png', printed: '01. Front-right hero view', verified: true },
  { id: 'exterior-rear', angle: 'rear', file: 'outsideView/sideview1.png', printed: '02. Rear courtyard perspective', verified: true },
  { id: 'exterior-left', angle: 'left', file: 'outsideView/sideview3.png', printed: '03. Left flank street view', verified: true },
  { id: 'exterior-right', angle: 'right', file: null, printed: null, verified: false },
  { id: 'exterior-aerial', angle: 'aerial', file: 'outsideView/topview3.png', printed: '04. Aerial bird’s-eye view', verified: true },
]

const byId = new Map(SPACES.map((space) => [space.id, space]))
export const findSpace = (id) => byId.get(String(id))
export const spacesOnLevel = (level) => SPACES.filter((space) => space.level === level)
