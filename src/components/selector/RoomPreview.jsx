import { ArrowLeft } from 'lucide-react'
import { IMAGES } from '../../data/images'
import { roomPhoto } from '../../data/typologyPlans'
import { useLanguage } from '../../i18n/LanguageContext'
import Button from '../ui/Button'
import Modal from '../ui/Modal'

/** Full-screen interior preview of one room, with shortcuts to the others. */
export default function RoomPreview({ unit, rooms, room, onChange, onClose }) {
  const { t } = useLanguage()
  const name = t(`selector.rooms.${room}`)

  return (
    <Modal label={name} onClose={onClose}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button onClick={onClose}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t('selector.backToPlan')}
        </Button>
        <p className="text-sm text-white/70">
          {t('selector.unit')} {unit.id} · {t('selector.unitTypes')[unit.type]}
        </p>
      </div>
      <img
        key={room}
        src={IMAGES[roomPhoto(room)]}
        alt={name}
        className="min-h-0 w-full flex-1 rounded-xl object-contain sm:object-cover"
      />
      <div className="flex flex-col items-center gap-3 text-center">
        <p aria-live="polite">
          <span className="block font-display text-3xl font-semibold">{name}</span>
          <span className="text-xs text-white/70">{t('common.illustrative')}</span>
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {rooms.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={option === room}
              onClick={() => onChange(option)}
              className={`min-h-11 rounded-full border px-4 text-sm font-medium transition-colors ${
                option === room ? 'border-white bg-white text-navy' : 'border-white/30 hover:border-white'
              }`}
            >
              {t(`selector.rooms.${option}`)}
            </button>
          ))}
        </div>
      </div>
    </Modal>
  )
}
