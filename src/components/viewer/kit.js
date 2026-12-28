import { BufferAttribute, BufferGeometry, Color, CylinderGeometry, Matrix3, Matrix4, Mesh, Quaternion, SphereGeometry, Vector3 } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const colours = new Map()
const rgb = (hex) => {
  if (!colours.has(hex)) colours.set(hex, new Color(hex).toArray())
  return colours.get(hex)
}
const UP = new Vector3(0, 1, 0)
const FLOATS = { position: 3, normal: 3, uv: 2, color: 3 }

/**
 * Collects shapes and makes one mesh per material, so a furnished home costs
 * some twenty draw calls. Colours are per shape. `place` moves everything drawn
 * after it; texture coordinates are in metres.
 */
export class Kit {
  constructor() {
    this.sets = new Map()
    this.caps = []
    this.x = 0
    this.z = 0
    this.turn(0)
  }

  turn(angle) {
    this.cos = Math.cos(angle)
    this.sin = Math.sin(angle)
    this.angle = angle
  }

  place(x, z, angle = 0) {
    this.x = x
    this.z = z
    this.turn(angle)
  }

  set(material) {
    if (!this.sets.has(material)) this.sets.set(material, { position: [], normal: [], uv: [], color: [] })
    return this.sets.get(material)
  }

  quad(material, corners, normal, uvs, hex) {
    const s = this.set(material)
    const c = rgb(hex)
    const [nx, ny, nz] = normal
    for (const i of [0, 1, 2, 0, 2, 3]) {
      const [x, y, z] = corners[i]
      s.position.push(this.x + x * this.cos + z * this.sin, y, this.z - x * this.sin + z * this.cos)
      s.normal.push(nx * this.cos + nz * this.sin, ny, -nx * this.sin + nz * this.cos)
      s.uv.push(uvs[i][0], uvs[i][1])
      s.color.push(c[0], c[1], c[2])
    }
  }

  /** `skip` leaves out faces: X x Y y Z z are the +x −x +y −y +z −z sides. */
  box(material, x0, y0, z0, x1, y1, z1, hex = '#ffffff', skip = '') {
    const face = (key, corners, normal, u, v) => {
      if (!skip.includes(key)) this.quad(material, corners, normal, corners.map((p) => [p[u], p[v]]), hex)
    }
    face('X', [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [1, 0, 0], 2, 1)
    face('x', [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0], 2, 1)
    face('Z', [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], 0, 1)
    face('z', [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [0, 0, -1], 0, 1)
    face('Y', [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [0, 1, 0], 0, 2)
    face('y', [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0], 0, 2)
  }

  geometry(material, geometry, matrix, hex) {
    const s = this.set(material)
    const c = rgb(hex)
    const flat = geometry.index ? geometry.toNonIndexed() : geometry
    const placed = new Matrix4().makeRotationY(this.angle).setPosition(this.x, 0, this.z).multiply(matrix)
    const normals = new Matrix3().getNormalMatrix(placed)
    const v = new Vector3()
    const { position, normal, uv } = flat.attributes
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(placed)
      s.position.push(v.x, v.y, v.z)
      v.fromBufferAttribute(normal, i).applyMatrix3(normals).normalize()
      s.normal.push(v.x, v.y, v.z)
      s.uv.push(uv.getX(i), uv.getY(i))
      s.color.push(c[0], c[1], c[2])
    }
  }

  /** A box with soft edges, from its middle at the bottom. `tilt` leans it back, `spin` turns it. */
  soft(material, x, y, z, w, h, d, radius, hex, tilt = 0, spin = 0) {
    const shape = new RoundedBoxGeometry(w, h, d, 2, Math.min(radius, w / 2.01, h / 2.01, d / 2.01))
    const m = new Matrix4().makeRotationY(spin).multiply(new Matrix4().makeRotationX(tilt)).setPosition(x, y + h / 2, z)
    this.geometry(material, shape, m, hex)
  }

  disc(material, x, y, z, radius, h, hex, top = radius, sides = 28) {
    this.geometry(material, new CylinderGeometry(top, radius, h, sides), new Matrix4().setPosition(x, y + h / 2, z), hex)
  }

  ball(material, x, y, z, w, h, d, hex, detail = 10) {
    const m = new Matrix4().makeScale(w / 2, h / 2, d / 2).setPosition(x, y, z)
    this.geometry(material, new SphereGeometry(1, detail * 1.6, detail), m, hex)
  }

  rod(material, a, b, radius, hex, sides = 8) {
    const from = new Vector3(...a)
    const along = new Vector3(...b).sub(from)
    const length = along.length()
    const m = new Matrix4().compose(from.addScaledVector(along, 0.5), new Quaternion().setFromUnitVectors(UP, along.normalize()), new Vector3(1, 1, 1))
    this.geometry(material, new CylinderGeometry(radius, radius, length, sides, 1, false), m, hex)
  }

  /** Closes a tall shape where the building is cut open, between heights y0 and y1. */
  cap(x0, z0, x1, z1, y0, y1, hex) {
    const corners = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]].map(([x, z]) => [this.x + x * this.cos + z * this.sin, this.z - x * this.sin + z * this.cos])
    this.caps.push({ corners, y0, y1, colour: rgb(hex) })
  }

  build(materials, group) {
    for (const [name, set] of this.sets) {
      const geometry = new BufferGeometry()
      for (const key in FLOATS) geometry.setAttribute(key, new BufferAttribute(new Float32Array(set[key]), FLOATS[key]))
      const mesh = new Mesh(geometry, materials[name])
      const { shadow = true } = materials[name].userData
      mesh.castShadow = shadow
      mesh.receiveShadow = true
      group.add(mesh)
    }
    this.sets.clear()
  }
}
