import { motion } from 'framer-motion'
import { Expand } from 'lucide-react'
import { useState } from 'react'
import { useLanguage } from '../../i18n/LanguageContext'
import Lightbox from '../ui/Lightbox'

const EASE = [0.22, 1, 0.36, 1]
const list = { visible: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } } }
const item = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
}

const zoom = 'absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-premium group-hover:scale-105'

/** One large photo and three cards, together as tall as the column beside them. All open the lightbox. */
export default function PanelGallery({ photos }) {
  const { t } = useLanguage()
  const [open, setOpen] = useState(null)
  const [hero, ...cards] = photos

  return (
    <motion.div
      className="flex h-full flex-col gap-3"
      variants={list}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
    >
      <motion.div variants={item} className="flex flex-[2_0_auto]">
        <button
          type="button"
          onClick={() => setOpen(0)}
          aria-label={`${t('common.enlarge')}: ${t(`${hero.key}.title`)}`}
          className="group relative aspect-[3/2] w-full overflow-hidden rounded-xl border border-(--panel-line) @lg:aspect-[2/1] @2xl:aspect-[3/2] @4xl:aspect-[2/1]"
        >
          <img src={hero.src} alt="" loading="lazy" className={zoom} />
          <span className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-navy shadow-md transition-colors duration-200 group-hover:bg-terracotta group-hover:text-white">
            <Expand className="h-4 w-4" aria-hidden="true" />
          </span>
        </button>
      </motion.div>

      <ul className="grid flex-[1_0_auto] gap-3 @md:grid-cols-3">
        {cards.map((photo, i) => (
          <motion.li key={photo.key} variants={item}>
            <button
              type="button"
              onClick={() => setOpen(i + 1)}
              className="group flex h-full w-full overflow-hidden rounded-lg border border-(--panel-line) bg-(--panel-card) text-left shadow-md shadow-black/10 transition-[translate,box-shadow] duration-300 ease-premium hover:-translate-y-1 hover:shadow-xl @md:flex-col"
            >
              <span className="relative block aspect-[2/1] w-2/5 shrink-0 overflow-hidden @md:w-full @md:flex-auto @2xl:aspect-[8/5]">
                <img src={photo.src} alt="" loading="lazy" className={zoom} />
              </span>
              <span className="flex flex-1 items-center px-2.5 py-2.5 text-xs font-medium leading-snug @md:flex-none @2xl:@max-4xl:min-h-[3.4rem]">{t(`${photo.key}.title`)}</span>
            </button>
          </motion.li>
        ))}
      </ul>

      {open !== null && <Lightbox photos={photos} index={open} onChange={setOpen} onClose={() => setOpen(null)} />}
    </motion.div>
  )
}
