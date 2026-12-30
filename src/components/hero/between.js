import { HEIGHT, RING_CAMERAS, WIDTH } from '../selector/facade'

// Draws the building as the camera sees it anywhere between two pictures. Every dot of
// both pictures is moved to where that camera sees it, which is known from how far away
// it is, and the two results are laid over each other. So the building turns without
// steps, however slowly, although the pictures themselves are 2 degrees apart.

/** Size of the distance pictures. They hold 1 / distance: white is NEAR metres away, black is endless. */
const [COLUMNS, ROWS] = [480, 300]
const NEAR = 40
/** Pairs of pictures that stay on the graphics card. */
const KEPT = 10

const MOVE = `#version 300 es
precision highp float;
uniform highp sampler2D far;
uniform vec2 turn;                 // sine and cosine of the angle between the picture and the camera
uniform vec4 camera;               // distance to the tower, height, scale, middle
uniform vec2 pitch;                // sine and cosine
out vec2 spot; out float close;
void main() {
  ivec2 size = ivec2(${COLUMNS}, ${ROWS});
  ivec2 at = ivec2(gl_VertexID % (size.x + 2), gl_VertexID / (size.x + 2)) - 1;
  close = texelFetch(far, clamp(at, ivec2(0), size - 1), 0).r;
  spot = clamp((vec2(at) + .5) / vec2(size), 0., 1.);
  float z = ${NEAR}. / max(close, .0004);
  float side = (spot.x - .5) * ${WIDTH}. / camera.z * z;
  float rise = ((.5 - spot.y) * ${HEIGHT}. / camera.z + camera.w) * z;
  float ahead = z * pitch.y - rise * pitch.x - camera.x;
  float up = z * pitch.x + rise * pitch.y;
  float side2 = side * turn.y - ahead * turn.x;
  float ahead2 = side * turn.x + ahead * turn.y + camera.x;
  float z2 = max(ahead2 * pitch.y + up * pitch.x, 1.);
  vec2 seen = vec2(side2, up * pitch.y - ahead2 * pitch.x) / z2;
  gl_Position = vec4(seen.x * camera.z / ${WIDTH / 2}., (seen.y - camera.w) * camera.z / ${HEIGHT / 2}., 1. - 2. * min(1., ${NEAR}. / z2), 1.);
}`
// The mesh is torn where something stands in front of something else: there the picture knows nothing.
const COLOUR = `#version 300 es
precision highp float;
uniform highp sampler2D far; uniform sampler2D picture;
in vec2 spot; in float close; out vec4 colour;
void main() {
  float there = texelFetch(far, ivec2(min(spot, .9999) * vec2(${COLUMNS}, ${ROWS})), 0).r;
  float whole = 1. - smoothstep(.008, .016, abs(there - close));
  vec2 x = dFdx(spot) * OUT_SIZE, y = dFdy(spot) * OUT_SIZE;
  float area = x.y * y.x - x.x * y.y;                       // 1: as large as it was, below 0: turned inside out
  float even = 2. * area / (dot(x, x) + dot(y, y));         // 1: the same in every direction
  float kept = smoothstep(.75, .93, even) * smoothstep(.5, .8, area) * smoothstep(2.2, 1.6, area);
  colour = vec4(texture(picture, spot).rgb, max(whole, kept) * .9 + .1);
}`
const COVER = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID % 2, gl_VertexID / 2) * 4. - 1., 0., 1.); }`
const JOIN = `#version 300 es
precision highp float;
uniform sampler2D a, b; uniform highp sampler2D da, db; uniform float part; out vec4 colour;
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  vec4 ca = texelFetch(a, at, 0), cb = texelFetch(b, at, 0);
  float za = texelFetch(da, at, 0).r, zb = texelFetch(db, at, 0).r;
  float wa = max(ca.a - .1, 0.), wb = max(cb.a - .1, 0.);
  // Where both know something, the nearer thing hides the other. Where neither does, it is what lies behind.
  float front = smoothstep(.01, .03, abs(za - zb)) * min(1., min(wa, wb) * 4.);
  bool first = za < zb;
  float ka = wa * (first ? 1. : 1. - .97 * front) + (ca.a > 0. ? (first ? .0002 : .002) : 0.);
  float kb = wb * (first ? 1. - .97 * front : 1.) + (cb.a > 0. ? (first ? .002 : .0002) : 0.);
  ka *= 1. - part; kb *= part;
  colour = vec4((ca.rgb * ka + cb.rgb * kb) / max(ka + kb, 1e-6), 1.);
}`

/** Nothing when the browser cannot do it; then the nearest picture is shown instead. */
export function createBetween(width) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = (width * HEIGHT) / WIDTH
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' })
  if (!gl) return null

  const program = (...sources) => {
    const made = gl.createProgram()
    sources.forEach((source, i) => {
      const shader = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER)
      gl.shaderSource(shader, source.replaceAll('OUT_SIZE', `vec2(${canvas.width}., ${canvas.height}.)`))
      gl.compileShader(shader)
      gl.attachShader(made, shader)
    })
    gl.linkProgram(made)
    if (!gl.getProgramParameter(made, gl.LINK_STATUS)) return null
    gl.useProgram(made)
    const names = Array.from({ length: gl.getProgramParameter(made, gl.ACTIVE_UNIFORMS) }, (_, i) => gl.getActiveUniform(made, i).name)
    return { made, ...Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(made, name)])) }
  }
  const move = program(MOVE, COLOUR)
  const join = program(COVER, JOIN)
  if (!move || !join) return null
  gl.useProgram(move.made)
  gl.uniform1i(move.far, 1)
  gl.useProgram(join.made)
  ;['a', 'b', 'da', 'db'].forEach((name, i) => gl.uniform1i(join[name], i))

  const texture = (filter) => {
    const made = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, made)
    for (const [name, value] of [['MIN_FILTER', filter], ['MAG_FILTER', filter], ['WRAP_S', gl.CLAMP_TO_EDGE], ['WRAP_T', gl.CLAMP_TO_EDGE]])
      gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_${name}`], value)
    return made
  }
  const layers = [0, 1].map(() => {
    const frame = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame)
    const colour = texture(gl.NEAREST)
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, canvas.width, canvas.height)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, colour, 0)
    const depth = texture(gl.NEAREST)
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, canvas.width, canvas.height)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0)
    return { frame, colour, depth }
  })

  // The mesh: a point in the middle of every dot of the distance picture, and one more all round.
  const across = COLUMNS + 2
  const corners = new Uint32Array((COLUMNS + 1) * (ROWS + 1) * 6)
  for (let y = 0, i = 0; y <= ROWS; y++)
    for (let x = 0; x <= COLUMNS; x++) {
      const p = y * across + x
      corners.set([p, p + across, p + 1, p + 1, p + across, p + across + 1], i)
      i += 6
    }
  gl.bindVertexArray(gl.createVertexArray())
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, corners, gl.STATIC_DRAW)
  gl.viewport(0, 0, canvas.width, canvas.height)
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE)
  gl.disable(gl.DITHER)

  const pairs = new Map()
  const bind = (unit, made) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, made)
  }

  return {
    canvas,
    lost: () => gl.isContextLost(),
    has: (key) => pairs.has(key),
    /** Puts a picture and its distances on the graphics card. */
    add(key, picture, far) {
      this.remove(key)
      gl.activeTexture(gl.TEXTURE0)
      const colour = texture(gl.LINEAR)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, picture)
      const distance = texture(gl.NEAREST)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, far)
      pairs.set(key, { colour, distance })
      for (const old of pairs.keys()) if (pairs.size > KEPT) this.remove(old)
    },
    remove(key) {
      const pair = pairs.get(key)
      if (!pair) return
      gl.deleteTexture(pair.colour)
      gl.deleteTexture(pair.distance)
      pairs.delete(key)
    },
    /** `a` and `b`: a key and the angle it was taken from, in degrees. The camera is at `angle`. */
    draw(ring, a, b, angle) {
      const { distance, height, pitch, tan, middle } = RING_CAMERAS[ring]
      gl.useProgram(move.made)
      gl.uniform4f(move.camera, distance, height, HEIGHT / 2 / tan, middle)
      gl.uniform2f(move.pitch, Math.sin(pitch), Math.cos(pitch))
      gl.enable(gl.DEPTH_TEST)
      gl.clearColor(0, 0, 0, 0)
      ;[a, b].forEach((side, i) => {
        const pair = pairs.get(side.key)
        // The ones in use are the last to go.
        pairs.delete(side.key)
        pairs.set(side.key, pair)
        const turn = ((angle - side.angle) * Math.PI) / 180
        gl.bindFramebuffer(gl.FRAMEBUFFER, layers[i].frame)
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
        bind(0, pair.colour)
        bind(1, pair.distance)
        gl.uniform2f(move.turn, Math.sin(turn), Math.cos(turn))
        gl.drawElements(gl.TRIANGLES, corners.length, gl.UNSIGNED_INT, 0)
      })
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.disable(gl.DEPTH_TEST)
      gl.useProgram(join.made)
      ;[layers[0].colour, layers[1].colour, layers[0].depth, layers[1].depth].forEach((made, i) => bind(i, made))
      gl.uniform1f(join.part, (angle - a.angle) / (b.angle - a.angle))
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    close: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  }
}

/** The distance pictures of one file: how many, how long each one is, and then the pictures. */
export async function readDistances(url) {
  const all = await (await fetch(url)).arrayBuffer()
  const [count] = new Uint32Array(all, 0, 1)
  let start = 4 + count * 4
  return Array.from(new Uint32Array(all, 4, count), (length) => new Blob([all.slice(start, (start += length))], { type: 'image/webp' }))
}

/** A picture ready for the graphics card, prepared without holding up the page. */
export const prepare = (source) => createImageBitmap(source, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })
