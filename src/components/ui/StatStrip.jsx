/** `items`: [{ value, label }]. `value` may be text or an icon element. */
export default function StatStrip({ items }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-terracotta/20 bg-terracotta/15 sm:grid-cols-[repeat(auto-fit,minmax(6rem,1fr))]">
      {items.map(({ value, label }) => (
        <div key={label} className="flex flex-col-reverse items-center justify-end gap-1 bg-white px-2 py-4 text-center max-sm:last:odd:col-span-2">
          <dt className="text-[0.6875rem] font-medium uppercase leading-tight tracking-wide text-slate-brand">{label}</dt>
          <dd className="flex min-h-8 items-center font-display text-2xl font-semibold lining-nums tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
