// Minimal static server for dist/ (e2e + local QA). Binds to 127.0.0.1 only.
// /x and /x/ → dist/x/index.html; real files as-is; anything else → dist/404.html with status 404.
// Unlike `vite preview`, it never rewrites deep links to the root index.html.
// Text assets are compressed (br/gzip) like on any production static host, so local Lighthouse
// transfer sizes are realistic.
import { createReadStream, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { createBrotliCompress, createGzip } from 'node:zlib'
import { extname, join, normalize, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(fileURLToPath(new URL('../dist', import.meta.url)))
const port = Number(process.env.PORT ?? process.argv[2] ?? 4173)

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.avif': 'image/avif',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
}

function fileAt(p) {
  try {
    const s = statSync(p)
    if (s.isFile()) return p
    if (s.isDirectory()) return fileAt(join(p, 'index.html'))
  } catch { /* missing */ }
  return null
}

function resolvePath(urlPath) {
  let decoded
  try { decoded = decodeURIComponent(urlPath) } catch { return null }
  const abs = normalize(join(root, decoded))
  if (abs !== root && !abs.startsWith(root + sep)) return null
  return fileAt(abs)
}

const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.json', '.txt', '.svg', '.ico'])

function send(req, res, status, file) {
  const accept = String(req.headers['accept-encoding'] ?? '')
  const encoding = !COMPRESSIBLE.has(extname(file)) ? null
    : /\bbr\b/.test(accept) ? 'br' : /\bgzip\b/.test(accept) ? 'gzip' : null
  res.writeHead(status, {
    'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
    'Cache-Control': 'no-cache',
    Vary: 'Accept-Encoding',
    ...(encoding ? { 'Content-Encoding': encoding } : {}),
  })
  if (req.method === 'HEAD') return res.end()
  const body = createReadStream(file)
  if (encoding === 'br') body.pipe(createBrotliCompress()).pipe(res)
  else if (encoding === 'gzip') body.pipe(createGzip()).pipe(res)
  else body.pipe(res)
}

createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  const { pathname } = new URL(req.url ?? '/', 'http://localhost')
  const file = resolvePath(pathname)
  if (file) send(req, res, 200, file)
  else send(req, res, 404, join(root, '404.html'))
}).listen(port, '127.0.0.1', () => {
  console.log(`serve-dist: http://127.0.0.1:${port}/ (root ${root})`)
})
