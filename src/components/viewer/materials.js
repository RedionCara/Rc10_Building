import { DoubleSide, MeshBasicMaterial, MeshLambertMaterial, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace, Texture, TextureLoader } from 'three'

// Painted by scripts/plans/paint.js.
const files = import.meta.glob('../../assets/textures/*.webp', { eager: true, import: 'default', query: '?url' })
// Width and depth in metres that one picture covers before it repeats.
const TILES = {
  linen: [0.35, 0.35], carpet: [0.5, 0.5], plaster: [3, 3], marble: [2.4, 2.4], nero: [2.4, 2.4], walnut: [2.4, 1.2],
  oak: [3.6, 1.6], smoked: [3.6, 1.6], greyTile: [2.4, 2.4], slate: [2.4, 2.4], travertine: [2.4, 2.4], town: null,
}
let pictures

/** Fetches the pictures once; every viewer shares the files and makes its own textures. */
export async function loadTextures() {
  const loader = new TextureLoader()
  pictures ??= Promise.all(Object.keys(TILES).map(async (name) => [name, (await loader.loadAsync(files[`../../assets/textures/${name}.webp`])).source.data])).catch((error) => {
    pictures = undefined
    throw error
  })
  const list = await pictures
  return Object.fromEntries(
    list.map(([name, image]) => {
      const texture = new Texture(image)
      texture.colorSpace = SRGBColorSpace
      if (TILES[name]) {
        texture.wrapS = texture.wrapT = RepeatWrapping
        texture.repeat.set(1 / TILES[name][0], 1 / TILES[name][1])
        texture.anisotropy = 8
      }
      texture.needsUpdate = true
      return [name, texture]
    }),
  )
}

const GLOW = '#ffe2b8'

/** Everything a model is made of. `clip` is the plane that cuts the building open. */
export function createMaterials(clip, map) {
  const made = {}
  const add = (name, options, { shadow = true, Type = MeshStandardMaterial } = {}) => {
    made[name] = new Type({ vertexColors: true, clippingPlanes: [clip], clipShadows: true, ...(Type === MeshStandardMaterial ? { roughness: 0.9 } : {}), ...options })
    made[name].userData.shadow = shadow
  }

  add('paint', {})
  add('wall', { map: map.plaster })
  add('oakFloor', { roughness: 0.55, map: map.oak })
  add('smokedFloor', { roughness: 0.5, map: map.smoked })
  add('greyTile', { roughness: 0.35, map: map.greyTile })
  add('slate', { roughness: 0.7, map: map.slate })
  add('travertine', { roughness: 0.6, map: map.travertine })
  add('carpet', { roughness: 1, map: map.carpet })
  add('marble', { roughness: 0.22, map: map.marble })
  add('nero', { roughness: 0.25, map: map.nero })
  add('walnut', { roughness: 0.5, map: map.walnut })
  add('fabric', { roughness: 1, map: map.linen })
  add('leather', { roughness: 0.48 })
  add('gloss', { roughness: 0.18 })
  add('metal', { roughness: 0.38, metalness: 0.65 })
  add('steel', { roughness: 0.28, metalness: 0.95 })
  add('mirror', { roughness: 0.32, metalness: 1 })
  add('leaf', { roughness: 0.75, side: DoubleSide })
  add('water', { roughness: 0.06, transparent: true, opacity: 0.86 }, { shadow: false })
  // No shine from the lamps: they would sparkle in every pane.
  add('glass', { transparent: true, opacity: 0.16, depthWrite: false }, { shadow: false, Type: MeshLambertMaterial })
  add('glow', {}, { shadow: false, Type: MeshBasicMaterial })
  made.glow.color.set(GLOW).multiplyScalar(2.2)
  return made
}

export function disposeMaterials(materials) {
  for (const material of Object.values(materials)) {
    material.map?.dispose()
    material.dispose()
  }
}
