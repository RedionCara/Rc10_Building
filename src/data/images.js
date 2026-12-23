// Every photo in assets/images, addressable by file name: IMAGES['lobby-hero'].
const files = import.meta.glob('../assets/images/*.webp', { eager: true, import: 'default' })

export const IMAGES = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.split('/').pop().replace('.webp', ''), url]),
)
