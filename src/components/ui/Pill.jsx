/** Toggle chip used for floor, typology and filter choices. */
export default function Pill({ selected, className = '', ...props }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`min-h-11 rounded-md border px-4 text-sm font-medium transition-all duration-200 active:scale-95 ${
        selected
          ? 'border-terracotta bg-terracotta/10 text-terracotta-ink shadow-sm'
          : 'border-navy/15 bg-white text-navy hover:border-terracotta hover:text-terracotta-ink'
      } ${className}`}
      {...props}
    />
  )
}
