import { motion } from 'framer-motion'
import { CONTACT_LINK } from '../../data/navigation'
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
      className="flex flex-col justify-center px-6 py-16 sm:px-12 lg:col-span-2 lg:col-start-1 lg:row-start-1 lg:py-12 lg:pl-[8.4vw] lg:pr-0"
    >
      <motion.p {...rise(delay)} className="text-xs font-medium uppercase tracking-[0.12em] text-sand sm:text-sm">
        {t('hero.eyebrow')}
      </motion.p>
      <motion.h1
        {...rise(delay + 0.1)}
        className="mt-6 text-[clamp(2.375rem,11.5vw,4rem)] font-semibold leading-[1.02] lg:text-[clamp(3rem,4.9vw,6rem)]"
      >
        {Object.entries(t('hero.title')).map(([part, text]) => (
          <span key={part} className={`block w-fit pb-[0.06em] ${part === 'accent' ? 'hero-accent' : ''}`}>
            {text}{' '}
          </span>
        ))}
      </motion.h1>
      <motion.p {...rise(delay + 0.2)} className="mt-6 max-w-md text-base leading-relaxed text-white/75 sm:text-lg lg:max-w-[max(20rem,31vw)]">
        {t('hero.subtitle')}
      </motion.p>
      <motion.div {...rise(delay + 0.3)} className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Button pill ref={triggerRef} aria-expanded={false} aria-controls="hero-stage" onClick={onExplore} className="min-h-13 px-8">
          {t('cta.exploreFloors')}
        </Button>
        <Button pill to={CONTACT_LINK} variant="outlineLight" className="min-h-13 px-8">
          {t('cta.bookTour')}
        </Button>
      </motion.div>
    </motion.div>
  )
}
