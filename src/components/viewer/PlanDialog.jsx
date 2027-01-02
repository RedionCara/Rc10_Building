import { X } from 'lucide-react'
import { formatArea } from '../../data/format'
import { findSpace } from '../../data/nexus12Manifest'
import { tourOf } from '../../data/tours'
import { useLanguage } from '../../i18n/LanguageContext'
import ShopWalk from '../tour/ShopWalk'
import Modal from '../ui/Modal'
import PlanViewer from './PlanViewer'
import { spaceNumber, spaceTitle } from './spaceTitle'

/** One space on the whole screen. */
export default function PlanDialog({ id, room, onClose }) {
  const { t, language } = useLanguage()
  const space = findSpace(id)
  const title = spaceTitle(t, space)
  const number = space.category === 'gym' ? '' : `${spaceNumber(t, space)} · `

  const walk = space.category === 'retail' && tourOf(space)

  return (
    <Modal bleed label={`${number}${title}`} onClose={onClose}>
      <div className="flex h-full flex-col gap-3 bg-ink p-3 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="min-w-0 text-2xl font-semibold leading-tight sm:text-3xl">
            {number}
            {title}
            <span className="ml-2 whitespace-nowrap font-sans text-sm font-medium text-sand">{formatArea(space.area, language)}</span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('plan.close')}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/30 transition-colors hover:border-white hover:bg-white/10"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="min-h-0 flex-1">
          <PlanViewer full id={id} startRoom={room} action={walk && <ShopWalk id={id} pill variant="outlineLight" className="!text-[0.6875rem]" />} />
        </div>
      </div>
    </Modal>
  )
}
