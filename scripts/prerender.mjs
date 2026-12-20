import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const dist = resolve('dist')
const { render, prerenderPaths } = await import(pathToFileURL(join(dist, 'server/entry-server.js')).href)
const template = await readFile(join(dist, 'index.html'), 'utf8')

const escAttr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const escText = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
// function replacers: avoid `$` special patterns in replacement strings
function inject(tpl, { html, title, description }) {
  const out = tpl
    .replace('<div id="root"></div>', () => `<div id="root">${html}</div>`)
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${escText(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/, () => `<meta name="description" content="${escAttr(description)}" />`)
  if (!out.includes(`<div id="root">${html}`)) throw new Error('root placeholder not found')
  return out
}

let count = 0
for (const path of prerenderPaths) {
  const result = render(path)
  const is404 = path === '/__404'
  if (is404 !== (result.status === 404)) throw new Error(`status mismatch for ${path}: ${result.status}`)
  if (!result.title || !result.description) throw new Error(`missing SEO for ${path}`)
  const file = is404 ? '404.html' : path === '/' ? 'index.html' : join(path.slice(1), 'index.html')
  const target = join(dist, file)
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, inject(template, result))
  count++
}
await rm(join(dist, 'server'), { recursive: true, force: true })
console.log(`prerendered ${count} files`)
