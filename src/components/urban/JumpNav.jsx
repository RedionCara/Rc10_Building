import { BedDouble, BriefcaseBusiness, CircleParking, Store } from 'lucide-react'
import { Link } from 'react-router'
import { URBAN_SECTIONS } from '../../data/navigation'
import { useLanguage } from '../../i18n/LanguageContext'
import SlidingMarker from '../ui/SlidingMarker'

const ICONS = { 'offices-gym': BriefcaseBusiness, residences: BedDouble, 'shops-dining': Store, parking: CircleParking }

/** Stays under the navbar and jumps to one of the four sections. */
export default function JumpNav({ active }) {
  const { t } = useLanguage()

  return (
    <nav
      aria-label={t('urbanLife.jumpLabel')}
      className="pointer-events-none sticky top-20 z-30 px-3 py-2 sm:px-8"
    >
      <ul className="relative pointer-events-auto mx-auto grid max-w-3xl grid-cols-4 rounded-2xl border border-white/20 bg-midnight/90 shadow-xl shadow-black/30 backdrop-blur-md sm:rounded-full">
        <li aria-hidden="true" className="contents">
          <SlidingMarker
            index={URBAN_SECTIONS.findIndex(({ id }) => id === active)}
            count={URBAN_SECTIONS.length}
            className="inset-y-0 rounded-2xl bg-terracotta-dark sm:rounded-full"
          />
        </li>
        {URBAN_SECTIONS.map(({ id, labelKey }) => {
          const Icon = ICONS[id]
          return (
            <li key={id} className="relative">
              <Link
                to={{ hash: id }}
                aria-current={active === id ? 'location' : undefined}
                className={`flex h-full min-h-12 flex-col items-center justify-center gap-1 px-1 py-1.5 text-center text-[0.6875rem] font-medium leading-tight transition-[color,scale] duration-200 active:scale-95 sm:flex-row sm:gap-2 sm:text-[0.8125rem] ${
                  active === id ? 'text-white' : 'text-white/75 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t(labelKey)}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
