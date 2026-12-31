import { readFile, writeFile } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import App from './tmp/ssr/App.js'

// Keep the initial text and styles in the first response on both Pages URLs.
const file = 'dist/index.html'
const html = await readFile(file, 'utf8')
const cssPath = html.match(/<link rel="stylesheet"[^>]+href="\.\/(assets\/[^"]+)"/)?.[1]
const scriptPath = html.match(/<script type="module"[^>]+src="\.\/(assets\/[^"]+)"/)?.[1]
if (!cssPath || !scriptPath) throw new Error('Missing Vite entry assets')

const css = (await readFile('dist/' + cssPath, 'utf8')).replaceAll('../fonts/', './fonts/')
const script = await readFile('dist/' + scriptPath, 'utf8')
if (/<\/script/i.test(script)) throw new Error('Unsafe inline script boundary')
// The portrait already has a high-priority preload in the head.
const markup = renderToString(createElement(App)).replace(/^<link rel="preload" as="image"[^>]*>/, '')
const page = html
  .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`)
  .replace(/<script type="module"[^>]*><\/script>/, '')
  .replace('<div id="root"></div>', () => `<div id="root">${markup}</div>\n    <script type="module">${script}</script>`)

if (!page.includes('<h1 id="name">Danyu LYU</h1>')) throw new Error('Missing initial content')
await writeFile(file, page)
