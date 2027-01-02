import { useState } from 'react'
import { ALL_UNITS, findUnit, getFloor, matchesFilter } from '../data/floorsData'

const DEFAULT_UNIT = '4B'

/** The unit to show for a floor: same type as the current one when possible. */
function unitForFloor(level, filter, currentType) {
  const units = getFloor(level).units.filter((u) => matchesFilter(u, filter))
  const chosen = units.find((u) => u.type === currentType) ?? units[0]
  return chosen && findUnit(chosen.id)
}

/** Floor, unit and typology choice of the floor selector. */
export function useFloorSelection() {
  const [filter, setFilter] = useState('all')
  const [selectedId, setSelectedId] = useState(DEFAULT_UNIT)
  const [hoveredLevel, setHoveredLevel] = useState(null)

  const selected = findUnit(selectedId)
  // What the visitor is looking at: the floor under the pointer, else the chosen one.
  const shown = (hoveredLevel !== null && unitForFloor(hoveredLevel, filter, selected.type)) || selected
  const isEnabled = (level) => getFloor(level).units.some((u) => matchesFilter(u, filter))

  const selectFloor = (level) => {
    setHoveredLevel(null)
    // Clicking the selected floor again keeps the unit the visitor picked.
    if (level !== selected.level) setSelectedId(unitForFloor(level, filter, selected.type).id)
  }

  const selectUnit = (id) => {
    setHoveredLevel(null)
    setSelectedId(id)
    if (!matchesFilter(findUnit(id), filter)) setFilter('all')
  }

  const changeFilter = (type) => {
    setFilter(type)
    setHoveredLevel(null)
    if (matchesFilter(selected, type)) return
    const match = unitForFloor(selected.level, type) ?? ALL_UNITS.find((u) => matchesFilter(u, type))
    setSelectedId(match.id)
  }

  return { filter, selected, shown, isEnabled, setHoveredLevel, selectFloor, selectUnit, changeFilter }
}
