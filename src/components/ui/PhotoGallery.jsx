import { Expand } from 'lucide-react'
import { useState } from 'react'
import { IMAGES } from '../../data/images'
import { useLanguage } from '../../i18n/LanguageContext'
import Lightbox from './Lightbox'
import Reveal from './Reveal'

const frame =
  'group overflow-hidden rounded-xl bg-white text-left shadow-md shadow-navy/10 transition-all duration-500 ' +
  'ease-premium hover:-translate-y-1 hover:shadow-xl hover:shadow-navy/15'
const zoom = 'h-full w-full object-cover transition-transform duration-700 ease-premium group-hover:scale-105'

/** One large photo with three cards underneath; any of them opens the lightbox. */
export default function PhotoGallery({ photos, openIndex, onOpenChange }) {
  const { t } = useLanguage()
  const [internal, setInternal] = useState(null)
  const open = openIndex === undefined ? internal : openIndex
  const setOpen = onOpenChange ?? setInternal
  const [hero, ...cards] = photos

  return (
    <div className="flex flex-col gap-4">
      <Reveal>
        <button
          type="button"
          onClick={() => setOpen(0)}
          className={`${frame} relative block aspect-[4/3] w-full sm:aspect-[16/9]`}
          aria-label={`${t('common.enlarge')}: ${t(`${hero.key}.title`)}`}
        >
          <img src={IMAGES[hero.image]} alt="" loading="lazy" className={zoom} />
          <span className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-navy transition-colors group-hover:bg-terracotta group-hover:text-white">
            <Expand className="h-4 w-4" aria-hidden="true" />
          </span>
        </button>
      </Reveal>

      <ul className="grid gap-4 sm:grid-cols-3">
        {cards.map((photo, i) => (
          <li key={photo.image}>
            <Reveal delay={i * 0.08} className="h-full">
              <button type="button" onClick={() => setOpen(i + 1)} className={`${frame} flex h-full w-full flex-col`}>
                <span className="block aspect-[16/9] w-full overflow-hidden">
                  <img src={IMAGES[photo.image]} alt="" loading="lazy" className={zoom} />
                </span>
                <span className="block p-4">
                  <span className="block text-sm font-semibold">{t(`${photo.key}.title`)}</span>
                  <span className="mt-1 block text-xs leading-relaxed text-slate-brand">{t(`${photo.key}.text`)}</span>
                </span>
              </button>
            </Reveal>
          </li>
        ))}
      </ul>

      {open !== null && <Lightbox photos={photos} index={open} onChange={setOpen} onClose={() => setOpen(null)} />}
    </div>
  )
}

/** Builds the gallery list for a section: 'lobby' + ['hero', ...] */
export const galleryPhotos = (section, ids) => ids.map((id) => ({ image: `${section}-${id}`, key: `${section}.photos.${id}` }))
