import { useRef, useState } from 'react'
import { ALL_UNITS, findUnit, getFloor, matchesFilter } from '../../data/floorsData'
import { useLanguage } from '../../i18n/LanguageContext'
import BuildingView from '../selector/BuildingView'
import FloorList from '../selector/FloorList'
import PlanView from '../selector/PlanView'
import SectionHeading from '../ui/SectionHeading'

const DEFAULT_UNIT = '4B'

/** The unit to show for a floor: same type as the current one when possible. */
function unitForFloor(level, filter, currentType) {
  const units = getFloor(level).units.filter((u) => matchesFilter(u, filter))
  const chosen = units.find((u) => u.type === currentType) ?? units[0]
  return chosen && findUnit(chosen.id)
}

export default function FloorSelector() {
  const { t } = useLanguage()
  const [filter, setFilter] = useState('all')
  const [selectedId, setSelectedId] = useState(DEFAULT_UNIT)
  const [hoveredLevel, setHoveredLevel] = useState(null)
  const [flight, setFlight] = useState(0)
  const planRef = useRef(null)

  const selected = findUnit(selectedId)
  const shown = (hoveredLevel && unitForFloor(hoveredLevel, filter, selected.type)) || selected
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

  const viewPlan = () => {
    setSelectedId(shown.id)
    setFlight((n) => n + 1)
    const { top, bottom } = planRef.current.getBoundingClientRect()
    if (top < 80 || bottom > window.innerHeight) planRef.current.scrollIntoView({ block: 'start' })
  }

  return (
    <section id="floor-selector" className="bg-navy py-20 text-white lg:py-28">
      <div className="container-page">
        <SectionHeading light eyebrow={t('selector.eyebrow')} title={t('selector.title')} text={t('selector.text')} />

        <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,5fr)_minmax(0,2.4fr)]">
          <div className="order-2 lg:order-1">
            <BuildingView
              unit={shown}
              isEnabled={isEnabled}
              onHover={setHoveredLevel}
              onSelect={selectFloor}
              onViewPlan={viewPlan}
            />
          </div>
          <div ref={planRef} className="order-3 scroll-mt-24 lg:order-2">
            <PlanView unit={selected} flight={flight} onSelectUnit={selectUnit} />
          </div>
          <div className="order-1 lg:order-3">
            <FloorList
              filter={filter}
              onFilter={changeFilter}
              selectedLevel={shown.level}
              isEnabled={isEnabled}
              onSelect={selectFloor}
            />
          </div>
        </div>

        <p className="mt-8 text-center text-xs text-white/60">{t('selector.disclaimer')}</p>
      </div>
    </section>
  )
}
