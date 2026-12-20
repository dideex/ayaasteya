// @vitest-environment node
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
// @ts-expect-error plain .mjs script
import { checkDist, expectedRoutes, siteSlugs } from '../../scripts/check-dist.mjs'

const ROBOTS = '<meta name="robots" content="noindex,nofollow">'
const DESC = '<meta name="description" content="Описание">'
const HEAD = ROBOTS + DESC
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
    put('index.html', page('<p>ok</p>', DESC))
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

describe('checkDist hardening', () => {
  it('tel: flagged', () => {
    clean()
    put('index.html', page('<a href="tel:+1">t</a>'))
    expect(checkDist(dir)).toHaveLength(1)
  })
  it('form role=search with action flagged', () => {
    clean()
    put('index.html', page('<form role="search" action="/s"></form>'))
    expect(checkDist(dir)).toHaveLength(1)
  })
  it('reversed meta attribute order accepted', () => {
    clean()
    put('index.html', page('<p>ok</p>', '<meta content="noindex,nofollow" name="robots">' + DESC))
    expect(checkDist(dir)).toEqual([])
  })
  it('*.map flagged', () => {
    clean()
    put('assets/a.js.map', '{}')
    expect(checkDist(dir)).toHaveLength(1)
  })
  it('sourceMappingURL flagged in js and css', () => {
    clean()
    put('assets/a.js', 'x\n//# sourceMappingURL=a.js.map')
    put('assets/a.css', 'a{}\n/*# sourceMappingURL=a.css.map */')
    expect(checkDist(dir)).toHaveLength(2)
  })
  it('absolute local paths flagged', () => {
    clean()
    put('assets/a.js', 'f="/Users/someone/proj/src/A.tsx"')
    put('assets/b.js', 'f="/home/u/x"')
    put('assets/c.svg', '<svg><!-- plan/assets/x --></svg>')
    expect(checkDist(dir)).toHaveLength(3)
  })
  it('forbidden names in file paths flagged', () => {
    clean()
    put('img/IMG_1234.webp', 'bin')
    put('img/libfile_9.png', 'bin')
    expect(checkDist(dir)).toHaveLength(2)
  })
  it('external url() in css flagged, relative ok', () => {
    clean()
    put('assets/a.css', 'a{background:url(/img/x.png)}')
    expect(checkDist(dir)).toEqual([])
    put('assets/a.css', 'a{background:url("https://e.com/x.png")}')
    expect(checkDist(dir)).toHaveLength(1)
  })
})

describe('checkDist dev runtime guard', () => {
  it('jsxDEV and react-jsx-dev-runtime flagged', () => {
    clean()
    put('assets/a.js', 'e.jsxDEV("div",{})')
    put('assets/b.js', 'import "react/jsx-dev-runtime";var k="react-jsx-dev-runtime"')
    expect(checkDist(dir)).toHaveLength(2)
  })
})

describe('checkDist meta description', () => {
  it('missing description flagged', () => {
    clean()
    put('index.html', page('<p>ok</p>', ROBOTS))
    expect(checkDist(dir)).toEqual(['index.html: expected exactly one <meta name="description">, found 0'])
  })
  it('duplicate description flagged', () => {
    clean()
    put('index.html', page('<p>ok</p>', HEAD + DESC))
    expect(checkDist(dir)).toHaveLength(1)
  })
  it('empty description flagged', () => {
    clean()
    put('index.html', page('<p>ok</p>', ROBOTS + '<meta name="description" content=" ">'))
    expect(checkDist(dir)).toEqual(['index.html: empty meta description'])
  })
  it('unreplaced placeholders flagged', () => {
    clean()
    put('index.html', page('<p>ok</p>', ROBOTS + '<meta name="description" content="__DESCRIPTION__"><title>__TITLE__</title>'))
    expect(checkDist(dir)).toHaveLength(2)
  })
})

describe('checkDist route files', () => {
  it('expectedRoutes lists 20 files for the 11 visible works', () => {
    const routes = expectedRoutes(siteSlugs(join(process.cwd(), 'src/content/site.json')))
    expect(routes).toHaveLength(20)
    expect(routes).toContain('404.html')
    expect(routes).toContain('library/autoportrait/index.html')
  })
  it('missing route file flagged', () => {
    clean()
    put('404.html', page())
    const v = checkDist(dir, { routes: ['index.html', '404.html', 'about/index.html'] })
    expect(v).toEqual(['about/index.html: expected route file is missing'])
  })
})
