import { motion } from 'framer-motion'
import { IMAGES } from '../../data/images'
import { useLanguage } from '../../i18n/LanguageContext'
import Button from '../ui/Button'

const STATS = ['floors', 'offices', 'residential', 'penthouse']

const rise = (delay) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] },
})

export default function Hero() {
  const { t } = useLanguage()

  return (
    <section id="building">
      <div className="grid bg-navy text-white lg:min-h-[max(34rem,calc(100dvh-12rem))] lg:grid-cols-2">
        <div className="flex flex-col justify-center px-6 py-16 sm:px-12 lg:py-20 xl:pl-20 2xl:pl-32">
          <motion.p {...rise(0)} className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
            {t('hero.eyebrow')}
          </motion.p>
          <motion.h1
            {...rise(0.1)}
            className="mt-6 max-w-xl text-[2.75rem] font-semibold leading-[1.05] sm:text-6xl 2xl:text-7xl"
          >
            {t('hero.title')}
          </motion.h1>
          <motion.p {...rise(0.2)} className="mt-6 max-w-md text-base leading-relaxed text-white/75 sm:text-lg">
            {t('hero.subtitle')}
          </motion.p>
          <motion.div {...rise(0.3)} className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Button href="#floor-selector" className="min-h-13 px-8">
              {t('cta.exploreFloors')}
            </Button>
            <Button href="#location" variant="outlineLight" className="min-h-13 px-8">
              {t('cta.bookTour')}
            </Button>
          </motion.div>
        </div>

        <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[4/3] lg:aspect-auto">
          <motion.img
            src={IMAGES['building-exterior']}
            alt={t('hero.imageAlt')}
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover object-[70%_4%]"
            initial={{ scale: 1.12 }}
            animate={{ scale: 1 }}
            transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>

      <dl aria-label={t('stats.label')} className="grid grid-cols-2 border-t border-white/10 bg-navy text-white lg:grid-cols-4">
        {STATS.map((key) => (
          <div
            key={key}
            className="flex min-h-28 flex-col-reverse items-center justify-center gap-1 border-white/10 px-4 py-5 text-center max-lg:border-b max-lg:odd:border-r lg:border-r lg:last:border-r-0"
          >
            <dt className="text-xs font-medium uppercase tracking-[0.1em] text-white/70">{t(`stats.${key}.label`)}</dt>
            <dd className="font-display text-4xl font-semibold text-terracotta">{t(`stats.${key}.value`)}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
