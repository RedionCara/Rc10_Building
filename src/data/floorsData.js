// Floors and units. PLACEHOLDER prices and statuses: edit the rows below with the
// real figures. Areas, types and plans come from nexus12Manifest.js.
//
// price: €            status: 'available' | 'reserved'
import { findSpace } from './nexus12Manifest'

const unit = (id, price, status = 'available') => {
  const { category, type, area, derivedZoneMapping } = findSpace(id)
  return { id, category, type, area, side: derivedZoneMapping.side, price, status }
}
// Businesses are let, not sold: no price or status is known for them yet.
const shop = (id) => unit(id, null, null)

export const FLOORS = [
  { level: 10, use: 'penthouse', units: [
    unit('10A', 420000),
  ] },
  { level: 9, use: 'residential', units: [
    unit('9A', 98000),
    unit('9B', 150000, 'reserved'),
    unit('9C', 196000),
  ] },
  { level: 8, use: 'residential', units: [
    unit('8A', 96000, 'reserved'),
    unit('8B', 147000),
    unit('8C', 192000),
  ] },
  { level: 7, use: 'residential', units: [
    unit('7A', 94000),
    unit('7B', 144000),
    unit('7C', 188000, 'reserved'),
  ] },
  { level: 6, use: 'residential', units: [
    unit('6A', 92000),
    unit('6B', 141000),
    unit('6C', 184000),
  ] },
  { level: 5, use: 'residential', units: [
    unit('5A', 90000, 'reserved'),
    unit('5B', 138000),
    unit('5C', 181000),
  ] },
  { level: 4, use: 'residential', units: [
    unit('4A', 88000),
    unit('4B', 135000),
    unit('4C', 178000),
  ] },
  { level: 3, use: 'residential', units: [
    unit('3A', 86000),
    unit('3B', 132000, 'reserved'),
    unit('3C', 175000),
  ] },
  { level: 2, use: 'officeGym', units: [
    unit('2A', 408000),
  ] },
  { level: 1, use: 'officeGym', units: [
    unit('1A', 315000),
    unit('1B', 544000, 'reserved'),
  ] },
  { level: 0, use: 'retail', units: ['101', '102', '103', '104', '105', '106'].map(shop) },
]

export const TYPE_FILTERS = ['all', '1+1', '2+1', '3+1', 'penthouse', 'office', 'retail']

export const ALL_UNITS = FLOORS.flatMap((floor) => floor.units.map((u) => ({ ...u, level: floor.level })))

export const findUnit = (id) => ALL_UNITS.find((u) => u.id === id)
export const getFloor = (level) => FLOORS.find((f) => f.level === level)
export const matchesFilter = (u, filter) => filter === 'all' || u.type === filter
