import { motion } from 'framer-motion'
import { useLanguage } from '../../i18n/LanguageContext'
import Reveal from '../ui/Reveal'

/**
 * One section of the Urban Life page: a framed panel with a badge, a title and
 * two columns (`aside` and `gallery`). `text` is the group of
 * translations it shows. A new `flash` value lights up the frame after a jump.
 */
export default function UrbanPanel({ id, text, look, flash, toolbar, aside, gallery }) {
  const { t } = useLanguage()
  const titleId = `${id}-title`

  return (
    <section id={id} tabIndex={-1} aria-labelledby={titleId} className="flex scroll-mt-24 flex-col outline-none">
      <Reveal className="flex-1">
        <div className={`urban-panel @container h-full ${look}`}>
          {flash && (
            <motion.span
              key={flash}
              aria-hidden="true"
              className="pointer-events-none absolute -inset-1.5 rounded-[1.6rem] border-2 border-terracotta shadow-[0_0_2.5rem_rgb(200_122_74/0.6)]"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 1, 0] }}
              transition={{ duration: 2.2, times: [0, 0.2, 0.6, 1], delay: 0.35 }}
            />
          )}

          <div className="flex h-full flex-col px-4 py-8 @lg:px-7 @4xl:px-[7%] @4xl:py-10">
            <header className="text-center">
              <p className="inline-block rounded-full bg-(--panel-badge) px-4 py-1.5 text-[0.6875rem] font-semibold uppercase leading-snug tracking-[0.08em] text-(--panel-badge-text)">
                {t(`${text}.eyebrow`)}
              </p>
              <h2 id={titleId} className="mt-3 text-[1.75rem] font-semibold uppercase leading-[1.1] @lg:text-3xl @4xl:text-[2.5rem]">
                {t(`${text}.title`)}
              </h2>
              <p className="mx-auto mt-2 max-w-2xl text-pretty text-sm leading-relaxed text-(--panel-muted)">{t(`${text}.text`)}</p>
            </header>

            {toolbar && <div className="mt-6">{toolbar}</div>}

            <div className="mt-7 grid flex-1 gap-6 @2xl:grid-cols-[5fr_7fr] @4xl:gap-9">
              <div className="flex min-w-0 flex-col gap-4">{aside}</div>
              <div className="min-w-0">{gallery}</div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

/** The framed box around a floor plan. */
export function PanelCard({ caption, children }) {
  return (
    <figure className="flex flex-1 flex-col">
      <div className="grid flex-1 content-center rounded-xl border border-(--panel-line) bg-(--panel-surface) p-4 shadow-lg shadow-black/5 @4xl:p-6">
        {children}
      </div>
      {caption && <figcaption className="mt-3 text-center text-xs text-(--panel-muted)">{caption}</figcaption>}
    </figure>
  )
}

/** The two buttons at the foot of the left column. Long labels take two lines. */
export function PanelActions({ children }) {
  return (
    <div className="grid grid-cols-2 gap-3 *:min-h-12 *:whitespace-normal *:px-1.5 *:text-center *:text-[0.6875rem] *:leading-tight *:tracking-[0.02em] @4xl:*:tracking-[0.05em]">
      {children}
    </div>
  )
}
