// Pictures of the spaces in nexus12Manifest.js. Any file saved as
// src/assets/renders/<space id>/<view>.webp is picked up here and shown on the site.
// `iso` is the 3D view from above; every other view goes to the pictures of the space.
const files = import.meta.glob('../assets/renders/*/*.webp', { eager: true, import: 'default', query: '?url' })

const VIEWS = {}
for (const [path, url] of Object.entries(files)) {
  const [space, file] = path.split('/').slice(-2)
  ;(VIEWS[space] ??= {})[file.replace('.webp', '')] = url
}

/** The 3D view of a space from above. Homes with the same drawing share it. */
export const isoRender = (space) => VIEWS[space.id]?.iso ?? VIEWS[space.plan]?.iso

/** The other pictures of a space: [{ view, src }]. Empty until renders are added. */
export const roomRenders = (space) =>
  Object.entries(VIEWS[space.id] ?? {}).flatMap(([view, src]) => (view === 'iso' ? [] : [{ view, src }]))
