// @vitest-environment node
import { execSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { getPage, visibleWorks } from '../../src/content'

const dist = join(process.cwd(), 'dist')
const pages = ['about', 'philosophy', 'psychology', 'library', 'meeting', 'studio', 'contacts']

function htmlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n)
    return statSync(p).isDirectory() ? htmlFiles(p) : p.endsWith('.html') ? [p] : []
  })
}

describe('slow: prerender', () => {
  beforeAll(() => {
    // vitest sets NODE_ENV=test; a nested build must be a production build (else dev JSX leaks absolute paths)
    execSync('npm run build', { stdio: 'pipe', timeout: 170_000, env: { ...process.env, NODE_ENV: 'production' } })
  }, 180_000)

  it('writes 20 html files', () => {
    expect(visibleWorks).toHaveLength(11)
    const expected = [
      'index.html',
      '404.html',
      ...pages.map((p) => `${p}/index.html`),
      ...visibleWorks.map((w) => `library/${w.slug}/index.html`),
    ]
    for (const f of expected) expect(existsSync(join(dist, f)), f).toBe(true)
    expect(htmlFiles(dist)).toHaveLength(20)
    expect(existsSync(join(dist, 'server'))).toBe(false)
  })

  it('psychology page has h1 and anchor', () => {
    const html = readFileSync(join(dist, 'psychology/index.html'), 'utf8')
    expect(html).toMatch(/<h1[^>]*>[^<]*Психология/)
    expect(html).toContain('id="P12"')
    const desc = [...html.matchAll(/<meta name="description" content="([^"]*)"/g)].map((m) => m[1])
    expect(desc).toHaveLength(1)
    expect(desc[0]).not.toBe('__DESCRIPTION__')
    expect(desc[0]).toBe(getPage('psychology').seo.description.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'))
  })

  it('one priority (LCP) image per page: first hero image is eager, at most one fetchpriority=high', () => {
    const routes = ['index.html', ...pages.map((p) => `${p}/index.html`)]
    for (const f of routes) {
      const html = readFileSync(join(dist, f), 'utf8')
      const firstImg = html.slice(html.indexOf('<section')).match(/<img\b[^>]*>/)?.[0]
      expect(firstImg, f).toBeTruthy()
      expect(firstImg, f).not.toMatch(/loading="lazy"/)
      expect(firstImg, f).toMatch(/fetchpriority="high"/i)
      expect(html.match(/fetchpriority="high"/gi) ?? [], f).toHaveLength(1)
    }
    for (const w of visibleWorks) {
      const html = readFileSync(join(dist, `library/${w.slug}/index.html`), 'utf8')
      const high = html.match(/fetchpriority="high"/gi) ?? []
      expect(high.length, w.slug).toBe(w.cover ? 1 : 0)
      if (w.cover) {
        // the header cover is the first image on the page and the LCP candidate
        const firstImg = html.slice(html.indexOf('<main')).match(/<img\b[^>]*>/)?.[0] ?? ''
        expect(firstImg, w.slug).toMatch(/fetchpriority="high"/i)
        expect(firstImg, w.slug).not.toMatch(/loading="lazy"/)
      }
    }
  })

  it('404 page', () => {
    expect(readFileSync(join(dist, '404.html'), 'utf8')).toContain('Страница не найдена')
  })

  it('no canonical, robots noindex everywhere', () => {
    for (const f of htmlFiles(dist)) {
      const html = readFileSync(f, 'utf8')
      expect(html, f).not.toContain('rel="canonical"')
      expect(html, f).toContain('noindex')
    }
  })
})
