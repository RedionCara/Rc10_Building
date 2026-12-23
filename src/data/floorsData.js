// All floor and unit data. PLACEHOLDER areas, prices and statuses: edit the
// rows below with the real figures. Nothing else needs to change.
//
// type:   'office' | '1+1' | '2+1' | '3+1' | 'penthouse'
// area:   m²            price: €            status: 'available' | 'reserved'

const unit = (id, type, area, price, status = 'available') => ({ id, type, area, price, status })

export const FLOORS = [
  { level: 10, use: 'penthouse', units: [
    unit('10A', 'penthouse', 210, 420000),
    unit('10B', 'penthouse', 185, 365000, 'reserved'),
  ] },
  { level: 9, use: 'residential', units: [
    unit('9A', '1+1', 62, 98000),
    unit('9B', '2+1', 95, 150000, 'reserved'),
    unit('9C', '3+1', 125, 196000),
  ] },
  { level: 8, use: 'residential', units: [
    unit('8A', '1+1', 62, 96000, 'reserved'),
    unit('8B', '2+1', 95, 147000),
    unit('8C', '3+1', 125, 192000),
  ] },
  { level: 7, use: 'residential', units: [
    unit('7A', '1+1', 62, 94000),
    unit('7B', '2+1', 95, 144000),
    unit('7C', '3+1', 125, 188000, 'reserved'),
  ] },
  { level: 6, use: 'residential', units: [
    unit('6A', '1+1', 62, 92000),
    unit('6B', '2+1', 92, 141000),
    unit('6C', '3+1', 125, 184000),
  ] },
  { level: 5, use: 'residential', units: [
    unit('5A', '1+1', 62, 90000, 'reserved'),
    unit('5B', '2+1', 95, 138000),
    unit('5C', '3+1', 125, 181000),
  ] },
  { level: 4, use: 'residential', units: [
    unit('4A', '1+1', 62, 88000),
    unit('4B', '2+1', 95, 135000),
    unit('4C', '3+1', 125, 178000),
  ] },
  { level: 3, use: 'residential', units: [
    unit('3A', '1+1', 62, 86000),
    unit('3B', '2+1', 95, 132000, 'reserved'),
    unit('3C', '3+1', 125, 175000),
  ] },
  { level: 2, use: 'officeGym', units: [
    unit('2A', 'office', 240, 408000),
  ] },
  { level: 1, use: 'officeGym', units: [
    unit('1A', 'office', 180, 315000),
    unit('1B', 'office', 320, 544000, 'reserved'),
  ] },
]

export const TYPE_FILTERS = ['all', '1+1', '2+1', '3+1', 'penthouse', 'office']

export const ALL_UNITS = FLOORS.flatMap((floor) => floor.units.map((u) => ({ ...u, level: floor.level })))

export const findUnit = (id) => ALL_UNITS.find((u) => u.id === id)
export const getFloor = (level) => FLOORS.find((f) => f.level === level)
export const matchesFilter = (u, filter) => filter === 'all' || u.type === filter
