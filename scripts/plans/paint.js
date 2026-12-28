// Paints the surfaces of the 3D models: wood, stone, cloth, plaster and the view
// from the windows. Run with `npm run plans:textures`; the site only loads the results.
const random = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647

function picture(size, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = size[0]
  canvas.height = size[1]
  draw(canvas.getContext('2d', { willReadFrequently: true }), size[0], size[1])
  return canvas
}

function grain(g, w, h, amount, seed) {
  const next = random(seed)
  const image = g.getImageData(0, 0, w, h)
  for (let i = 0; i < image.data.length; i += 4) {
    const k = 1 + (next() - 0.5) * amount
    for (let c = 0; c < 3; c++) image.data[i + c] *= k
  }
  g.putImageData(image, 0, 0)
}

// Soft clouds. Drawn nine times so that the tile has no visible edge.
function clouds(g, w, h, count, alpha, seed, dark = '60,52,44', light = '255,252,246') {
  const next = random(seed)
  for (let i = 0; i < count; i++) {
    const x = next() * w
    const y = next() * h
    const r = (0.08 + next() * 0.22) * w
    const tone = next() < 0.5 ? dark : light
    for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
      const fade = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r)
      fade.addColorStop(0, `rgba(${tone},${alpha})`)
      fade.addColorStop(1, `rgba(${tone},0)`)
      g.fillStyle = fade
      g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2)
    }
  }
}

function streaks(g, x, y, w, h, count, alpha, next) {
  g.save()
  g.beginPath()
  g.rect(x, y, w, h)
  g.clip()
  for (let i = 0; i < count; i++) {
    const at = y + next() * h
    g.strokeStyle = next() < 0.65 ? `rgba(40,22,10,${alpha * next()})` : `rgba(255,232,200,${alpha * next()})`
    g.lineWidth = 0.6 + next() * 1.6
    g.beginPath()
    g.moveTo(x, at)
    g.bezierCurveTo(x + w * 0.3, at + (next() - 0.5) * h * 0.22, x + w * 0.7, at + (next() - 0.5) * h * 0.22, x + w, at)
    g.stroke()
  }
  g.restore()
}

/** Long boards laid along x. */
const boards = (tones, seed) => (g, w, h) => {
  const next = random(seed)
  const rows = 8
  const row = h / rows
  for (let r = 0; r < rows; r++) {
    const shift = next() * w
    for (let n = 0; n < 2; n++) {
      const tone = tones[Math.floor(next() * tones.length)]
      for (const x of [shift + (n * w) / 2 - w, shift + (n * w) / 2]) {
        const same = random(seed + r * 31 + n * 7)
        g.fillStyle = tone
        g.fillRect(x, r * row, w / 2, row)
        streaks(g, x, r * row, w / 2, row, 26, 0.2, same)
        g.fillStyle = 'rgba(30,18,8,0.4)'
        g.fillRect(x, r * row, 1.6, row)
      }
    }
    g.fillStyle = 'rgba(30,18,8,0.36)'
    g.fillRect(0, r * row, w, 1.4)
  }
  grain(g, w, h, 0.07, seed)
}

/** Large stone tiles. */
const tiles = (base, joint, across, seed, dark, light, veins = 0) => (g, w, h) => {
  g.fillStyle = base
  g.fillRect(0, 0, w, h)
  clouds(g, w, h, 34, 0.09, seed, dark, light)
  const next = random(seed + 3)
  for (let i = 0; i < veins; i++) {
    let x = next() * w
    let y = next() * h
    const lean = 0.5 + next() * 0.7
    g.strokeStyle = `rgba(${dark},${0.1 + next() * 0.3})`
    g.lineWidth = 0.6 + next() * 2
    g.beginPath()
    g.moveTo(x, y)
    for (let s = 0; s < 9; s++) {
      x += (next() - 0.15) * w * 0.1
      y += (next() - 0.2) * h * 0.1 * lean
      g.lineTo(x, y)
    }
    g.stroke()
  }
  grain(g, w, h, 0.05, seed)
  g.fillStyle = joint
  for (let i = 0; i < across; i++) {
    g.fillRect((i * w) / across, 0, 2, h)
    g.fillRect(0, (i * h) / across, w, 2)
  }
}

const weave = (contrast, seed) => (g, w, h) => {
  g.fillStyle = '#ffffff'
  g.fillRect(0, 0, w, h)
  for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) {
    g.fillStyle = `rgba(0,0,0,${(((x + y) / 4) % 2) * contrast})`
    g.fillRect(x, y, 4, 4)
  }
  grain(g, w, h, 0.22, seed)
}

/** Sky, hills and a soft town, for the windows. */
function panorama() {
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 1024
  const g = canvas.getContext('2d')
  const sky = g.createLinearGradient(0, 0, 0, 540)
  for (const [at, colour] of [[0, '#6f9cc4'], [0.6, '#b9d0df'], [0.88, '#f0dfc8'], [1, '#f3d3ac']]) sky.addColorStop(at, colour)
  g.fillStyle = sky
  g.fillRect(0, 0, 2048, 1024)
  for (const [base, size, colour] of [[508, 62, '#a9b4bf'], [522, 40, '#8f9ea6']]) {
    g.fillStyle = colour
    g.beginPath()
    g.moveTo(0, 1024)
    for (let x = 0; x <= 2048; x += 8) {
      const a = (x / 2048) * Math.PI * 2
      g.lineTo(x, base - size * (0.45 + 0.3 * Math.sin(a * 3 + base) + 0.18 * Math.sin(a * 7 + 1) + 0.07 * Math.sin(a * 17)))
    }
    g.lineTo(2048, 1024)
    g.fill()
  }
  let n = 7
  const next = () => (n = (n * 16807) % 2147483647) / 2147483647
  for (let row = 0; row < 3; row++) for (let x = -40; x < 2048; ) {
    const w = 34 + next() * 60
    const top = 512 + row * 34 - next() * (34 - row * 6)
    g.fillStyle = ['#d8cdbd', '#c9b7a2', '#b98a6c', '#cfc8be', '#a9a59f'][Math.floor(next() * 5)]
    g.fillRect(x, top, w, 1024 - top)
    g.fillStyle = 'rgba(70,82,96,0.5)'
    for (let wy = top + 7; wy < top + 90; wy += 11) for (let wx = x + 5; wx < x + w - 6; wx += 10) g.fillRect(wx, wy, 5, 6)
    x += w + next() * 16
  }
  for (let i = 0; i < 260; i++) {
    g.fillStyle = next() < 0.5 ? 'rgba(88,108,74,0.9)' : 'rgba(112,128,88,0.9)'
    g.beginPath()
    g.ellipse(next() * 2048, 610 + next() * 60, 14 + next() * 26, 12 + next() * 18, 0, 0, Math.PI * 2)
    g.fill()
  }
  const haze = g.createLinearGradient(0, 470, 0, 700)
  haze.addColorStop(0, 'rgba(245,226,200,0)')
  haze.addColorStop(0.35, 'rgba(245,226,200,0.45)')
  haze.addColorStop(1, 'rgba(225,215,200,0.25)')
  g.fillStyle = haze
  g.fillRect(0, 470, 2048, 554)
  // Soft, as seen past the windows.
  const soft = document.createElement('canvas')
  soft.width = 2048
  soft.height = 1024
  const s = soft.getContext('2d')
  for (let i = 0; i < 24; i++) {
    s.globalAlpha = 1 / (i + 1)
    const r = 4 * Math.sqrt(i / 24)
    s.drawImage(canvas, r * Math.cos(i * 2.4), r * Math.sin(i * 2.4))
  }
  return soft
}


/** Every picture by file name. The size in metres of one tile is in components/viewer/materials.js. */
export const paint = () => ({
  linen: picture([256, 256], weave(0.1, 5)),
  carpet: picture([256, 256], weave(0.05, 37)),
  plaster: picture([512, 512], (g, w, h) => {
    g.fillStyle = '#fff'
    g.fillRect(0, 0, w, h)
    clouds(g, w, h, 26, 0.012, 3)
    grain(g, w, h, 0.025, 3)
  }),
  marble: picture([1024, 1024], tiles('#f1eeea', 'rgba(0,0,0,0)', 1, 11, '128,124,122', '255,255,255', 16)),
  nero: picture([1024, 1024], tiles('#26272a', 'rgba(0,0,0,0)', 1, 23, '205,196,184', '70,70,74', 9)),
  walnut: picture([1024, 512], (g, w, h) => {
    g.fillStyle = '#6b4a33'
    g.fillRect(0, 0, w, h)
    streaks(g, 0, 0, w, h, 260, 0.3, random(41))
    grain(g, w, h, 0.06, 41)
  }),
  oak: picture([1024, 1024], boards(['#b0967a', '#b89f83', '#a58a6e', '#b49a7e', '#ab9175'], 7)),
  smoked: picture([1024, 1024], boards(['#75604f', '#7e6a58', '#6a5646', '#796453'], 17)),
  greyTile: picture([1024, 1024], tiles('#b9b8b6', '#8f8e8c', 2, 13, '90,90,94', '240,240,240', 5)),
  slate: picture([1024, 1024], tiles('#4b4e53', '#393b3f', 2, 19, '20,22,26', '120,122,128', 3)),
  travertine: picture([1024, 1024], tiles('#d9cbb6', '#b9aa94', 2, 29, '150,122,90', '250,242,228', 6)),
  town: panorama(),
})
