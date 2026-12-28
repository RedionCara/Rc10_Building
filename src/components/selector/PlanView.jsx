import { Images, Rotate3d } from 'lucide-react'
import { useEffect, useState } from 'react'
import { formatArea, formatPrice } from '../../data/format'
import { tourOf, tourRooms } from '../../data/tours'
import { useInquiry } from '../../context/InquiryContext'
import { useLanguage } from '../../i18n/LanguageContext'
import { planRooms } from '../plans/TypologyPlan'
import { loadTour } from '../tour/loadTour'
import Button from '../ui/Button'
import PlanDialog from '../viewer/PlanDialog'
import PlanViewer from '../viewer/PlanViewer'
import RoomPreview from './RoomPreview'
import { Status } from './UnitCard'
import ZonePicker from './ZonePicker'

/** A unit's details, the parts of its floor, and its plan in 2D and 3D. */
export default function PlanView({ unit, onSelectUnit }) {
  const { t, language } = useLanguage()
  const { inquire } = useInquiry()
  const [photoRoom, setPhotoRoom] = useState(null)
  const [full, setFull] = useState(null) // null, or { room } when the plan fills the screen
  const tour = tourOf(unit)
  const hasTour = Boolean(tour)
  const rooms = tour ? tourRooms(tour) : planRooms(unit.type)
  const PhotoIcon = hasTour ? Rotate3d : Images

  useEffect(() => {
    if (hasTour) loadTour().catch(() => {})
  }, [hasTour])

  return (
    <div className="flex h-full flex-col gap-4 rounded-xl bg-cream p-4 text-navy sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <div>
          <h3 className="text-3xl font-semibold leading-tight">
            {t('selector.unit')} {unit.id}
          </h3>
          <p className="text-sm text-slate-brand">
            {t('selector.unitTypes')[unit.type]} · {formatArea(unit.area, language)}
            {unit.side && ` · ${t(`selector.sides.${unit.side}`)}*`}
          </p>
        </div>
        <p className="max-sm:flex max-sm:w-full max-sm:items-baseline max-sm:justify-between sm:text-right">
          <span className="block font-display text-2xl font-semibold text-terracotta-ink">{formatPrice(unit.price, language)}</span>
          <span className="text-sm">
            <Status status={unit.status} />
          </span>
        </p>
      </div>

      <ZonePicker detailed unit={unit} onSelect={onSelectUnit} />
      <PlanViewer
        id={unit.id}
        onExpand={(room) => setFull({ room })}
        action={
          <Button pill variant="outline" onClick={() => setPhotoRoom(rooms[0])} className="!whitespace-normal !text-[0.6875rem] leading-tight">
            <PhotoIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {t(tour?.own ? 'plan.walk' : hasTour ? 'plan.showHome' : 'plan.photos')}
          </Button>
        }
      />
      {unit.side && <p className="-mt-2 text-center text-[0.6875rem] text-slate-600">* {t('selector.sideNote')}</p>}

      <div className="mt-auto grid">
        <Button pill {...inquire(unit.type, unit.id)} className="!whitespace-normal !text-[0.6875rem] leading-tight">
          {t('selector.enquire')}
        </Button>
      </div>

      {full && <PlanDialog id={unit.id} room={full.room} onClose={() => setFull(null)} />}
      {photoRoom && <RoomPreview unit={unit} rooms={rooms} room={photoRoom} onChange={setPhotoRoom} onClose={() => setPhotoRoom(null)} />}
    </div>
  )
}
