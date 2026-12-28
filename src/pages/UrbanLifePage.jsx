import JumpNav from '../components/urban/JumpNav'
import OfficesPanel from '../components/urban/OfficesPanel'
import ParkingPanel from '../components/urban/ParkingPanel'
import ResidencesPanel from '../components/urban/ResidencesPanel'
import ShopsPanel from '../components/urban/ShopsPanel'
import { URBAN_SECTIONS } from '../data/navigation'
import { usePageMeta } from '../hooks/usePageMeta'
import { useSectionSpy } from '../hooks/useSectionSpy'
import { useLanguage } from '../i18n/LanguageContext'

const IDS = URBAN_SECTIONS.map(({ id }) => id)
const PANELS = {
  'offices-gym': OfficesPanel,
  residences: ResidencesPanel,
  'shops-dining': ShopsPanel,
  parking: ParkingPanel,
}

/** Everything inside the building on one page: four framed panels, two by two on wide screens. */
export default function UrbanLifePage({ location: { hash, key }, active: isOpen }) {
  const { t } = useLanguage()
  const target = hash.slice(1)
  const active = useSectionSpy(IDS, target, isOpen)
  usePageMeta('urbanLife.meta', isOpen)

  return (
    <div className="urban-page text-white">
      <h1 className="px-4 pb-5 pt-9 text-center text-4xl font-semibold sm:text-5xl">{t('nav.urbanLife')}</h1>
      <JumpNav active={active} />
      <div className="mx-auto grid max-w-7xl gap-10 px-3 pb-20 pt-8 sm:px-8 panels:max-w-[120rem] panels:grid-cols-2">
        {IDS.map((id) => {
          const Panel = PANELS[id]
          return <Panel key={id} id={id} flash={id === target ? key : undefined} />
        })}
      </div>
    </div>
  )
}
