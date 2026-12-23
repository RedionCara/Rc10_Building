const base =
  'inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-md px-5 ' +
  'text-xs font-semibold uppercase tracking-[0.08em] transition-all duration-300 ease-premium ' +
  'active:scale-[0.97]'

const variants = {
  primary:
    'bg-terracotta text-white shadow-sm hover:-translate-y-0.5 hover:bg-terracotta-dark hover:shadow-lg hover:shadow-terracotta/25',
  outline: 'border border-terracotta text-terracotta-ink hover:-translate-y-0.5 hover:bg-terracotta/10',
  outlineLight: 'border border-white/50 text-white hover:-translate-y-0.5 hover:border-white hover:bg-white/10',
}

/** Renders an <a> when `href` is given, otherwise a <button>. */
export default function Button({ variant = 'primary', href, className = '', ...props }) {
  const Tag = href ? 'a' : 'button'
  return (
    <Tag
      href={href}
      type={href ? undefined : 'button'}
      className={`${base} ${variants[variant]} ${className}`}
      {...props}
    />
  )
}
