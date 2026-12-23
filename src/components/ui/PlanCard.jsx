/** White framed card around a floor plan, with an optional caption below. */
export default function PlanCard({ caption, children }) {
  return (
    <figure>
      <div className="rounded-xl border border-navy/10 bg-white p-4 shadow-md shadow-navy/10 sm:p-6">{children}</div>
      {caption && <figcaption className="mt-3 text-center text-sm text-slate-brand">{caption}</figcaption>}
    </figure>
  )
}
