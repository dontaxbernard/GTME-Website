// Renders the page to static HTML after `vite build` and puts it inside #root in
// dist/index.html, so search engines, link previews and AI crawlers read the full
// text without running JavaScript. The browser still renders the app with
// createRoot, which replaces this markup once the scripts load.
import { build } from 'vite'
import { readFile, writeFile, rm } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const out = path.join(root, 'node_modules/.prerender')

// The smallest browser stand-ins that render-time code reads (theme, media queries).
const noop = () => {}
globalThis.window ??= globalThis
globalThis.document ??= { documentElement: { dataset: {} }, addEventListener: noop, removeEventListener: noop, getElementById: () => null, querySelectorAll: () => [], createElement: () => ({ getContext: () => null }) }
globalThis.matchMedia ??= () => ({ matches: false, addEventListener: noop, removeEventListener: noop })
globalThis.localStorage ??= { getItem: () => null, setItem: noop }

await build({
  root, logLevel: 'warn', configFile: path.join(root, 'vite.config.js'),
  build: { ssr: true, outDir: out, emptyOutDir: true, rollupOptions: { input: { entry: path.join(root, 'scripts/prerender-entry.jsx') } } },
})
const { render } = await import(pathToFileURL(path.join(out, 'entry.js')).href)
const html = render()
if (!html.includes('Donta Wade') || html.length < 20000) throw new Error(`Prerender looks wrong (${html.length} chars)`)

const file = path.join(root, 'dist/index.html')
const page = await readFile(file, 'utf8')
const marker = '<div id="root"></div>'
if (!page.includes(marker)) throw new Error('dist/index.html has no empty #root to fill')
await writeFile(file, page.replace(marker, `<div id="root">${html}</div>`))
await rm(out, { recursive: true, force: true })
console.log(`Prerendered ${Math.round(html.length / 1024)} KB of HTML into dist/index.html`)
