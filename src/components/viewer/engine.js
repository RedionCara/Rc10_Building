import {
  AmbientLight, BackSide, ConstantAlphaFactor, CustomBlending, DirectionalLight, HalfFloatType, Matrix4, Mesh, MeshBasicMaterial,
  NeutralToneMapping, NoBlending, OneMinusConstantAlphaFactor, OrthographicCamera, PCFShadowMap, PerspectiveCamera, Plane, PlaneGeometry, PMREMGenerator,
  PointLight, Quaternion, Scene, ShaderMaterial, SphereGeometry, Vector3, WebGLRenderer, WebGLRenderTarget,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { createMaterials, disposeMaterials, loadTextures } from './materials'
import { MARGIN } from './margin'
import { buildModel, HEIGHT } from './model'

export { loadTextures }

const DEG = Math.PI / 180
const EYE = 1.52

// Camera positions: az turns around the building, pol tips from straight above.
export const PRESETS = {
  iso: { az: 32, pol: 40, fov: 24, cut: 1.3 },
  top: { az: 0, pol: 0, fov: 4, cut: 1.25 },
  front: { az: 0, pol: 58, fov: 24, cut: 1.55 },
  flat: { az: 0, pol: 0, fov: 4, cut: 0.03 }, // the drawing, before its walls rise
  back: { az: 180, pol: 52, fov: 24, cut: 1.55 },
}

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const mix = (a, b, t) => a + (b - a) * t

/**
 * Shows one space at a time: from outside with the top cut away, or from inside
 * its rooms. It draws only when something changes, then keeps adding light
 * samples to the still picture until shadows and edges are soft. Resolves null when
 * `signal` was aborted before it was ready.
 */
export async function createEngine({ box, calm, signal, onFrame = () => {}, onLost = () => {} }) {
  const textures = await loadTextures()
  if (signal?.aborted) return null
  const small = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 600
  const SAMPLES = small ? 16 : 40
  const SKY = small ? 2 : 4

  const renderer = new WebGLRenderer({ alpha: true, antialias: false })
  // Asking for the shader log makes the browser wait for each one.
  renderer.debug.checkShaderErrors = false
  renderer.toneMapping = NeutralToneMapping
  renderer.localClippingEnabled = true
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  renderer.setClearColor(0, 0)
  const canvas = renderer.domElement
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'
  canvas.setAttribute('aria-hidden', 'true')
  box.prepend(canvas)

  const scene = new Scene()
  const camera = new PerspectiveCamera()
  const clip = new Plane(new Vector3(0, -1, 0), 0)
  const materials = createMaterials(clip, textures)
  const pmrem = new PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  scene.environment = pmrem.fromScene(room, 0.04).texture
  pmrem.dispose()
  room.dispose()

  const makeSun = (colour, size) => {
    const light = new DirectionalLight(colour)
    light.castShadow = true
    light.shadow.mapSize.set(size, size)
    light.shadow.autoUpdate = false
    light.shadow.normalBias = 0.03
    light.shadow.bias = -0.0004
    scene.add(light, light.target)
    return light
  }
  const sun = makeSun('#ffe9cf', small ? 1024 : 2048)
  const sky = Array.from({ length: SKY }, () => makeSun('#e6eef7', 1024))
  const lamp = new PointLight('#ffecd6', 0, 0, 1.5)
  lamp.castShadow = true
  lamp.shadow.mapSize.set(512, 512)
  lamp.shadow.autoUpdate = false
  lamp.shadow.normalBias = 0.03
  lamp.shadow.radius = 2
  const ambient = new AmbientLight('#fffaf3', 0)
  scene.add(lamp, ambient)
  const outside = new Mesh(new SphereGeometry(80, 48, 24), new MeshBasicMaterial({ map: textures.town, side: BackSide, toneMapped: false }))
  outside.visible = false
  scene.add(outside)

  // Averages the samples, then shows the average.
  const target = new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: 4 })
  const average = new WebGLRenderTarget(4, 4, { type: HalfFloatType, depthBuffer: false })
  const vertexShader = 'varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0., 1.); }'
  const blend = new ShaderMaterial({
    uniforms: { map: { value: target.texture } },
    vertexShader,
    fragmentShader: 'uniform sampler2D map; varying vec2 at; void main() { gl_FragColor = texture2D(map, at); }',
    blending: CustomBlending, blendSrc: ConstantAlphaFactor, blendDst: OneMinusConstantAlphaFactor, depthTest: false, depthWrite: false, toneMapped: false,
  })
  const show = new ShaderMaterial({
    uniforms: { map: { value: average.texture } },
    vertexShader,
    fragmentShader: `uniform sampler2D map; varying vec2 at;
      void main() {
        vec4 c = texture2D(map, at);
        gl_FragColor = vec4(c.rgb / max(c.a, 0.0001), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor = vec4(gl_FragColor.rgb * c.a, c.a);
      }`,
    blending: NoBlending, depthTest: false, depthWrite: false,
  })
  const flat = new OrthographicCamera()
  const sheet = new Mesh(new PlaneGeometry(2, 2), blend)
  sheet.frustumCulled = false

  let model = null
  let width = 1
  let height = 1
  let frame = 0
  let count = 0 // samples in the average so far
  let stale = true // shadows need drawing again
  let locked = false
  let alive = true
  let loads = 0
  let waiting = true // for the model to be ready to draw
  let limit = SAMPLES
  const view = { ...PRESETS.iso, zoom: 1, inside: 0, x: 0, z: 0, yaw: 0, pitch: -6, fromX: 0, fromZ: 0, slide: 1 }
  let standing = null
  const tweens = new Map()

  const wake = () => {
    if (!frame && alive) frame = requestAnimationFrame(tick)
  }
  const change = () => {
    count = 0
    wake()
  }
  /** Moves numbers of `view` to new values. Resolves false when something else took over. */
  const to = (values, ms) =>
    new Promise((resolve) => {
      for (const key in values) tweens.get(key)?.stop(key)
      const from = Object.fromEntries(Object.keys(values).map((key) => [key, view[key]]))
      const t = { from, values, ms: calm ? 0 : ms, start: null, keys: new Set(Object.keys(values)), resolve }
      t.stop = (key) => {
        t.keys.delete(key)
        tweens.delete(key)
        if (!t.keys.size) resolve(false)
      }
      for (const key in values) tweens.set(key, t)
      change()
    })

  const right = new Vector3()
  const up = new Vector3()
  const back = new Vector3()
  const basis = new Matrix4()
  const spin = { at: new Vector3(), q: new Quaternion() }
  const stand = { at: new Vector3(), q: new Quaternion() }
  const wideFov = () => {
    const aspect = width / height
    return aspect > 1 ? 58 : clamp((2 * Math.atan(Math.tan(37 * DEG) / aspect)) / DEG, 58, 84)
  }

  function aim() {
    const az = view.az * DEG
    const pol = view.pol * DEG
    const fov = view.fov * DEG
    back.set(Math.sin(pol) * Math.sin(az), Math.cos(pol), Math.sin(pol) * Math.cos(az))
    right.set(Math.cos(az), 0, -Math.sin(az))
    up.set(-Math.cos(pol) * Math.sin(az), Math.sin(pol), -Math.cos(pol) * Math.cos(az))
    const tanV = Math.tan(fov / 2)
    const tanH = (tanV * width) / height
    const tall = view.pol < 3 ? 0 : Math.max(view.cut, 1)
    let dist = 0
    for (const x of [-model.width / 2, model.width / 2]) for (const z of [-model.depth / 2, model.depth / 2]) for (const y of [-tall / 2, tall / 2]) {
      const near = x * back.x + y * back.y + z * back.z
      const across = Math.abs(x * right.x + z * right.z)
      const over = Math.abs(x * up.x + y * up.y + z * up.z)
      dist = Math.max(dist, near + (across * MARGIN) / tanH, near + (over * MARGIN) / tanV)
    }
    dist /= view.zoom
    spin.at.set(model.width / 2, tall / 2, model.depth / 2).addScaledVector(back, dist)
    spin.q.setFromRotationMatrix(basis.makeBasis(right, up, back))

    const i = view.inside
    if (i > 0) {
      const yaw = view.yaw * DEG
      stand.at.set(mix(view.fromX, view.x, view.slide), EYE, mix(view.fromZ, view.z, view.slide))
      stand.q.setFromAxisAngle(up.set(0, 1, 0), -yaw).multiply(new Quaternion().setFromAxisAngle(right.set(1, 0, 0), view.pitch * DEG))
    }
    camera.position.copy(spin.at)
    camera.quaternion.copy(spin.q)
    camera.fov = view.fov
    if (i > 0) {
      camera.position.set(mix(spin.at.x, stand.at.x, Math.min(1, i * 1.25)), mix(spin.at.y, stand.at.y, i), mix(spin.at.z, stand.at.z, Math.min(1, i * 1.25)))
      camera.quaternion.slerp(stand.q, i)
      camera.fov = mix(view.fov, wideFov(), i)
    }
    const size = Math.hypot(model.width, model.depth) + 4
    camera.near = i > 0.6 ? 0.06 : Math.max(0.1, dist - size)
    camera.far = i > 0 ? Math.max(200, dist + size) : dist + size
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()

    const cut = i > 0.55 ? mix(view.cut, HEIGHT + 0.4, clamp((i - 0.55) / 0.4, 0, 1)) : view.cut
    if (cut !== clip.constant) {
      clip.constant = cut
      model.cutAt(cut)
      stale = true
    }
    const indoors = cut > HEIGHT
    if (model.high.visible !== indoors) {
      model.high.visible = indoors
      stale = true
    }
    outside.visible = i > 0.7
    outside.position.set(camera.position.x, 0, camera.position.z)
    const lit = clamp((i - 0.6) / 0.4, 0, 1)
    const open = standing?.outside ? 0 : lit
    lamp.intensity = 6.4 * open
    ambient.intensity = 0.5 * open
    scene.environmentIntensity = mix(0.42, 0.34, open)
    renderer.toneMappingExposure = mix(0.98, 1.12, open)
  }

  /** Points the lights for one sample. Sample 0 is the one used while things move. */
  function light(sample) {
    const centre = [model.width / 2, 0, model.depth / 2]
    const reach = Math.hypot(model.width, model.depth) / 2 + 1.2
    const put = (l, x, y, z) => {
      l.target.position.set(...centre)
      l.position.set(centre[0] + x * 40, y * 40, centre[2] + z * 40)
      l.target.updateMatrixWorld()
      const c = l.shadow.camera
      if (c.right !== reach) {
        c.left = c.bottom = -reach
        c.right = c.top = reach
        c.near = 40 - reach - 4
        c.far = 40 + reach + 4
        c.updateProjectionMatrix()
      }
      l.shadow.needsUpdate = true
    }
    const a = sample * 2.399963
    const r = sample ? 0.055 * Math.sqrt((sample % 16) / 16) : 0
    const s = [-0.52 + r * Math.cos(a), 0.74, -0.3 + r * Math.sin(a)]
    const long = Math.hypot(...s)
    put(sun, s[0] / long, s[1] / long, s[2] / long)
    sun.intensity = 3.1
    sky.forEach((l, i) => {
      const n = sample * SKY + i
      const y = 0.2 + 0.78 * ((n * 0.754877 + 0.35) % 1)
      const turn = n * 2.399963 + 0.8
      const flatness = Math.sqrt(1 - y * y)
      put(l, flatness * Math.cos(turn), y, flatness * Math.sin(turn))
      l.intensity = 3.4 / SKY
    })
    if (view.inside > 0.5 && standing) {
      // Every other sample hangs lower, which stands in for light coming back off the walls.
      const low = sample % 2
      const wide = standing.size.map((v) => v * (low ? 0.22 : 0.36))
      const p = sample ? [((sample * 0.754877) % 1) * 2 - 1, ((sample * 0.56984) % 1) * 2 - 1] : [0, 0]
      lamp.position.set(standing.centre[0] + p[0] * wide[0], low ? 1.2 + ((sample * 0.618) % 1) * 0.6 : 2.05, standing.centre[1] + p[1] * wide[1])
      lamp.shadow.needsUpdate = true
    }
  }

  const spot = new Vector3()
  function report() {
    const list = model.places.map((place) => {
      spot.set(place.centre[0], Math.min(view.cut, 0.9), place.centre[1]).project(camera)
      return { id: place.id, x: ((spot.x + 1) / 2) * width, y: ((1 - spot.y) / 2) * height }
    })
    onFrame(list, view.inside > 0.02)
  }

  function draw(sample) {
    if (sample || stale) light(sample)
    // The lights leave their first positions while samples add up, so the next move starts fresh.
    stale = sample > 0
    if (sample) camera.setViewOffset(width, height, ((sample * 0.754877) % 1) - 0.5, ((sample * 0.56984) % 1) - 0.5, width, height)
    else camera.clearViewOffset()
    renderer.setRenderTarget(target)
    renderer.clear()
    renderer.render(scene, camera)
    renderer.autoClear = false
    sheet.material = blend
    blend.blendAlpha = 1 / (sample + 1)
    renderer.setRenderTarget(average)
    renderer.render(sheet, flat)
    sheet.material = show
    renderer.setRenderTarget(null)
    renderer.render(sheet, flat)
    renderer.autoClear = true
  }

  function tick(now) {
    frame = 0
    if (!model || !alive || waiting) return
    let moving = false
    for (const t of new Set(tweens.values())) {
      t.start ??= now
      const p = t.ms ? clamp((now - t.start) / t.ms, 0, 1) : 1
      for (const key of t.keys) view[key] = mix(t.from[key], t.values[key], ease(p))
      moving = true
      if (p === 1) {
        for (const key of t.keys) tweens.delete(key)
        t.resolve(true)
      }
    }
    if (glide && !drag.size) {
      turnBy(glide[0], glide[1])
      glide = Math.hypot(...glide) > 0.03 ? glide.map((v) => v * 0.93) : null
      moving = true
    }
    if (moving) count = 0
    if (count === 0) {
      aim()
      report()
    }
    draw(count)
    count++
    if (tweens.size || glide || count < limit) wake()
  }

  // ---------- turning by hand ----------
  const drag = new Map()
  let glide = null
  let pinch = 0
  function turnBy(dx, dy) {
    if (view.inside > 0.5) {
      view.yaw -= dx * 0.16
      view.pitch = clamp(view.pitch + dy * 0.12, -48, 42)
    } else {
      view.az -= dx * 0.34
      view.pol = clamp(view.pol - dy * 0.26, 0, 78)
      // Leaves the flat view from above as soon as it is turned.
      if (view.fov < 10) to({ fov: PRESETS.iso.fov, cut: PRESETS.iso.cut }, 400)
    }
  }
  const zoomBy = (factor) => {
    if (view.inside > 0.5) return
    view.zoom = clamp(view.zoom * factor, 0.8, 4)
    change()
  }
  const onDown = (e) => {
    if (locked || (e.pointerType === 'mouse' && e.button)) return
    drag.set(e.pointerId, [e.clientX, e.clientY])
    glide = null
    pinch = 0
    box.setPointerCapture?.(e.pointerId)
  }
  const onMove = (e) => {
    const last = drag.get(e.pointerId)
    if (!last) return
    drag.set(e.pointerId, [e.clientX, e.clientY])
    if (drag.size === 2) {
      const [a, b] = [...drag.values()]
      const gap = Math.hypot(a[0] - b[0], a[1] - b[1])
      if (pinch) zoomBy(gap / pinch)
      pinch = gap
      return
    }
    const step = [e.clientX - last[0], e.clientY - last[1]]
    for (const key of ['az', 'pol', 'yaw', 'pitch']) tweens.get(key)?.stop(key)
    turnBy(...step)
    glide = calm ? null : step
    change()
  }
  const onUp = (e) => {
    drag.delete(e.pointerId)
    pinch = 0
    wake()
  }
  const onWheel = (e) => {
    if (locked || !(e.ctrlKey || e.metaKey || box.dataset.wheel === 'zoom')) return
    e.preventDefault()
    zoomBy(Math.exp(-e.deltaY * 0.0014))
  }
  const onContextLost = (e) => {
    e.preventDefault()
    onLost()
  }
  const listeners = [[box, 'pointerdown', onDown], [box, 'pointermove', onMove], [box, 'pointerup', onUp], [box, 'pointercancel', onUp], [canvas, 'webglcontextlost', onContextLost]]
  for (const [node, name, fn] of listeners) node.addEventListener(name, fn)
  box.addEventListener('wheel', onWheel, { passive: false })

  function resize(w = box.clientWidth, h = box.clientHeight, ratio = Math.min(devicePixelRatio, small ? 1.6 : 2)) {
    if (!w || !h) return
    width = w
    height = h
    renderer.setPixelRatio(ratio)
    renderer.setSize(w, h, false)
    target.setSize(Math.round(w * ratio), Math.round(h * ratio))
    average.setSize(Math.round(w * ratio), Math.round(h * ratio))
    count = 0
    // At once, so the canvas is never blank for a frame.
    if (model && !waiting) {
      cancelAnimationFrame(frame)
      frame = 0
      tick(performance.now())
    }
  }
  const observer = new ResizeObserver(() => resize())
  observer.observe(box)

  function setModel(plan, space) {
    if (model) {
      scene.remove(model.low, model.high)
      model.dispose()
    }
    model = buildModel(plan, space, materials)
    model.high.visible = false
    scene.add(model.low, model.high)
    clip.constant = -1
    standing = null
    stale = true
  }

  return {
    /** Shows a space, and says so with `onReady`. With `rise` its walls grow out of the drawing. */
    async load(plan, space, { preset = 'iso', rise = false, onReady } = {}) {
      for (const [key, t] of tweens) t.stop(key)
      glide = null
      const goal = PRESETS[preset]
      const mine = ++loads
      waiting = true
      setModel(plan, space)
      Object.assign(view, { inside: 0, zoom: 1, ...(rise && !calm ? PRESETS.flat : goal) })
      // The graphics card gets everything ready in the background, so the page never stands still.
      aim()
      renderer.setRenderTarget(target)
      const ready = renderer.compileAsync(scene, camera)
      renderer.setRenderTarget(null)
      await ready
      if (!alive || mine !== loads) return
      waiting = false
      change()
      onReady?.()
      if (rise) await to(goal, 1300)
    },
    preset(name, ms = 900) {
      const goal = { ...PRESETS[name], zoom: 1, inside: 0 }
      // The short way round.
      goal.az += Math.round((view.az - goal.az) / 360) * 360
      glide = null
      return to(goal, ms)
    },
    enter(id) {
      const place = model.places.find((p) => p.id === id)
      if (!place) return Promise.resolve(false)
      const { x, z, yaw } = place.stand
      const angle = yaw / DEG
      glide = null
      const first = view.inside < 0.5
      standing = place
      stale = true
      if (first) {
        Object.assign(view, { x, z, fromX: x, fromZ: z, slide: 1, yaw: angle, pitch: -6 })
        return to({ inside: 1 }, 1500)
      }
      // From room to room: a cut, softened by the page.
      Object.assign(view, { x, z, fromX: x, fromZ: z, slide: 1, yaw: angle, pitch: -6 })
      change()
      return Promise.resolve(true)
    },
    turn(dx, dy) {
      if (view.inside > 0.5) return to({ yaw: view.yaw + dx, pitch: clamp(view.pitch + dy, -48, 42) }, 260)
      return to({ az: view.az - dx, pol: clamp(view.pol - dy, 0, 78), ...(view.fov < 10 ? { fov: PRESETS.iso.fov, cut: PRESETS.iso.cut } : {}) }, 260)
    },
    zoom: (factor) => to({ zoom: clamp(view.zoom * factor, 0.8, 4) }, 240),
    lock(on) {
      locked = on
    },
    /** Says again where the rooms are, for points that were not on the page yet. */
    report() {
      if (model && !waiting) report()
    },
    /** A finished picture, for scripts/plans/render_views.mjs. */
    async picture(w, h, { samples = 220, room: id, preset = 'iso', margin = 1 } = {}) {
      observer.disconnect()
      Object.assign(view, PRESETS[preset], { zoom: margin, inside: 0 })
      if (id) {
        const place = model.places.find((p) => p.id === id)
        standing = place
        Object.assign(view, { inside: 1, slide: 1, x: place.stand.x, z: place.stand.z, yaw: place.stand.yaw / DEG, pitch: -6 })
      }
      limit = samples
      stale = true
      resize(w, h, 1)
      cancelAnimationFrame(frame)
      frame = 0
      aim()
      for (let i = 0; i < samples; i++) draw(i)
      return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
    },
    destroy() {
      alive = false
      cancelAnimationFrame(frame)
      for (const [key, t] of tweens) t.stop(key)
      observer.disconnect()
      for (const [node, name, fn] of listeners) node.removeEventListener(name, fn)
      box.removeEventListener('wheel', onWheel)
      model?.dispose()
      disposeMaterials(materials)
      textures.town.dispose()
      outside.material.dispose()
      outside.geometry.dispose()
      for (const l of [sun, ...sky, lamp]) l.dispose()
      for (const thing of [target, average, blend, show, sheet.geometry]) thing.dispose()
      scene.environment.dispose()
      renderer.dispose()
      canvas.remove()
    },
  }
}

