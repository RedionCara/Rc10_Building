// The site's pages and every link to them, used by the navbar, the footer and
// the section links.
export const ROUTES = { home: '/', urbanLife: '/urban-life' }

/** The contact form, on the main page. */
export const CONTACT_LINK = `${ROUTES.home}#location`

export const NAV_ITEMS = [
  { id: 'building', labelKey: 'nav.building', to: ROUTES.home },
  { id: 'urban-life', labelKey: 'nav.urbanLife', to: ROUTES.urbanLife },
  { id: 'location', labelKey: 'nav.location', to: CONTACT_LINK },
]

// The four parts of the Urban Life page, in page order. `id` is the anchor.
export const URBAN_SECTIONS = [
  { id: 'offices-gym', labelKey: 'nav.offices' },
  { id: 'residences', labelKey: 'nav.residences' },
  { id: 'shops-dining', labelKey: 'nav.shops' },
  { id: 'parking', labelKey: 'nav.parking' },
]

// Main page anchors, watched to highlight the current navbar link.
export const HOME_SECTIONS = ['building', 'location']

// Anchors that were on the main page before the Urban Life page existed.
export const MOVED_ANCHORS = {
  '#offices': '#offices-gym',
  '#shops': '#shops-dining',
  ...Object.fromEntries(URBAN_SECTIONS.map(({ id }) => [`#${id}`, `#${id}`])),
}
