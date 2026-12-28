import { RotateCcw, RotateCw } from 'lucide-react'
import { useLanguage } from '../../i18n/LanguageContext'
import { RINGS } from '../selector/facade'
import SlidingMarker from '../ui/SlidingMarker'

const arrow =
  'grid h-11 w-11 place-items-center rounded-full text-white transition-colors duration-300 hover:bg-white/15 focus-visible:-outline-offset-2 focus-visible:outline-white active:scale-95'

/** Buttons that turn the building and choose the height it is seen from. */
export default function TurnControls({ turntable, className = '' }) {
  const { t } = useLanguage()
  const { ring: chosen, waiting, step, changeRing, wake } = turntable

  return (
    <div
      data-no-turn
      role="group"
      aria-label={t('hero.turn.label')}
      onPointerEnter={wake}
      className={`turn-controls absolute z-10 flex w-max items-center gap-1 rounded-full border border-white/35 bg-ink/55 p-1 shadow-xl shadow-ink/25 backdrop-blur-md ${className}`}
    >
      <button type="button" onClick={() => step(-1)} aria-label={t('hero.turn.left')} title={t('hero.turn.left')} className={arrow}>
        <RotateCcw className="h-4.5 w-4.5" aria-hidden="true" />
      </button>
      <div className="relative flex">
        <SlidingMarker index={RINGS.indexOf(chosen)} count={RINGS.length} className={`inset-y-0 rounded-full bg-terracotta ${waiting ? 'animate-pulse' : ''}`} />
        {RINGS.map((ring) => (
          <button
            key={ring}
            type="button"
            aria-pressed={chosen === ring}
            onClick={() => changeRing(ring)}
            className="relative min-h-11 w-22 rounded-full px-2 text-sm font-medium text-white focus-visible:-outline-offset-2 focus-visible:outline-white"
          >
            {t(`hero.turn.${ring}`)}
          </button>
        ))}
      </div>
      <button type="button" onClick={() => step(1)} aria-label={t('hero.turn.right')} title={t('hero.turn.right')} className={arrow}>
        <RotateCw className="h-4.5 w-4.5" aria-hidden="true" />
      </button>
    </div>
  )
}
