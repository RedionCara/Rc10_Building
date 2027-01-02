import { BackSide, CubeTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, PerspectiveCamera, Scene, ShaderMaterial, SphereGeometry, WebGLRenderer } from 'three'

const RAD = Math.PI / 180
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))

const AROUND = {
  vertexShader: 'varying vec3 dir; void main(){ dir = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }',
  fragmentShader: 'uniform samplerCube sky; varying vec3 dir; void main(){ gl_FragColor = vec4(textureCube(sky, vec3(-dir.x, dir.y, dir.z)).rgb, 1.); }',
}

/** Cuts the sheet into its six faces. Seen from inside, left and right change places. */
function cut(sheet) {
  const step = sheet.naturalWidth / 3
  const size = Math.round((step * 96) / 98)
  const rim = (step - size) / 2
  return [1, 0, 2, 3, 4, 5].map((i) => {
    const face = document.createElement('canvas')
    face.width = face.height = size
    face.getContext('2d').drawImage(sheet, (i % 3) * step + rim, Math.floor(i / 3) * step + rim, size, size, 0, 0, size, size)
    return face
  })
}

/**
 * Looks around from one place. `frame()` gives the picture the view has to fit on, as
 * { x, y, width, height } in the box, so that it takes over from the flight without a jump.
 */
export function createLookAround({ canvas, sheet, look, tan, frame, onLook, onFail }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(pointer: coarse)').matches ? 2 : 1.5))
  const camera = new PerspectiveCamera((2 * Math.atan(tan)) / RAD, 1.6, 0.1, 50)
  camera.rotation.order = 'YXZ'
  const faces = cut(sheet)
  const sky = new CubeTexture(faces)
  sky.minFilter = LinearMipmapLinearFilter
  sky.magFilter = LinearFilter
  sky.generateMipmaps = true
  sky.anisotropy = 4
  sky.needsUpdate = true
  const material = new ShaderMaterial({ ...AROUND, uniforms: { sky: { value: sky } }, side: BackSide, depthTest: false, depthWrite: false })
  const ball = new Mesh(new SphereGeometry(10, 32, 24), material)
  ball.frustumCulled = false
  const scene = new Scene()
  scene.add(ball)
  renderer.initTexture(sky)
  for (const face of faces) face.width = 0 // it is on the graphics card now

  const home = { yaw: Math.atan2(-look[0], -look[2]) / RAD, pitch: Math.atan2(look[1], Math.hypot(look[0], look[2])) / RAD }
  const view = { ...home, dyaw: 0, dpitch: 0 }
  let drag = null
  let request = 0
  let last = 0
  let journey = null // the way back to the first direction

  const draw = (now) => {
    request = 0
    const seconds = Math.min(0.05, (now - last) / 1000)
    last = now
    if (journey) {
      const part = clamp((now - journey.start) / journey.time, 0, 1)
      const eased = part * part * (3 - 2 * part)
      view.yaw = journey.yaw + (home.yaw - journey.yaw) * eased
      view.pitch = journey.pitch + (home.pitch - journey.pitch) * eased
      if (part === 1) {
        journey.done()
        journey = null
      }
    } else if (!drag && (view.dyaw || view.dpitch)) {
      view.yaw += view.dyaw * seconds
      view.pitch = clamp(view.pitch + view.dpitch * seconds, -80, 80)
      const slower = Math.exp(-seconds * 5)
      view.dyaw *= slower
      view.dpitch *= slower
      if (Math.hypot(view.dyaw, view.dpitch) < 0.4) view.dyaw = view.dpitch = 0
    }
    camera.rotation.set(view.pitch * RAD, view.yaw * RAD, 0)
    renderer.render(scene, camera)
    if (journey || view.dyaw || view.dpitch) refresh()
  }
  const refresh = () => {
    if (request) return
    if (!journey && !view.dyaw && !view.dpitch) last = performance.now()
    request = requestAnimationFrame(draw)
  }
  const fit = () => {
    const { clientWidth, clientHeight } = canvas
    if (!clientWidth) return
    const { x, y, width, height } = frame()
    renderer.setSize(clientWidth, clientHeight, false)
    camera.aspect = width / height
    camera.setViewOffset(width, height, -x, -y, clientWidth, clientHeight)
    camera.updateProjectionMatrix()
    draw(performance.now())
  }
  const sizes = new ResizeObserver(fit)
  sizes.observe(canvas)
  fit()

  const turn = (dyaw, dpitch) => {
    if (journey) return
    view.yaw += dyaw
    view.pitch = clamp(view.pitch + dpitch, -80, 80)
    onLook()
    refresh()
  }
  const down = (event) => {
    if (event.button || !event.isPrimary || journey) return
    canvas.setPointerCapture(event.pointerId)
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp }
    view.dyaw = view.dpitch = 0
  }
  const pull = (event) => {
    if (!drag || drag.id !== event.pointerId) return
    const degrees = camera.fov / frame().height
    const [dx, dy] = [(event.clientX - drag.x) * degrees, (event.clientY - drag.y) * degrees]
    const seconds = Math.max(1, event.timeStamp - drag.time) / 1000
    drag = { id: drag.id, x: event.clientX, y: event.clientY, time: event.timeStamp }
    view.dyaw = view.dyaw * 0.6 + (dx / seconds) * 0.4
    view.dpitch = view.dpitch * 0.6 + (dy / seconds) * 0.4
    turn(dx, dy)
  }
  const up = (event) => {
    if (!drag || drag.id !== event.pointerId) return
    if (event.type === 'pointercancel' || event.timeStamp - drag.time > 80) view.dyaw = view.dpitch = 0
    drag = null
    refresh()
  }
  const listeners = { pointerdown: down, pointermove: pull, pointerup: up, pointercancel: up, webglcontextlost: onFail }
  for (const [name, listener] of Object.entries(listeners)) canvas.addEventListener(name, listener)

  return {
    turn,
    /** Looks at the door again; resolves when it does. */
    home(time) {
      view.yaw = home.yaw + ((((view.yaw - home.yaw) % 360) + 540) % 360) - 180
      view.dyaw = view.dpitch = 0
      drag = null
      if (Math.hypot(view.yaw - home.yaw, view.pitch - home.pitch) < 0.1) return Promise.resolve()
      return new Promise((done) => {
        journey = { start: performance.now(), time, yaw: view.yaw, pitch: view.pitch, done }
        refresh()
      })
    },
    destroy() {
      cancelAnimationFrame(request)
      request = -1
      sizes.disconnect()
      for (const [name, listener] of Object.entries(listeners)) canvas.removeEventListener(name, listener)
      journey?.done()
      sky.dispose()
      material.dispose()
      ball.geometry.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
