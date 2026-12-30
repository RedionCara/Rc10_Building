// The look of every kind of space, in one place. Grey, black, walnut and cream
// carry it; one or two accents per room bring the colour.
export const BLACK = '#1d1e21'
export const CHARCOAL = '#3a3c40'
export const CREAM = '#efe8dc'
export const WHITE = '#f7f5f1'
export const BRONZE = '#a77b52'

const HOMES = {
  '1+1': { sofa: '#8f9194', rug: '#d6d0c5', accents: ['#b5623c', '#33425a', CREAM], floor: 'oakFloor' },
  '2+1': { sofa: '#6f7377', rug: '#cbc7bf', accents: ['#6d7449', '#c08457', CREAM], floor: 'oakFloor' },
  '3+1': { sofa: '#55585d', rug: '#bfbcb6', accents: ['#2f4a69', '#b5623c', CREAM], floor: 'smokedFloor' },
  penthouse: { sofa: '#d9d0c2', rug: '#a9a59e', accents: ['#24473c', '#8c5a35', '#1d1e21'], floor: 'travertine', bedFloor: 'smokedFloor', stone: 'nero' },
}

const BEDS = {
  double: { head: '#b7a78f', cover: '#ece5d8', accents: ['#3f5848', '#8a8f7b', CREAM], rug: '#8d9088' },
  twin: { head: '#8296a8', cover: '#eceae5', accents: ['#5f7f9c', '#b98a5e', CREAM], rug: '#a9b3bb' },
  single: { head: '#c39a7a', cover: '#f0e8dc', accents: ['#b5623c', '#d3b48c', CREAM], rug: '#c9b49c' },
  master: { head: '#4c4a48', cover: '#efe9de', accents: ['#6b2f35', '#a77b52', CREAM], rug: '#8c8780' },
}

const WORK = {
  office: { sofa: '#6f7377', rug: '#8f9296', accents: ['#6d7449', '#c08457', '#2f4a69'], floor: 'carpet', floorTint: '#7d8186' },
  gym: { sofa: '#3a3c40', rug: '#55585d', accents: ['#c87a4a', '#6d7449', '#8f9194'], floor: 'slate' },
  101: { sofa: '#8f9194', accents: ['#c87a4a', '#33425a', CREAM], floor: 'travertine' },
  102: { sofa: '#24473c', accents: ['#24473c', '#c08457', CREAM], floor: 'smokedFloor' },
  103: { sofa: '#6d7449', accents: ['#6d7449', '#c87a4a', CREAM], floor: 'travertine' },
  104: { sofa: '#6d7449', accents: ['#b98a92', '#6d7449', CREAM], floor: 'greyTile' },
  105: { sofa: '#8296a8', accents: ['#5f7f9c', '#8f9194', WHITE], floor: 'travertine' },
  106: { sofa: '#55585d', accents: ['#1d1e21', '#c08457', CREAM], floor: 'greyTile', stone: 'nero' },
  107: { sofa: '#6f7377', accents: ['#2f4a69', '#c08457', CREAM], floor: 'oakFloor' },
  108: { sofa: '#6b2f35', accents: ['#6b2f35', '#c08457', CREAM], floor: 'smokedFloor', stone: 'nero' },
}

// Homes with their own pictures (see data/tours.js) take their colours from them.
const UNITS = {
  '3A': {
    sofa: '#5f6164', rug: '#cbc5bb', accents: ['#8a7564', '#6b5a4b', CREAM], floor: 'oakFloor', floorTint: '#c3cad6', bedFloor: 'travertine', hallFloor: 'greyTile',
    bed: { head: '#c7b39a', cover: '#e6dccd', accents: ['#978a7f', '#7d6c5e', CREAM], rug: '#b7a894' },
  },
  '3B': {
    sofa: '#7f7d7a', rug: '#d9cfbf', accents: ['#b87f50', '#5b3d2b', CREAM], floor: 'smokedFloor', bedFloor: 'oakFloor',
    beds: {
      bedroom1: { head: '#cbbda9', cover: '#f1ebe0', accents: ['#747757', '#e6dccd', CREAM], rug: '#c6b18e' },
      bedroom2: { head: '#3e6594', cover: '#a9b3c0', accents: ['#28344c', '#3a5e8c', CREAM], rug: '#3c5a7c' },
    },
  },
  '3C': {
    sofa: '#55585d', rug: '#d9d2c4', accents: ['#c8963c', '#b5573a', CREAM], floor: 'greyTile', bedFloor: 'oakFloor', hallFloor: 'oakFloor',
    beds: {
      bedroom1: { head: '#b3a797', cover: '#eee7da', accents: ['#8a7c6c', '#b5573a', CREAM], rug: '#d8d0c2' },
      bedroom2: { head: '#a99c8a', cover: '#b5573a', accents: ['#2b374d', '#4f6b4f', CREAM], rug: '#9aa58f' },
      bedroom3: { head: '#cfc5b4', cover: '#efe8da', accents: ['#3f5a48', '#b5573a', CREAM], rug: '#a8834f' },
    },
  },
  '4B': {
    sofa: '#c2b8ab', rug: '#cbbfab', accents: ['#a08f7b', '#bea594', CREAM], floor: 'oakFloor', floorTint: '#f0d9b4', bedFloor: 'oakFloor', hallFloor: 'greyTile',
    beds: {
      bedroom1: { head: '#b9a994', cover: '#efe6d8', accents: ['#a05c3b', '#a08f7b', CREAM], rug: '#cec3b4' },
      bedroom2: { head: '#b9a994', cover: '#efe6d8', accents: ['#9b8973', '#a08f7b', CREAM], rug: '#cec3b4' },
    },
  },
  '4C': {
    sofa: '#cbbba6', rug: '#cbb99f', accents: ['#94603f', '#8f7a68', CREAM], floor: 'oakFloor', floorTint: '#e6bd8c', bedFloor: 'oakFloor',
    beds: {
      bedroom1: { head: '#b9a792', cover: '#efe6d8', accents: ['#8f7a68', '#a69888', CREAM], rug: '#cdbfa9' },
      bedroom2: { head: '#b9a792', cover: '#efe6d8', accents: ['#94603f', '#8f7a68', CREAM], rug: '#c9b89f' },
      bedroom3: { head: '#b9a792', cover: '#efe6d8', accents: ['#8f7a68', '#a69888', CREAM], rug: '#cdbfa9' },
    },
  },
  '5A': {
    plants: false, sofa: '#cdbda6', rug: '#ddd0bd', accents: ['#a08a72', '#c9a45c', CREAM], chair: '#e6dccd', front: '#8a5f42', floor: 'oakFloor', floorTint: '#e0b48a', bedFloor: 'oakFloor', hallFloor: 'marble', wetFloor: 'marble', wetTint: '#ffffff',
    bed: { head: '#a89a88', cover: '#efe6d8', accents: ['#a08a72', '#c9b28f', CREAM], rug: '#cfc3b2' },
  },
  '5B': {
    plants: false, sofa: '#cfc5b5', rug: '#ddd5c7', accents: ['#6f8258', '#c9a679', CREAM], chair: '#f1eee8', front: '#ece6dc', floor: 'oakFloor', floorTint: '#f6e2bd', bedFloor: 'oakFloor',
    beds: {
      bedroom1: { head: '#c9a679', cover: '#e6dac7', accents: ['#a3ae8d', '#6f8258', CREAM], rug: '#ddd0bb' },
      bedroom2: { head: '#c9a679', cover: '#c9b79e', accents: ['#c9b79e', '#a08f7b', CREAM], rug: '#ddd5c7' },
    },
  },
  '5C': {
    plants: false, sofa: '#2b4570', rug: '#3f5f94', accents: ['#b88246', '#2b4570', CREAM], chair: '#2b4570', front: '#263e64', floor: 'oakFloor', floorTint: '#ecc794', bedFloor: 'oakFloor', wetFloor: 'marble', wetTint: '#ffffff',
    beds: {
      bedroom1: { head: '#2b4570', cover: '#f1ebe0', accents: ['#2b4570', '#2f4c7a', CREAM], rug: '#3f5f94' },
      bedroom2: { head: '#2b4570', cover: '#e4e2de', accents: ['#2b4570', '#2f4c7a', CREAM], rug: '#ddd5c7' },
      bedroom3: { head: '#2b4570', cover: '#34507c', accents: ['#b98d5e', '#2f4c7a', CREAM], rug: '#ddd5c7' },
    },
  },
  '9C': {
    sofa: '#1f3563', rug: '#33395a', accents: ['#681924', '#c9a45c', CREAM], chair: '#1f3563', front: '#1f4437', stone: 'nero', floor: 'smokedFloor', bedFloor: 'smokedFloor', wetFloor: 'nero', wetTint: '#9fb8ac',
    beds: {
      bedroom1: { head: '#681924', cover: '#74202b', accents: ['#c9a45c', '#681924', CREAM], rug: '#7a2f35' },
      bedroom2: { head: '#1f3563', cover: '#263f73', accents: ['#681924', '#c9a45c', CREAM], rug: '#33395a' },
    },
  },
}

export const styleOf = (space) => ({ rug: '#a9a59e', stone: 'marble', ...(UNITS[space.id] ?? HOMES[space.type] ?? WORK[space.id] ?? WORK[space.category]) })

const WET = /^(bath|wc|masterBath|changing)/
const OUTSIDE = /^(balcony|terrace|veranda)/
const SERVICE = /^(storage|pantry|server|archive|coldRoom|bakeryLab|flourStore|workshop|medStore|lab)$/
export const isWet = (room) => WET.test(room)
export const isOutside = (room) => OUTSIDE.test(room)
export const isBedroom = (room) => /^(bedroom|master$)/.test(room)

/** Floor of a room: [material, tint]. */
export function floorOf(room, space, style) {
  if (isOutside(room)) return ['travertine', '#ffffff']
  if (isWet(room)) return style.wetFloor ? [style.wetFloor, style.wetTint] : [space.category === 'penthouse' ? 'marble' : 'greyTile', '#ffffff']
  if (space.category === 'residence' || space.category === 'penthouse') {
    if (room === 'storage') return ['greyTile', '#ffffff']
    if (isBedroom(room) || room === 'dressing' || room === 'study') return [style.bedFloor ?? style.floor, '#ffffff']
    if (room === 'hall' && style.hallFloor) return [style.hallFloor, '#ffffff']
    return [style.floor, style.floorTint ?? '#ffffff']
  }
  if (SERVICE.test(room)) return ['greyTile', '#ffffff']
  if (space.category === 'office' && room !== 'openSpace') return ['oakFloor', '#ffffff']
  if (room === 'yoga') return ['oakFloor', '#ffffff']
  return [style.floor, style.floorTint ?? '#ffffff']
}

/** Bedding by how many people sleep there. */
export const bedStyle = (room, beds) => BEDS[room === 'master' ? 'master' : beds === 2 ? 'twin' : beds === 1 ? 'single' : 'double']
