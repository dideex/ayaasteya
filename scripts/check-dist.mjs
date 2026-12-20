// Build guard: scans dist/ for private-data leaks and closed-site violations.
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join, extname, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const FORBIDDEN = [
  'chatgpt.com', 'libfile_', 'source_id', '_internal', 'IMG_',
  'legacy_id_map', 'release_policy', 'author_review', 'body_markdown',
  'WEBSITE_DEVELOPER_COPY',
  // absolute local paths / source layout leaks
  '/Users/', '/home/', 'C:\\', 'plan/',
  // development React runtime (a build that inherited NODE_ENV≠production)
  'jsxDEV', 'react-jsx-dev-runtime',
]
// react-dom legitimately contains `_internalRoot`; only that exact token is exempt.
const PATTERNS = FORBIDDEN.map((s) => [s, s === '_internal' ? /_internal(?!Root\b)/ : null])
const TEXT_EXT = new Set(['.html', '.js', '.css', '.json', '.txt', '.xml', '.webmanifest', '.svg', '.mjs'])

function walk(dir) {
  const out = []
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) out.push(...walk(p))
    else out.push(p)
  }
  return out
}

/** The 20 prerendered route files: home, 7 pages, one per visible library work, 404. */
export const PAGE_DIRS = ['about', 'philosophy', 'psychology', 'library', 'meeting', 'studio', 'contacts']
export function expectedRoutes(slugs) {
  return ['index.html', ...PAGE_DIRS.map((p) => `${p}/index.html`), ...slugs.map((s) => `library/${s}/index.html`), '404.html']
}
/** Slugs of works visible in this release (same filter as src/content: card_visible_in_preview + ru, done at content build). */
export function siteSlugs(siteJsonPath) {
  const site = JSON.parse(readFileSync(siteJsonPath, 'utf8'))
  return site.works.map((w) => w.slug)
}

/**
 * @param {string} dir dist directory
 * @param {{ routes?: string[] }} [opts] routes: relative html files that must exist
 */
export function checkDist(dir, opts = {}) {
  const v = []
  if (!existsSync(dir)) return [`${dir}: directory not found`]
  for (const file of walk(dir)) {
    const rel = relative(dir, file)
    const ext = extname(file).toLowerCase()
    if (ext === '.map') v.push(`${rel}: source map is not allowed`)
    for (const [s, re] of PATTERNS) {
      if (re ? re.test(rel) : rel.includes(s)) v.push(`${rel}: forbidden string "${s}" in file path`)
    }
    if (ext === '.ttf') v.push(`${rel}: .ttf font is not allowed`)
    if (rel.includes('WEBSITE_DEVELOPER_COPY')) v.push(`${rel}: source copy file must not be in dist`)
    if (!TEXT_EXT.has(ext)) continue
    const text = readFileSync(file, 'utf8')
    for (const [s, re] of PATTERNS) {
      if (re ? re.test(text) : text.includes(s)) v.push(`${rel}: forbidden string "${s}"`)
    }
    if ((ext === '.js' || ext === '.css' || ext === '.mjs') && /sourceMappingURL/.test(text))
      v.push(`${rel}: sourceMappingURL reference`)
    if (ext === '.css' && /url\(\s*["']?(?:https?:)?\/\//i.test(text))
      v.push(`${rel}: external url() in CSS`)
    if (ext !== '.html') continue
    if (!/<meta\s+name=["']robots["']\s+content=["']noindex,\s*nofollow["']\s*\/?>/i.test(text)
      && !/<meta\s+content=["']noindex,\s*nofollow["']\s+name=["']robots["']\s*\/?>/i.test(text))
      v.push(`${rel}: missing <meta name="robots" content="noindex,nofollow">`)
    const descs = [...text.matchAll(/<meta\b[^>]*\bname=["']description["'][^>]*>/gi)].map((m) => m[0])
    if (descs.length !== 1) v.push(`${rel}: expected exactly one <meta name="description">, found ${descs.length}`)
    else if (!/\bcontent=["']\s*[^"'\s][^"']*["']/i.test(descs[0])) v.push(`${rel}: empty meta description`)
    for (const ph of ['__DESCRIPTION__', '__TITLE__']) if (text.includes(ph)) v.push(`${rel}: unreplaced placeholder ${ph}`)
    if (/rel=["']canonical["']/i.test(text)) v.push(`${rel}: rel="canonical" is not allowed`)
    if (/mailto:/i.test(text)) v.push(`${rel}: mailto: link`)
    if (/\btel:/i.test(text)) v.push(`${rel}: tel: link`)
    for (const m of text.matchAll(/<form\b[^>]*>/gi)) {
      if (!/\brole=["']search["']/i.test(m[0])) v.push(`${rel}: <form> other than role="search"`)
      else if (/\baction\s*=/i.test(m[0])) v.push(`${rel}: <form> with action attribute`)
    }
    if (/\b(?:href|src)=["'](?:https?:)?\/\//i.test(text)) v.push(`${rel}: external href/src`)
  }
  for (const r of opts.routes ?? []) if (!existsSync(join(dir, r))) v.push(`${r}: expected route file is missing`)
  const robots = join(dir, 'robots.txt')
  if (!existsSync(robots) || !/^Disallow:\s*\/\s*$/m.test(readFileSync(robots, 'utf8')))
    v.push('robots.txt: missing "Disallow: /"')
  return v
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = resolve(process.argv[2] ?? 'dist')
  const siteJson = fileURLToPath(new URL('../src/content/site.json', import.meta.url))
  const violations = checkDist(dir, { routes: expectedRoutes(siteSlugs(siteJson)) })
  if (violations.length) {
    console.error(`check-dist: ${violations.length} violation(s):`)
    for (const x of violations) console.error(' - ' + x)
    process.exit(1)
  }
  console.log(`check-dist: OK (${dir})`)
}
