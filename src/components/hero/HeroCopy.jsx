import { motion } from 'framer-motion'
import { useLanguage } from '../../i18n/LanguageContext'
import Button from '../ui/Button'
import { EXIT, rise } from './motion'

/** Headline column of the default Hero. */
export default function HeroCopy({ triggerRef, onExplore, delay = 0, ...props }) {
  const { t } = useLanguage()

  return (
    <motion.div
      {...props}
      exit={{ opacity: 0, x: -32, transition: EXIT }}
      className="flex flex-col justify-center px-6 py-16 sm:px-12 lg:col-start-1 lg:row-start-1 lg:py-20 xl:pl-20 2xl:pl-32"
    >
      <motion.p {...rise(delay)} className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
        {t('hero.eyebrow')}
      </motion.p>
      <motion.h1
        {...rise(delay + 0.1)}
        className="mt-6 max-w-xl text-[2.75rem] font-semibold leading-[1.05] sm:text-6xl 2xl:text-7xl"
      >
        {t('hero.title')}
      </motion.h1>
      <motion.p {...rise(delay + 0.2)} className="mt-6 max-w-md text-base leading-relaxed text-white/75 sm:text-lg">
        {t('hero.subtitle')}
      </motion.p>
      <motion.div {...rise(delay + 0.3)} className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Button ref={triggerRef} aria-expanded={false} aria-controls="hero-stage" onClick={onExplore} className="min-h-13 px-8">
          {t('cta.exploreFloors')}
        </Button>
        <Button href="#location" variant="outlineLight" className="min-h-13 px-8">
          {t('cta.bookTour')}
        </Button>
      </motion.div>
    </motion.div>
  )
}
