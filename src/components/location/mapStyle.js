// The look of the location map: midnight ground, slate streets, copper light on
// Rruga Xhanfize Keko and on the buildings beside it. Map data: OpenFreeMap, which is free, needs no key and
// credits OpenStreetMap (the credit is shown in the corner of the map).
import { STREET } from '../../data/contact'

const SOURCE = 'https://tiles.openfreemap.org/planet'
const GLYPHS = 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf'

/** Line width that grows with the zoom level. */
const width = (at13, at16, at18) => ['interpolate', ['exponential', 1.5], ['zoom'], 13, at13, 16, at16, 18, at18]
const kinds = (...values) => ['match', ['get', 'class'], values, true, false]
const round = { 'line-cap': 'round', 'line-join': 'round' }

const fill = (id, layer, color, filter) => ({
  id,
  type: 'fill',
  source: 'map',
  'source-layer': layer,
  ...(filter && { filter }),
  paint: { 'fill-color': color },
})
const road = (id, filter, color, widths) => ({
  id,
  type: 'line',
  source: 'map',
  'source-layer': 'transportation',
  filter,
  layout: round,
  paint: { 'line-color': color, 'line-width': widths },
})
const glow = (id, paint) => ({
  id,
  type: 'line',
  source: 'map',
  'source-layer': 'transportation_name',
  filter: ['==', ['get', 'name'], STREET],
  layout: round,
  paint,
})
const label = (id, layer, filter, layout, color) => ({
  id,
  type: 'symbol',
  source: 'map',
  'source-layer': layer,
  filter,
  layout: { 'text-field': ['get', 'name'], 'text-font': ['Noto Sans Regular'], ...layout },
  paint: { 'text-color': color, 'text-halo-color': '#0d1827', 'text-halo-width': 1.6 },
})

const buildings = (id, source, color, raise) => ({
  id,
  type: 'fill-extrusion',
  ...source,
  minzoom: 14,
  paint: {
    'fill-extrusion-color': color,
    'fill-extrusion-height': ['+', ['coalesce', ['get', 'render_height'], 8], raise],
    'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
    'fill-extrusion-opacity': 0.95,
  },
})

/** `center`: [longitude, latitude] of the pin. */
export const mapStyle = (center) => ({
  version: 8,
  glyphs: GLYPHS,
  sources: {
    map: { type: 'vector', url: SOURCE },
    lit: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } }, // filled by lightStreet
  },
  light: { anchor: 'viewport', color: '#ffe3c4', intensity: 0.35, position: [1.3, 210, 35] },
  layers: [
    { id: 'ground', type: 'background', paint: { 'background-color': '#13202f' } },
    fill('green', 'landcover', '#19302f', kinds('wood', 'grass')),
    fill('park', 'park', '#19302f'),
    fill('school', 'landuse', '#1a293c', kinds('school', 'university', 'hospital')),
    fill('water', 'water', '#0a1422'),
    road('paths', kinds('path', 'track'), '#25354a', width(0.4, 1.4, 4)),
    road('streets', kinds('minor', 'service'), '#3b4b61', width(0.7, 5, 17)),
    road('main-streets', kinds('motorway', 'trunk', 'primary', 'secondary', 'tertiary'), '#56667c', width(1.8, 9, 30)),
    glow('glow', { 'line-color': '#c87a4a', 'line-width': width(8, 30, 80), 'line-blur': width(7, 26, 60), 'line-opacity': 0.6 }),
    glow('glow-street', { 'line-color': '#a96a40', 'line-width': width(2.4, 9, 30) }),
    glow('glow-core', { 'line-color': '#ffdcae', 'line-width': width(0.8, 2.2, 6), 'line-blur': 0.6 }),
    buildings('buildings', { source: 'map', 'source-layer': 'building' }, '#3a4a60', 0),
    buildings('lit-buildings', { source: 'lit' }, '#b3947c', 0.4),
    label(
      'street-names',
      'transportation_name',
      kinds('primary', 'secondary', 'tertiary', 'minor'),
      { 'symbol-placement': 'line', 'text-size': ['interpolate', ['linear'], ['zoom'], 14, 11, 17, 14], 'text-letter-spacing': 0.02, 'text-pitch-alignment': 'viewport' },
      '#e9e4da',
    ),
    label('places', 'place', ['all', kinds('suburb', 'neighbourhood', 'quarter'), ['>', ['distance', { type: 'Point', coordinates: center }], 250]], { 'text-size': 13, 'text-max-width': 8 }, '#e5be92'),
  ],
})

const REACH = 380 // metres of street, each way from the pin, that is lit
const DEPTH = 62 // metres from the street to the buildings that catch its light

/**
 * Lights the buildings beside the street. The map service joins buildings into
 * large groups, so they are taken apart here and measured one by one.
 */
export function lightStreet(map, [lng, lat]) {
  const eastMetres = 111320 * Math.cos((lat * Math.PI) / 180)
  const metres = ([x, y]) => [(x - lng) * eastMetres, (y - lat) * 110574]
  const parts = ({ geometry: { type, coordinates } }) => (type.startsWith('Multi') ? coordinates : [coordinates])

  const street = map
    .querySourceFeatures('map', { sourceLayer: 'transportation_name', filter: ['==', ['get', 'name'], STREET] })
    .flatMap(parts)
    .flatMap((line) => line.slice(1).map((end, index) => [metres(line[index]), metres(end)]))

  const nearStreet = ([x, y]) =>
    Math.hypot(x, y) < REACH &&
    street.some(([[ax, ay], [bx, by]]) => {
      const [dx, dy] = [bx - ax, by - ay]
      const along = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)))
      return Math.hypot(x - ax - along * dx, y - ay - along * dy) < DEPTH
    })

  const features = map.querySourceFeatures('map', { sourceLayer: 'building' }).flatMap((feature) =>
    parts(feature)
      .filter(([outline]) => {
        const corners = outline.slice(1).map(metres)
        const middle = [0, 1].map((axis) => corners.reduce((sum, corner) => sum + corner[axis], 0) / corners.length)
        return nearStreet(middle)
      })
      .map((coordinates) => ({ type: 'Feature', properties: { ...feature.properties }, geometry: { type: 'Polygon', coordinates } })),
  )
  map.getSource('lit').setData({ type: 'FeatureCollection', features })
}
