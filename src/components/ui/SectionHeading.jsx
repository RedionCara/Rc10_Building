import Reveal from './Reveal'

const Rule = ({ flip }) => (
  <span aria-hidden="true" className={`flex w-5 shrink-0 items-center gap-1 sm:w-24 sm:gap-1.5 ${flip ? 'flex-row-reverse' : ''}`}>
    <span className={`h-px flex-1 ${flip ? 'bg-linear-to-l' : 'bg-linear-to-r'} from-transparent to-sand/80`} />
    <svg viewBox="0 0 12 12" className="h-3 w-3 text-sand" fill="currentColor">
      <path d="M6 0c.5 3.6 2.4 5.5 6 6-3.6.5-5.5 2.4-6 6-.5-3.6-2.4-5.5-6-6 3.6-.5 5.5-2.4 6-6z" />
    </svg>
  </span>
)

/** Centred heading for dark sections: a line between two rules, the title and a sentence. */
export default function SectionHeading({ eyebrow, title, text }) {
  return (
    <Reveal className="mx-auto max-w-6xl text-center">
      <p className="flex items-center justify-center gap-2 text-xs font-medium uppercase tracking-[0.02em] text-sand sm:gap-3 sm:text-sm sm:tracking-[0.08em]">
        <Rule />
        {eyebrow}
        <Rule flip />
      </p>
      <h2 className="brass-text mt-4 text-[clamp(2rem,7.5vw,2.75rem)] font-medium uppercase leading-[1.1] lg:text-[clamp(2.5rem,3.3vw,4rem)]">
        {title}
      </h2>
      <p className="mx-auto mt-4 max-w-[46rem] text-balance xl:max-w-none text-base leading-relaxed text-[#b3c0d1]">{text}</p>
    </Reveal>
  )
}
