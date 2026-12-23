import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { getFloor } from '../../data/floorsData'
import { formatPrice } from '../../data/format'
import { useInquiry } from '../../context/InquiryContext'
import { useLanguage } from '../../i18n/LanguageContext'
import TypologyPlan, { planRooms } from '../plans/TypologyPlan'
import Button from '../ui/Button'
import Pill from '../ui/Pill'
import RoomPreview from './RoomPreview'
import { Status } from './UnitCard'

/** A unit's details and 3D plan. The plan flies in when it appears and when the unit changes. */
export default function PlanView({ unit, planClassName = '', onSelectUnit }) {
  const { t, language } = useLanguage()
  const { inquire } = useInquiry()
  const [room, setRoom] = useState(null)
  const rooms = planRooms(unit.type)
  const typeName = t('selector.unitTypes')[unit.type]

  return (
    <div className="flex h-full flex-col rounded-xl bg-cream p-4 text-navy sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <div>
          <h3 className="text-3xl font-semibold leading-tight">
            {t('selector.unit')} {unit.id}
          </h3>
          <p className="text-sm text-slate-brand">
            {typeName} · {unit.area} m²
          </p>
        </div>
        <p className="text-right">
          <span className="block font-display text-2xl font-semibold text-terracotta-ink">{formatPrice(unit.price, language)}</span>
          <span className="text-sm">
            <Status status={unit.status} />
          </span>
        </p>
      </div>

      <div role="group" aria-label={t('selector.unitsOnFloor')} className="mt-4 flex flex-wrap gap-2">
        {getFloor(unit.level).units.map((option) => (
          <Pill key={option.id} selected={option.id === unit.id} onClick={() => onSelectUnit(option.id)} className="!px-3">
            {option.id} · {t('selector.types')[option.type]}
          </Pill>
        ))}
      </div>

      <div className="grid flex-1 place-items-center overflow-hidden py-6 [perspective:1200px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={unit.id}
            className={`w-full ${planClassName}`}
            initial={{ opacity: 0, scale: 0.4, x: -120, y: 40, rotateX: 35 }}
            animate={{ opacity: 1, scale: 1, x: 0, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, scale: 1.25, transition: { duration: 0.18, ease: 'easeIn' } }}
            transition={{ type: 'spring', stiffness: 120, damping: 19 }}
          >
            <TypologyPlan
              type={unit.type}
              label={`${t('selector.planAlt')}: ${typeName}`}
              renderHotspot={(name, style) => (
                <button
                  key={name}
                  type="button"
                  style={style}
                  onClick={() => setRoom(name)}
                  aria-label={t(`selector.rooms.${name}`)}
                  className="group absolute grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
                >
                  <span className="absolute h-7 w-7 rounded-full bg-terracotta/40 motion-safe:animate-ping" aria-hidden="true" />
                  <span className="relative h-5 w-5 rounded-full border-2 border-white bg-terracotta shadow-lg transition-transform duration-200 group-hover:scale-125" />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-full -mt-1 whitespace-nowrap rounded bg-navy px-2 py-1 text-[0.6875rem] font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                  >
                    {t(`selector.rooms.${name}`)}
                  </span>
                </button>
              )}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      <p className="text-center text-xs text-slate-brand">{t('selector.planHint')}</p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        {rooms.map((name) => (
          <Pill key={name} aria-pressed={undefined} onClick={() => setRoom(name)} className="!px-3 !text-xs">
            {t(`selector.rooms.${name}`)}
          </Pill>
        ))}
      </div>
      <Button {...inquire(unit.type, unit.id)} variant="outline" className="mt-5">
        {t('selector.enquire')}
      </Button>

      {room && <RoomPreview unit={unit} rooms={rooms} room={room} onChange={setRoom} onClose={() => setRoom(null)} />}
    </div>
  )
}
