// Navbar links, in the order given by the project guide. `id` is the page anchor.
export const NAV_ITEMS = [
  { id: 'building', labelKey: 'nav.building' },
  { id: 'offices', labelKey: 'nav.offices' },
  { id: 'residences', labelKey: 'nav.residences' },
  { id: 'floor-selector', labelKey: 'nav.selector' },
  { id: 'shops', labelKey: 'nav.shops' },
  { id: 'parking', labelKey: 'nav.parking' },
  { id: 'location', labelKey: 'nav.location' },
]

// Page anchors in scroll order, watched to highlight the current navbar link.
export const SECTION_IDS = ['building', 'lobby', 'shops', 'offices', 'residences', 'floor-selector', 'parking', 'location']

// Sections without their own navbar link highlight this one instead.
export const NAV_ALIASES = { lobby: 'building' }
