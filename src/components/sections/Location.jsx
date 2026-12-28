import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { useLanguage } from '../../i18n/LanguageContext'
import ContactForm from '../contact/ContactForm'
import MapCard from '../location/MapCard'
import SectionHeading from '../ui/SectionHeading'

/** A card that tips up into place. It ends without any transform, so the map keeps its pointer positions. */
const settle = (delay) => ({
  initial: { opacity: 0, y: 36, rotateX: 7, transformPerspective: 1400 },
  whileInView: { opacity: 1, y: 0, rotateX: 0, transitionEnd: { transform: 'none' } },
  viewport: { once: true, amount: 0.1 },
  transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] },
})

export default function Location() {
  const { t } = useLanguage()
  const section = useRef(null)
  const reduceMotion = useReducedMotion()
  // The two warm lights drift slower than the page, which sets the cards in front.
  const { scrollYProgress } = useScroll({ target: section, offset: ['start end', 'end start'] })
  const drift = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [-90, 90])

  return (
    <section id="location" ref={section} className="relative overflow-clip bg-ink pb-16 pt-12 text-white lg:pb-14 lg:pt-10">
      <motion.div aria-hidden="true" style={{ y: drift }} className="location-lights absolute -inset-y-28 inset-x-0" />
      <div className="page-gutter relative">
        <SectionHeading eyebrow={t('location.eyebrow')} title={t('location.title')} text={t('location.text')} />

        <div className="mt-9 grid gap-6 lg:grid-cols-2">
          <motion.div {...settle(0)} className="min-w-0">
            <MapCard />
          </motion.div>
          <motion.div {...settle(0.1)} data-keep-clear className="brass-card brass-card-glow min-w-0 p-5 sm:p-8">
            <div className="flex items-center gap-4">
              <h3 className="brass-text text-[1.625rem] font-medium leading-tight sm:shrink-0 sm:text-[1.75rem] lg:text-[1.5rem] xl:text-[clamp(1.625rem,2.05vw,2.25rem)]">{t('form.title')}</h3>
              <span aria-hidden="true" className="h-px min-w-0 flex-1 bg-linear-to-r from-sand/70 to-transparent max-sm:hidden" />
            </div>
            <p className="mb-5 mt-2 text-sm leading-relaxed text-[#b3c0d1]">{t('form.text')}</p>
            <ContactForm />
          </motion.div>
        </div>
      </div>
    </section>
  )
}
