import Reveal from './Reveal'

export default function SectionHeading({ eyebrow, title, text, align = 'center', light = false }) {
  const centered = align === 'center'

  return (
    <Reveal className={centered ? 'mx-auto max-w-3xl text-center' : ''}>
      <p
        className={`text-xs font-semibold uppercase tracking-[0.18em] ${light ? 'text-terracotta' : 'text-terracotta-ink'}`}
      >
        {eyebrow}
      </p>
      <h2 className="mt-4 text-4xl font-semibold uppercase leading-[1.1] sm:text-5xl">{title}</h2>
      <p
        className={`mt-4 max-w-2xl text-base leading-relaxed ${centered ? 'mx-auto' : ''} ${
          light ? 'text-white/75' : 'text-slate-brand'
        }`}
      >
        {text}
      </p>
    </Reveal>
  )
}
