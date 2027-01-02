import { ArrowLeft } from 'lucide-react'
import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { IMAGES } from '../../data/images'
import { tourOf } from '../../data/tours'
import { roomPhoto } from '../../data/typologyPlans'
import { useLanguage } from '../../i18n/LanguageContext'
import { planRooms } from '../plans/TypologyPlan'
import { loadTour } from '../tour/loadTour'
import Button from '../ui/Button'
import Modal from '../ui/Modal'

const RoomTour = lazy(() => loadTour().catch(() => ({ default: NoTour })))
function NoTour({ onFail }) {
  useEffect(onFail, [onFail])
  return null
}

/**
 * Full-screen view of one room, with shortcuts to the others: a 360° tour where there is one,
 * otherwise a photo. Shops have no such photos: they say with `onFail` what happens instead.
 */
export default function RoomPreview(props) {
  const { t } = useLanguage()
  const tour = tourOf(props.unit)
  const [failed, setFailed] = useState(false)
  const told = props.onFail
  const onFail = useCallback(() => (told ? told() : setFailed(true)), [told])

  // A tour can show other rooms than there are photos of.
  if (!tour || failed) return <RoomPhoto {...props} rooms={planRooms(props.unit.type)} />
  return (
    <Modal bleed label={t('selector.tour.title')} onClose={props.onClose}>
      <Suspense fallback={null}>
        <RoomTour {...props} tour={tour} onFail={onFail} />
      </Suspense>
    </Modal>
  )
}

function RoomPhoto({ unit, rooms, room: wanted, onChange, onClose }) {
  const { t } = useLanguage()
  const room = rooms.includes(wanted) ? wanted : rooms[0]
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
