// What each room is for. The drawing is coloured by it.
const ZONES = [
  ['outdoor', /^(balcony|terrace|veranda)/],
  ['wet', /^(bath|wc|masterBath|changing)/],
  ['sleep', /^(bedroom|master$|dressing)/],
  ['way', /^(hall|entry|corridor|storage|archive|server|coldRoom|flourStore|medStore)/],
]
export const zoneOf = (room) => ZONES.find(([, test]) => test.test(room))?.[0] ?? 'day'

export const ZONE_COLOURS = { day: '#c87a4a', sleep: '#6f94b8', wet: '#5fa3a0', way: '#8d97a6', outdoor: '#8fa36b' }

/** All rooms of a plan, inside first: [{ id, area, rects }]. */
export const roomsOf = (plan) => [...plan.rooms, ...plan.outdoor]

/** "Bedroom 2", or "Living & Kitchen" where the kitchen has no room of its own. */
export function roomName(t, plan, id) {
  if (id === 'living' && !plan.rooms.some((r) => r.id === 'kitchen')) return t('plan.rooms.livingOpen')
  const [, name, number] = id.match(/^(.*?)(\d*)$/)
  return number ? `${t(`plan.rooms.${name}`)} ${number}` : t(`plan.rooms.${name}`)
}
