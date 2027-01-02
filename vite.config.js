import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Needed for the first view, so the browser is told about them before the code runs.
const EARLY = { building: /building-exterior.*\.webp$/, fonts: /(inter-latin-wght|cormorant-garamond-latin-600)-normal.*\.woff2$/ }

let base = '/'
const earlyFiles = {
  name: 'early-files',
  apply: 'build',
  configResolved(config) {
    base = config.base
  },
  transformIndexHtml: {
    order: 'post',
    handler(html, { bundle }) {
      const find = (pattern) => Object.keys(bundle).filter((file) => pattern.test(file))
      const link = (file, attrs) => ({ tag: 'link', attrs: { rel: 'preload', href: base + file, ...attrs }, injectTo: 'head-prepend' })
      return [
        ...find(EARLY.fonts).map((file) => link(file, { as: 'font', type: 'font/woff2', crossorigin: true })),
        ...find(EARLY.building).map((file) => link(file, { as: 'image', type: 'image/webp' })),
      ]
    },
  },
}

/**
 * GitHub Pages serves files, not routes: give each page its own copy of
 * index.html, and use one more for unknown addresses.
 */
const staticPages = {
  name: 'static-pages',
  apply: 'build',
  writeBundle({ dir }) {
    const html = readFileSync(join(dir, 'index.html'), 'utf8')
    writeFileSync(join(dir, '404.html'), html)
    // The building photo is only on the main page.
    writeFileSync(join(dir, 'urban-life.html'), html.replace(/<link rel="preload"[^>]*as="image"[^>]*>\s*/, ''))
  },
}

export default defineConfig({
  plugins: [react(), tailwindcss(), earlyFiles, staticPages],
  // Thousands of large source pictures: watching them keeps the processor busy all day.
  server: { watch: { ignored: ['**/renders/**', '**/guides/**'] } },
})
