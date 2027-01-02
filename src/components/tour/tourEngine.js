import {
  BackSide,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  CubeCamera,
  CubeTexture,
  DoubleSide,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  NearestFilter,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLCubeRenderTarget,
  WebGLRenderer,
} from 'three'
import { tourImage, tourMesh } from '../../data/tours'

const KEPT = 3 // pictures kept on the graphics card
const LEVEL = -4 // the usual height of the view, in degrees
const levelOf = (p) => p.level ?? LEVEL
const RAD = Math.PI / 180
// Never above 1: rounding could give 1.0000000000000002 just before the end, and a path has no place for that.
const smooth = (t) => Math.min(1, t * t * t * (t * (6 * t - 15) + 10))
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
/** The same direction as `to`, reached from `from` by the shorter turn. */
const nearest = (from, to) => from + ((((to - from) % 360) + 540) % 360) - 180

// Standing still: the picture around the viewer. k fades to another picture; `turn`
// keeps the old one facing the way it was while the new one starts at its best side.
const LOOK = {
  vertexShader: 'varying vec3 dir; void main(){ dir = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }',
  fragmentShader: 'uniform samplerCube a, b; uniform float k; uniform vec2 turn; varying vec3 dir; void main(){ vec4 c = textureCube(a, vec3(dir.x * turn.x - dir.z * turn.y, dir.y, dir.x * turn.y + dir.z * turn.x)); if (k > 0.) c = mix(c, textureCube(b, dir), k); gl_FragColor = vec4(c.rgb, 1.); }',
}
// Flying: both pictures are projected on the shape of the rooms. Each one only
// colours what could be seen from its own point (da, db hold how far that is).
const FLY = {
  vertexShader: 'varying vec3 pos; void main(){ pos = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
  fragmentShader: `
    uniform samplerCube a, b, da, db; uniform vec3 pa, pb; uniform float k; varying vec3 pos;
    float reach(vec4 c){ return dot(c.rgb, vec3(1., 1. / 255., 1. / 65025.)) * 60.; }
    float open(samplerCube d, vec3 v, float l){ return smoothstep(.14 + .02 * l, .05 + .01 * l, l - reach(textureCube(d, v))); }
    // Full weight only away from outlines, where a picture holds the colour of the thing in front.
    float seen(samplerCube d, vec3 v){
      float l = length(v); vec3 n = v / l, x = normalize(cross(n, abs(n.y) < .9 ? vec3(0, 1, 0) : vec3(1, 0, 0))) * .006, y = cross(n, x);
      float o = open(d, n, l);
      return o * (.03 + min(min(open(d, n + x, l), open(d, n - x, l)), min(open(d, n + y, l), open(d, n - y, l))));
    }
    void main(){
      vec3 va = pos - pa, vb = pos - pb;
      float far = step(100., length(va));
      float sa = max(seen(da, va), far), sb = max(seen(db, vb), far);
      float wa = (sa + .0005) * (1. - k), wb = (sb + .0005) * k;
      vec3 c = (textureCube(a, va).rgb * wa + textureCube(b, vb).rgb * wb) / (wa + wb);
      // What neither point can see gets the soft colour of the room, not a piece of something else.
      float lost = 1. - smoothstep(0., .025, max(sa, sb));
      if (lost > 0.) c = mix(c, mix(textureCube(a, va, 8.).rgb, textureCube(b, vb, 8.).rgb, k), lost);
      gl_FragColor = vec4(c, 1.);
    }`,
}
const REACH = {
  vertexShader: 'varying vec3 pos; void main(){ pos = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
  fragmentShader: `uniform vec3 eye; varying vec3 pos;
    void main(){ float d = min(length(pos - eye) / 60., .9999); vec3 c = fract(d * vec3(1., 255., 65025.)); c -= c.yzz * vec3(1. / 255., 1. / 255., 0.); gl_FragColor = vec4(c, 1.); }`,
}

/**
 * Draws a 360° tour in `box`. The marks stay above `footer`, the buttons at the bottom.
 * `onFrame(marks, viewer)` gets the screen position of the
 * points that can be flown to, and where the viewer is and looks; `onFail` is called
 * when a picture cannot be shown.
 */
export function createTour({ box, footer, tour, calm, onFrame, onLook, onFail }) {
  const renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  const canvas = renderer.domElement
  canvas.className = 'absolute inset-0 h-full w-full'
  box.append(canvas)
  const coarse = matchMedia('(pointer: coarse)').matches
  const size = coarse || Math.max(screen.width, screen.height) < 1200 ? 1024 : 1536
  renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 2 : 1.5))

  const camera = new PerspectiveCamera(60, 1, 0.05, 900)
  const uniforms = Object.fromEntries(['a', 'b', 'da', 'db', 'pa', 'pb'].map((n) => [n, { value: null }]))
  uniforms.k = { value: 0 }
  uniforms.turn = { value: new Vector2(1, 0) }
  const look = new ShaderMaterial({ ...LOOK, uniforms, side: BackSide, depthTest: false, depthWrite: false })
  const fly = new ShaderMaterial({ ...FLY, uniforms, side: DoubleSide })
  const reach = new ShaderMaterial({ ...REACH, uniforms: { eye: { value: new Vector3() } }, side: DoubleSide })
  const ball = new Mesh(new SphereGeometry(10, 24, 16), look)
  const horizon = new Mesh(new SphereGeometry(500, 48, 24), fly)
  ball.frustumCulled = horizon.frustumCulled = false
  const still = new Scene()
  still.add(ball)
  const rooms = new Scene()
  rooms.add(horizon)
  let shape = null

  const view = { yaw: 0, pitch: LEVEL, zoom: 1, dyaw: 0, dpitch: 0 }
  let point = null
  let move = null // the flight or fade in progress
  let request = 0
  let frame = 0
  let last = 0
  let gone = false
  const pictures = new Map() // point id -> promise of its cube texture
  const depths = new Map()

  // ---------- loading ----------
  const loadPicture = (id) => {
    const known = pictures.get(id)
    if (known) {
      pictures.delete(id)
      pictures.set(id, known)
      return known
    }
    const job = (async () => {
      const image = new Image()
      image.src = tourImage(tour.folder, id, size)
      await image.decode()
      const rim = tour.rim ?? 0
      const step = size + 2 * rim
      const faces = Array.from({ length: 6 }, (_, i) => {
        const face = document.createElement('canvas')
        face.width = face.height = size
        face.getContext('2d').drawImage(image, (i % 3) * step + rim, Math.floor(i / 3) * step + rim, size, size, 0, 0, size, size)
        return face
      })
      const texture = new CubeTexture(faces)
      texture.minFilter = LinearMipmapLinearFilter
      texture.magFilter = LinearFilter
      texture.generateMipmaps = true
      texture.needsUpdate = true
      if (gone) return texture
      renderer.initTexture(texture)
      for (const face of faces) face.width = 0 // it is on the graphics card now
      return texture
    })()
    job.catch(() => pictures.delete(id))
    pictures.set(id, job)
    return job
  }
  const tidy = () => {
    const inUse = [point?.id, move?.to.id]
    for (const [id, job] of [...pictures]) {
      if (pictures.size <= KEPT) break
      if (inUse.includes(id)) continue
      pictures.delete(id)
      job.then((texture) => texture.dispose(), () => {})
      depths.get(id)?.dispose()
      depths.delete(id)
    }
  }
  const shapeReady = fetch(tourMesh(tour.folder))
    .then((response) => (response.ok ? response.arrayBuffer() : Promise.reject(new Error(response.status))))
    .then((data) => {
      if (gone) return
      const [vertices, corners] = new Uint32Array(data, 0, 2)
      const geometry = new BufferGeometry()
      geometry.setAttribute('position', new BufferAttribute(Float32Array.from(new Int16Array(data, 8, vertices * 3), (v) => v / 1000), 3))
      geometry.setIndex(new BufferAttribute(new Uint16Array(data, 8 + vertices * 6 + ((vertices * 6) % 4), corners), 1))
      shape = new Mesh(geometry, fly)
      shape.frustumCulled = false
      rooms.add(shape)
    })
    .catch((error) => console.warn('The tour will fade between points:', error))

  const depthOf = (p) => {
    if (!depths.has(p.id)) {
      const target = new WebGLCubeRenderTarget(coarse ? 512 : 1024, { minFilter: NearestFilter, magFilter: NearestFilter, generateMipmaps: false })
      const eye = new CubeCamera(0.05, 100, target)
      eye.position.set(...p.at)
      reach.uniforms.eye.value.set(...p.at)
      shape.material = reach
      horizon.visible = false
      renderer.setClearColor(0xffffff, 1)
      eye.update(renderer, rooms)
      horizon.visible = true
      shape.material = fly
      depths.set(p.id, target)
    }
    return depths.get(p.id).texture
  }

  // ---------- drawing ----------
  const fov = () => {
    const wide = 2 * Math.atan(Math.tan(45 * RAD) / camera.aspect) / RAD
    return clamp(camera.aspect > 1 ? Math.max(wide, tour.fov ?? 52) : 84, 40, 86) * view.zoom
  }
  const doorBetween = (p, q) => tour.doors?.find((d) => (d.from === p.id && d.to === q.id) || (d.from === q.id && d.to === p.id))
  /** The turns on the way through a door, in walking order. */
  const doorWay = (from, to) => {
    const door = doorBetween(from, to)
    return door?.from === from.id ? (door.way ?? []) : [...(door?.way ?? [])].reverse()
  }
  // From one room into another there is one mark, on the closest point there.
  const canFlyTo = (p, from) => {
    if (p === from) return false
    if (p.space !== from.space) return Boolean(doorBetween(p, from))
    const away = (q) => Math.hypot(q.at[0] - from.at[0], q.at[2] - from.at[2])
    return p.room === from.room || !tour.points.some((q) => q.room === p.room && away(q) < away(p))
  }
  const mark = new Vector3()
  const draw = (now) => {
    frame = 0
    if (gone) return
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016)
    last = now
    let busy = false
    if (move) {
      const t = clamp((now - move.start) / move.time, 0, 1)
      const k = smooth(t)
      uniforms.k.value = k
      view.pitch = move.pitch + (levelOf(move.to) - move.pitch) * k
      view.zoom = move.zoom + (1 - move.zoom) * k
      if (move.path) {
        camera.position.copy(move.path.getPointAt(k))
        view.yaw = move.yaw[0] + (move.yaw[1] - move.yaw[0]) * k
      }
      if (t === 1) {
        point = move.to
        uniforms.a.value = uniforms.b.value
        uniforms.k.value = 0
        uniforms.turn.value.set(1, 0)
        camera.position.set(...point.at)
        const { done } = move
        move = null
        uniforms.da.value = uniforms.db.value = null
        tidy()
        done()
      }
      busy = true
    } else {
      if (Math.abs(view.dyaw) + Math.abs(view.dpitch) > 0.5) {
        view.yaw += view.dyaw * dt
        view.pitch = clamp(view.pitch + view.dpitch * dt, -85, 85)
        const slow = Math.exp(-4.5 * dt)
        view.dyaw *= slow
        view.dpitch *= slow
        busy = true
      }
    }
    camera.fov = fov()
    camera.updateProjectionMatrix()
    const c = Math.cos(view.pitch * RAD)
    camera.lookAt(
      camera.position.x + Math.cos(view.yaw * RAD) * c,
      camera.position.y + Math.sin(view.pitch * RAD),
      camera.position.z + Math.sin(view.yaw * RAD) * c,
    )
    camera.updateMatrixWorld()
    if (uniforms.a.value) renderer.render(move?.path ? rooms : still, camera)

    const at = move ? null : point
    const pinned = { left: 0, right: 0 }
    onFrame(
      tour.points.map((p) => {
        if (!at || !canFlyTo(p, at)) return { id: p.id }
        const door = p.space !== at.space
        const edge = door ? 80 : 48
        // Through a door the mark stands at the last turn, which can be seen from here.
        const [mx, , mz] = doorWay(at, p).at(-1) ?? p.at
        mark.set(mx, 0.95, mz).project(camera)
        const x = (mark.x * 0.5 + 0.5) * box.clientWidth
        const lies = (0.5 - mark.y * 0.5) * box.clientHeight
        // The mark of a door right in front would lie under the buttons.
        const y = door ? Math.min(lies, low) : lies
        if (mark.z < 1 && x > edge && x < box.clientWidth - edge && y > 90 && y <= low) return { id: p.id, shown: true, x, y }
        if (!door && !tour.sides) return { id: p.id }
        // A door outside the view waits at the side to turn to; with `sides` the other points of the room too.
        const side = nearest(0, Math.atan2(mz - at.at[2], mx - at.at[0]) / RAD - view.yaw) < 0 ? 'left' : 'right'
        const height = Math.max(100, low - 60 - 84 * pinned[side]++)
        return { id: p.id, shown: true, side, x: side === 'left' ? 64 : box.clientWidth - 64, y: height }
      }),
      { x: camera.position.x, z: camera.position.z, yaw: view.yaw },
    )
    if (busy) refresh()
  }
  const refresh = () => {
    frame ||= requestAnimationFrame(draw)
  }
  let low = 0 // the lowest place of a mark
  const fit = () => {
    if (!box.clientWidth) return
    low = box.clientHeight - footer.offsetHeight - 20
    renderer.setSize(box.clientWidth, box.clientHeight, false)
    camera.aspect = box.clientWidth / box.clientHeight
    refresh()
  }
  const sizes = new ResizeObserver(fit)
  sizes.observe(box)
  sizes.observe(footer)
  fit()

  // ---------- looking around ----------
  const fingers = new Map()
  let pinch = 0
  const turn = (dx, dy) => {
    const degrees = camera.fov / box.clientHeight
    view.yaw -= dx * degrees
    view.pitch = clamp(view.pitch + dy * degrees, -85, 85)
    onLook()
    refresh()
  }
  const zoom = (factor) => {
    view.zoom = clamp(view.zoom * factor, 0.45, 1.1)
    refresh()
  }
  const down = (event) => {
    if (event.button) return
    canvas.setPointerCapture(event.pointerId)
    fingers.set(event.pointerId, { x: event.clientX, y: event.clientY, t: event.timeStamp })
    view.dyaw = view.dpitch = 0
    pinch = 0
  }
  const drag = (event) => {
    const f = fingers.get(event.pointerId)
    if (!f) return
    const dx = event.clientX - f.x
    const dy = event.clientY - f.y
    const dt = Math.max(1, event.timeStamp - f.t) / 1000
    fingers.set(event.pointerId, { x: event.clientX, y: event.clientY, t: event.timeStamp })
    if (fingers.size === 2) {
      const [p, q] = [...fingers.values()]
      const gap = Math.hypot(p.x - q.x, p.y - q.y)
      if (pinch) zoom(pinch / gap)
      pinch = gap
      return
    }
    if (move) return
    turn(dx, dy)
    const degrees = camera.fov / box.clientHeight
    view.dyaw = view.dyaw * 0.6 - ((dx * degrees) / dt) * 0.4
    view.dpitch = view.dpitch * 0.6 + ((dy * degrees) / dt) * 0.4
  }
  const up = (event) => {
    const f = fingers.get(event.pointerId)
    fingers.delete(event.pointerId)
    pinch = 0
    if (!f || calm || event.timeStamp - f.t > 80) view.dyaw = view.dpitch = 0
    refresh()
  }
  const wheel = (event) => {
    event.preventDefault()
    zoom(Math.exp(clamp(event.deltaY, -100, 100) * 0.0012))
  }
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', drag)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)
  canvas.addEventListener('wheel', wheel, { passive: false })
  canvas.addEventListener('webglcontextlost', onFail)

  // ---------- moving ----------
  const isNear = (p, q) => p.space === q.space || Boolean(doorBetween(p, q))
  const facing = (p) => (camera.aspect < 0.8 && p.tallYaw) || p.yaw
  const pathTo = (from, to) => {
    // `way` leads to a point, and backwards away from it.
    const stops = [from.at, ...(from.space === to.space ? [...(to.way ?? []), ...[...(from.way ?? [])].reverse()] : doorWay(from, to)), to.at].map((p) => new Vector3(...p))
    return new CatmullRomCurve3(stops, false, 'centripetal')
  }

  /** Goes to a point: flies there inside the same space or through a door, otherwise opens it directly. Resolves to whether it arrived. */
  async function go(id, { direct = false } = {}) {
    const to = tour.points.find((p) => p.id === id)
    const mine = ++request
    let picture
    try {
      picture = await loadPicture(id)
      if (point && !direct && isNear(point, to)) await shapeReady
    } catch (error) {
      if (!gone && mine === request) {
        console.warn('Tour picture:', error)
        if (!point) onFail()
      }
      return false
    }
    while (move && !gone && mine === request) await move.finished
    if (gone || mine !== request) return false
    if (!point) {
      point = to
      uniforms.a.value = picture
      camera.position.set(...to.at)
      view.yaw = facing(to)
      view.pitch = levelOf(to)
      refresh()
      return true
    }
    if (point === to) return true
    let done
    const finished = new Promise((resolve) => (done = resolve))
    view.dyaw = view.dpitch = 0
    uniforms.b.value = picture
    const start = performance.now()
    if (shape && !direct && !calm && isNear(point, to)) {
      const path = pathTo(point, to)
      uniforms.pa.value = new Vector3(...point.at)
      uniforms.pb.value = new Vector3(...to.at)
      uniforms.da.value = depthOf(point)
      uniforms.db.value = depthOf(to)
      const time = clamp(path.getLength() * 620, 2000, 4600)
      move = { to, path, start, time, yaw: [view.yaw, nearest(view.yaw, facing(to))], pitch: view.pitch, zoom: view.zoom, done, finished }
    } else {
      // A quick cross-fade. The new room starts at its best side.
      const back = (view.yaw - facing(to)) * RAD
      uniforms.turn.value.set(Math.cos(back), Math.sin(back))
      view.yaw = facing(to)
      move = { to, start, time: calm ? 1 : 380, pitch: view.pitch, zoom: view.zoom, done, finished }
    }
    refresh()
    await finished
    return !gone
  }

  return {
    go,
    /** Gets everything ready for a flight to a point. */
    async preload(id) {
      const picture = await loadPicture(id).catch(() => null)
      await shapeReady
      if (!picture || !shape || calm) return
      await renderer.compileAsync(rooms, camera)
      for (const p of [point, tour.points.find((q) => q.id === id)]) {
        await new Promise(requestAnimationFrame)
        if (gone || move) return
        depthOf(p)
        refresh()
      }
    },
    /** Brings the other pictures into the browser's cache, one after the other. */
    async fetchAll() {
      for (const { id } of tour.points) {
        if (gone) return
        if (!pictures.has(id)) await fetch(tourImage(tour.folder, id, size), { priority: 'low' }).then((r) => r.blob(), () => {})
      }
    },
    turn: (dyaw, dpitch) => {
      if (move) return
      view.yaw += dyaw
      view.pitch = clamp(view.pitch + dpitch, -85, 85)
      onLook()
      refresh()
    },
    zoom,
    destroy() {
      gone = true
      cancelAnimationFrame(frame)
      sizes.disconnect()
      move?.done()
      canvas.removeEventListener('webglcontextlost', onFail)
      for (const job of pictures.values()) job.then((texture) => texture.dispose(), () => {})
      for (const target of depths.values()) target.dispose()
      for (const mesh of [ball, horizon, shape]) mesh?.geometry.dispose()
      for (const material of [look, fly, reach]) material.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
