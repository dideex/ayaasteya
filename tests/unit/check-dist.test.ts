// @vitest-environment node
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
// @ts-expect-error plain .mjs script
import { checkDist } from '../../scripts/check-dist.mjs'

const HEAD = '<meta name="robots" content="noindex,nofollow">'
const page = (body = '<p>ok</p>', head = HEAD) =>
  `<!doctype html><html lang="ru"><head>${head}</head><body>${body}</body></html>`

let dir: string
const put = (rel: string, content: string) => {
  const p = join(dir, rel)
  mkdirSync(dirname(p), { recursive: true })
  writeFileSync(p, content)
}
const clean = () => {
  put('index.html', page())
  put('robots.txt', 'User-agent: *\nDisallow: /\n')
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'check-dist-'))
})
afterEach(() => rmSync(dir, { recursive: true, force: true }))

describe('checkDist', () => {
  it('clean dir → []', () => {
    clean()
    expect(checkDist(dir)).toEqual([])
  })
  it('forbidden string in html → 1 violation', () => {
    clean()
    put('index.html', page('<p>chatgpt.com</p>'))
    expect(checkDist(dir)).toHaveLength(1)
  })
  it('forbidden string in js / json', () => {
    clean()
    put('assets/a.js', 'var x="libfile_1"')
    put('assets/b.json', '{"k":"body_markdown"}')
    expect(checkDist(dir)).toHaveLength(2)
  })
  it('mailto → 1', () => {
    clean()
    put('index.html', page('<a href="mailto:x">m</a>'))
    expect(checkDist(dir)).toHaveLength(1)
  })
  it('missing noindex → 1', () => {
    clean()
    put('index.html', page('<p>ok</p>', ''))
    expect(checkDist(dir)).toHaveLength(1)
  })
  it('canonical flagged', () => {
    clean()
    put('index.html', page('<p>ok</p>', HEAD + '<link rel="canonical" href="/">'))
    expect(checkDist(dir)).toHaveLength(1)
  })
  it('external href flagged', () => {
    clean()
    put('index.html', page('<a href="https://e.com">x</a>'))
    expect(checkDist(dir)).toHaveLength(1)
  })
  it('form role=search allowed; other form flagged', () => {
    clean()
    put('index.html', page('<form role="search"><input></form>'))
    expect(checkDist(dir)).toEqual([])
    put('index.html', page('<form action="x"><input></form>'))
    expect(checkDist(dir).length).toBeGreaterThan(0)
  })
  it('robots.txt missing Disallow → 1', () => {
    clean()
    put('robots.txt', 'User-agent: *\n')
    expect(checkDist(dir)).toHaveLength(1)
  })
  it('ttf flagged', () => {
    clean()
    put('fonts/a.ttf', 'x')
    expect(checkDist(dir)).toHaveLength(1)
  })
  it('file named WEBSITE_DEVELOPER_COPY flagged', () => {
    clean()
    put('WEBSITE_DEVELOPER_COPY_v0.4.json', '{}')
    expect(checkDist(dir).length).toBeGreaterThan(0)
  })
})

describe('checkDist vendor exemption', () => {
  it('allows react-dom _internalRoot but flags other _internal', () => {
    clean()
    put('assets/v.js', 'this._internalRoot=e')
    expect(checkDist(dir)).toEqual([])
    put('assets/w.js', 'x="_internal_flag"')
    expect(checkDist(dir)).toHaveLength(1)
  })
})
