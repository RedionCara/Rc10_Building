import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { IMAGES } from '../../data/images'
import { useLanguage } from '../../i18n/LanguageContext'
import Modal from './Modal'

const control =
  'grid h-12 w-12 shrink-0 place-items-center rounded-full border border-white/30 transition-colors hover:bg-white hover:text-navy'

/** `photos`: [{ image, key }] where `key` holds a title and text translation. */
export default function Lightbox({ photos, index, onChange, onClose }) {
  const { t } = useLanguage()
  const photo = photos[index]
  const step = (delta) => onChange((index + delta + photos.length) % photos.length)

  return (
    <Modal label={t(`${photo.key}.title`)} onClose={onClose}>
      <div
        className="contents"
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') step(-1)
          if (event.key === 'ArrowRight') step(1)
        }}
      >
        <div className="flex justify-end">
          <button type="button" className={control} onClick={onClose} aria-label={t('common.close')}>
            <X aria-hidden="true" />
          </button>
        </div>
        <img src={IMAGES[photo.image]} alt={t(`${photo.key}.title`)} className="min-h-0 w-full flex-1 object-contain" />
        <div className="flex items-center justify-between gap-4">
          <button type="button" className={control} onClick={() => step(-1)} aria-label={t('common.previous')}>
            <ChevronLeft aria-hidden="true" />
          </button>
          <p className="text-center" aria-live="polite">
            <span className="block font-display text-2xl font-semibold">{t(`${photo.key}.title`)}</span>
            <span className="mt-1 block text-sm text-white/70">{t(`${photo.key}.text`)}</span>
          </p>
          <button type="button" className={control} onClick={() => step(1)} aria-label={t('common.next')}>
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </div>
    </Modal>
  )
}
