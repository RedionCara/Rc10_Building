// Takes pictures of the 3D models with a hidden Microsoft Edge or Chrome window.
// Needs the dev server (npm run dev) and, for .webp, Python with Pillow.
//
//   node scripts/plans/render_views.mjs                       the view from above of every plan, for the site
//   node scripts/plans/render_views.mjs 4B 101 --out some/dir  other places, .png
//   node scripts/plans/render_views.mjs --textures            paints the surfaces (paint.js) again
//   … --rooms living,bath1   from inside these rooms   --preset top|front|back   --size 1200x900   --samples 60
import { execFileSync, spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { SPACES } from '../../src/data/nexus12Manifest.js'

const args = process.argv.slice(2)
const option = (name, fallback) => {
  const at = args.indexOf(`--${name}`)
  return at < 0 ? fallback : args.splice(at, 2)[1]
}
const textures = args.includes('--textures')
const out = option('out')
const rooms = option('rooms')?.split(',') ?? [undefined]
const preset = option('preset', 'iso')
const [w, h] = option('size', '1280x960').split('x').map(Number)
const samples = Number(option('samples', 220))
const site = option('url', 'http://localhost:5173')
const ids = args.length ? args : [...new Set(SPACES.map((s) => s.plan))]

const browser = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium',
].find(existsSync)
if (!browser) throw new Error('Edge or Chrome not found')

const profile = mkdtempSync(join(tmpdir(), 'nexus-render-'))
const child = spawn(browser, ['--headless=new', '--ignore-gpu-blocklist', '--force_high_performance_gpu', '--remote-debugging-port=0', '--no-first-run', `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] })
const address = await new Promise((resolve) => {
  let text = ''
  child.stderr.on('data', (d) => {
    text += d
    const found = text.match(/ws:\/\/\S+/)
    if (found) resolve(found[0])
  })
})
const socket = new WebSocket(address)
await new Promise((resolve) => (socket.onopen = resolve))
const waiting = new Map()
let last = 0
socket.onmessage = ({ data }) => {
  const m = JSON.parse(data)
  if (m.id) waiting.get(m.id)(m)
  else if (m.method === 'Runtime.exceptionThrown') console.error(m.params.exceptionDetails.exception?.description)
  else if (m.method === 'Runtime.consoleAPICalled' && /error|warn/.test(m.params.type)) console.error(m.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 1200))
}
const saveWebp = (file, png, quality) => {
  mkdirSync(dirname(file), { recursive: true })
  execFileSync('python', ['-c', 'import sys, io; from PIL import Image; Image.open(io.BytesIO(sys.stdin.buffer.read())).save(sys.argv[1], quality=int(sys.argv[2]), method=6)', file, String(quality)], { input: png })
}
const send = (method, params = {}, sessionId) => new Promise((resolve) => {
  waiting.set(++last, resolve)
  socket.send(JSON.stringify({ id: last, method, params, sessionId }))
})

try {
  const { targetId } = (await send('Target.createTarget', { url: 'about:blank' })).result
  const { sessionId } = (await send('Target.attachToTarget', { targetId, flatten: true })).result
  const run = async (expression) => {
    const { result } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, sessionId)
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description)
    return result.result.value
  }
  await send('Runtime.enable', {}, sessionId)
  await send('Page.navigate', { url: `${site}/scripts/plans/render.html${textures ? '#textures' : ''}` }, sessionId)
  for (let i = 0; i < 150 && !(await run('window.ready === true')); i++) await new Promise((r) => setTimeout(r, 200))
  if (textures) {
    for (const [name, png] of Object.entries(await run('window.textures'))) saveWebp(`src/assets/textures/${name}.webp`, Buffer.from(png, 'base64'), 78)
  } else for (const id of ids) for (const room of rooms) {
    const png = Buffer.from(await run(`picture('${id}', ${w}, ${h}, ${JSON.stringify({ samples, room, preset })})`), 'base64')
    if (out) {
      mkdirSync(out, { recursive: true })
      writeFileSync(join(out, `${id}-${room ?? preset}.png`), png)
    } else {
      const file = `src/assets/renders/${id}/${room ?? preset}.webp`
      saveWebp(file, png, 82)
    }
  }
  console.log(textures ? 'Textures painted' : `${ids.length * rooms.length} pictures`)
} finally {
  await send('Browser.close')
  await new Promise((resolve) => child.once('exit', resolve))
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
