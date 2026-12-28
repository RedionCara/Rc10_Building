import { motion } from 'framer-motion'

/** Accessible tab list with arrow-key support. The panel id is `${id}-panel`. */
export default function Tabs({ id, label, tabs, value, onChange }) {
  const onKeyDown = (event) => {
    const delta = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    if (!delta) return
    const index = tabs.findIndex((tab) => tab.id === value)
    const next = tabs[(index + delta + tabs.length) % tabs.length]
    onChange(next.id)
    document.getElementById(`${id}-tab-${next.id}`)?.focus()
  }

  return (
    <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className="mx-auto flex w-fit max-w-full rounded-full border border-navy/10 bg-white p-1 text-center shadow-sm">
      {tabs.map((tab) => {
        const selected = tab.id === value
        return (
          <button
            key={tab.id}
            id={`${id}-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={`${id}-panel`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.id)}
            className={`relative min-h-11 rounded-full px-4 text-xs font-semibold transition-colors sm:px-6 sm:text-sm ${
              selected ? 'text-white' : 'text-navy hover:text-terracotta-ink'
            }`}
          >
            {selected && (
              <motion.span
                layoutId={`${id}-indicator`}
                layoutDependency={value}
                className="absolute inset-0 rounded-full bg-navy"
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              />
            )}
            <span className="relative">{tab.label}</span>
          </button>
        )
      })}
    </div>
  )
}
