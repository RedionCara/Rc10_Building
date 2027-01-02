import { Rotate3d } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { findSpace } from '../../data/nexus12Manifest'
import { tourOf, tourRooms } from '../../data/tours'
import { useLanguage } from '../../i18n/LanguageContext'
import RoomPreview from '../selector/RoomPreview'
import Button from '../ui/Button'
import { loadTour } from './loadTour'

/** The button that opens the 360° walk of a shop. Only for shops that have one. */
export default function ShopWalk({ id, label, className = '', ...look }) {
  const { t } = useLanguage()
  const [room, setRoom] = useState(null)
  const [failed, setFailed] = useState(false)
  const onFail = useCallback(() => setFailed(true), []) // a new one would start the walk again
  const shop = findSpace(id)
  const rooms = tourRooms(tourOf(shop))

  useEffect(() => {
    loadTour().catch(() => {})
  }, [])

  if (failed) return <p role="status" className={`self-center text-center text-xs ${className}`}>{t('plan.noWalk')}</p>
  return (
    <>
      <Button {...look} onClick={() => setRoom(rooms[0])} className={`!whitespace-normal leading-tight ${className}`}>
        <Rotate3d className="h-4 w-4 shrink-0" aria-hidden="true" />
        {label ?? t('plan.walkShop')}
      </Button>
      {room && <RoomPreview unit={shop} rooms={rooms} room={room} onChange={setRoom} onClose={() => setRoom(null)} onFail={onFail} />}
    </>
  )
}
