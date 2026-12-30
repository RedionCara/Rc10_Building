import { tourMap } from '../../data/tours'

/**
 * The home from above with every point of the tour. `viewer` is a ref to the arrow
 * that shows where the visitor stands and looks; the tour moves it on every frame.
 */
export default function TourMap({ tour, here, nameOf, onGo, viewer, label, goTo }) {
  const [x0, z0, x1, z1] = tour.map
  const shape = (x1 - x0) / (z1 - z0) // a tall home gets a narrower map, so that it stays clear of the arrows below it
  const place = ([x, , z]) => ({ left: `${((x - x0) / (x1 - x0)) * 100}%`, top: `${((z - z0) / (z1 - z0)) * 100}%` })

  return (
    <div role="group" aria-label={label} className="relative ml-auto w-full overflow-hidden rounded-xl bg-cream shadow-xl shadow-black/40" style={{ aspectRatio: shape, maxWidth: `${46 * shape}dvh` }}>
      <img src={tourMap(tour.folder)} alt="" draggable={false} className="absolute inset-0 h-full w-full select-none" />
      <span ref={viewer} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-0 w-0">
        <svg viewBox="-40 -40 80 80" className="absolute -left-8 -top-8 h-16 w-16 overflow-visible">
          <path d="M0 0L40 -25A47 47 0 0 1 40 25Z" fill="#c4623f" fillOpacity="0.45" />
        </svg>
      </span>
      {tour.points.map((p) => (
        <button
          key={p.id}
          type="button"
          onClick={() => onGo(p.id)}
          aria-current={p.id === here ? 'location' : undefined}
          aria-label={`${goTo}: ${nameOf(p)}`}
          title={nameOf(p)}
          style={place(p.at)}
          className="group absolute grid h-6 w-6 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full"
        >
          <span
            aria-hidden="true"
            className={`rounded-full border-2 border-white shadow shadow-black/50 transition-transform duration-200 group-hover:scale-125 ${p.id === here ? 'h-4 w-4 bg-terracotta' : 'h-3 w-3 bg-navy'}`}
          />
        </button>
      ))}
    </div>
  )
}
