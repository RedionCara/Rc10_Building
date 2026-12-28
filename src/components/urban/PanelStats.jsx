/** `items`: [{ value, label }]. `value` may be text or an icon element. */
export default function PanelStats({ items }) {
  return (
    <dl
      className={`grid rounded-xl border border-(--panel-line) bg-(--panel-surface) py-3 ${items.length === 4 ? 'grid-cols-[repeat(4,auto)]' : 'grid-cols-3'}`}
    >
      {items.map(({ value, label }) => (
        <div
          key={label}
          className="flex min-w-0 flex-col-reverse items-center justify-end gap-1 border-(--panel-line) px-1 text-center not-last:border-r"
        >
          <dt className="text-[0.6875rem] leading-tight tracking-tight text-(--panel-muted)">{label}</dt>
          <dd className="flex min-h-7 items-center whitespace-nowrap text-base font-semibold @4xl:text-lg tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
