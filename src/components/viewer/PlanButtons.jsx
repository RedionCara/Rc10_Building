import { Box } from 'lucide-react'
import { useState } from 'react'
import { formatArea } from '../../data/format'
import { findSpace } from '../../data/nexus12Manifest'
import { useLanguage } from '../../i18n/LanguageContext'
import PlanDialog from './PlanDialog'
import { spaceTitle } from './spaceTitle'

/** Buttons that open the plans of these spaces in 2D and 3D, for the Urban Life panels. */
export default function PlanButtons({ ids }) {
  const { t, language } = useLanguage()
  const [open, setOpen] = useState(null)

  return (
    <div className="flex flex-wrap gap-3">
      {ids.map((id) => {
        const space = findSpace(id)
        return (
          <button
            key={id}
            type="button"
            onClick={() => setOpen(id)}
            aria-label={`${t('plan.open')}: ${id === 'gym' ? '' : `${id}, `}${spaceTitle(t, space)}`}
            className="group flex min-h-12 min-w-0 flex-1 items-center justify-center gap-2.5 rounded-lg border border-(--panel-line) bg-(--panel-surface) px-3 text-xs font-semibold transition-[border-color,translate,scale] duration-300 ease-premium hover:-translate-y-0.5 hover:border-terracotta active:scale-[0.98]"
          >
            <Box className="h-4 w-4 shrink-0 text-terracotta transition-transform duration-300 group-hover:rotate-12" aria-hidden="true" />
            <span className="text-left leading-tight">
              {t('plan.open')}
              {ids.length > 1 && <span className="block font-normal text-(--panel-muted)">{id} · {formatArea(space.area, language)}</span>}
            </span>
          </button>
        )
      })}
      {open && <PlanDialog id={open} onClose={() => setOpen(null)} />}
    </div>
  )
}
