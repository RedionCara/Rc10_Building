import { Link } from 'react-router'

const base =
  'group inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap px-5 ' +
  'text-xs font-semibold uppercase tracking-[0.08em] transition-all duration-300 ease-premium ' +
  'active:scale-[0.97]'

const variants = {
  primary:
    'bg-terracotta text-white shadow-sm hover:-translate-y-0.5 hover:bg-terracotta-dark hover:shadow-lg hover:shadow-terracotta/25',
  outline: 'border border-terracotta text-terracotta-ink hover:-translate-y-0.5 hover:bg-terracotta/10',
  // Takes its text colour from the panel it is in, see .urban-panel in index.css.
  outlinePanel: 'border border-terracotta text-(--panel-accent) hover:-translate-y-0.5 hover:bg-terracotta/15',
  outlineLight: 'border border-white/50 text-white hover:-translate-y-0.5 hover:border-white hover:bg-white/10',
}

/** `pill` rounds the ends. `to` links inside the site, `href` anywhere else; without either it is a <button>. */
export default function Button({ variant = 'primary', pill, to, href, className = '', ...props }) {
  const Tag = to ? Link : href ? 'a' : 'button'
  return (
    <Tag
      {...(to ? { to } : href ? { href } : { type: 'button' })}
      className={`${base} ${pill ? 'rounded-full' : 'rounded-md'} ${variants[variant]} ${className}`}
      {...props}
    />
  )
}
