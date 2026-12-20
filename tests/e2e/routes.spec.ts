import { expect, test } from '@playwright/test'
import { allUrls, knownPaths, notFoundUrl, pageRoutes, settle, site, viewports, vp, watchConsole } from './helpers'

const blocksByPath = new Map(pageRoutes.map((p) => [p.path, p.blocks]))

for (const width of viewports) {
  test.describe(`routes @${width}`, () => {
    test.use({ viewport: vp(width) })

    for (const url of allUrls) {
      test(`${url} renders without overflow or console errors`, async ({ page }) => {
        const problems = watchConsole(page)
        const res = await page.goto(url)
        expect(res, 'navigation response').not.toBeNull()

        if (url === notFoundUrl) {
          expect(res!.status()).toBe(404)
          await expect(page.locator('h1')).toHaveText(site.microcopy.error404.h1)
        } else {
          expect(res!.status()).toBe(200)
          await expect(page.locator('h1')).toHaveCount(1)
        }
        await settle(page)

        const { scrollWidth, innerWidth } = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }))
        expect(scrollWidth, `horizontal overflow at ${width}`).toBeLessThanOrEqual(innerWidth)

        // ≥360px: no heading word is broken mid-word (overflow-wrap: anywhere is allowed only ≤359px)
        if (width >= 360) {
          const broken = await page.evaluate(() => {
            const out: string[] = []
            for (const h of Array.from(document.querySelectorAll('h1, h2, h3'))) {
              const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT)
              for (let n = walker.nextNode(); n; n = walker.nextNode()) {
                const text = n.textContent ?? ''
                for (const m of text.matchAll(/[^\s\u00a0]+/g)) {
                  const r = document.createRange()
                  r.setStart(n, m.index!)
                  r.setEnd(n, m.index! + m[0].length)
                  const tops = new Set(Array.from(r.getClientRects()).filter((q) => q.width > 0).map((q) => Math.round(q.top)))
                  if (tops.size > 1) out.push(m[0])
                }
              }
            }
            return out
          })
          expect(broken, `words split inside headings at ${width}: ${broken.join(', ')}`).toEqual([])
        }

        const blocks = blocksByPath.get(url)
        if (blocks) {
          const ids = await page.locator('main section[id]').evaluateAll((els) => els.map((e) => e.id))
          expect(ids).toEqual(blocks)
        }

        expect(problems, problems.join('\n')).toEqual([])
      })
    }
  })
}

test('crawl: every internal link points to an existing route', async ({ page }) => {
  const bad: string[] = []
  const seen = new Set<string>()
  for (const url of allUrls) {
    await page.goto(url)
    const hrefs = await page.locator('a[href^="/"]').evaluateAll((els) => els.map((e) => e.getAttribute('href')!))
    for (const href of hrefs) {
      const u = new URL(href, 'http://x')
      const path = u.pathname.length > 1 ? u.pathname.replace(/\/+$/, '') : u.pathname
      seen.add(path)
      if (!knownPaths.has(path)) bad.push(`${url} → ${href}`)
      if (u.hash) {
        // in-page anchors on the target route must exist
        const target = u.hash.slice(1)
        if (path === url && (await page.locator(`[id="${target}"]`).count()) === 0) bad.push(`${url} → ${href} (missing #${target})`)
      }
    }
  }
  expect(bad, bad.join('\n')).toEqual([])
  expect(seen.size).toBeGreaterThanOrEqual(8)
})

test('every real route answers 200 directly (no SPA fallback)', async ({ request }) => {
  for (const url of [...knownPaths, ...[...knownPaths].filter((p) => p !== '/').map((p) => `${p}/`)]) {
    const res = await request.get(url)
    expect(res.status(), url).toBe(200)
  }
  const nope = await request.get(notFoundUrl)
  expect(nope.status()).toBe(404)
  expect(await nope.text()).toContain(site.microcopy.error404.h1)
})

for (const suffix of ['/', '/index.html']) {
  test(`/about${suffix} hydrates as /about without console errors`, async ({ page }) => {
    const problems = watchConsole(page)
    const res = await page.goto(`/about${suffix}`)
    expect(res!.status()).toBe(200)
    await settle(page)
    await expect(page).toHaveURL(/\/about$/)
    await expect(page.locator('h1')).toHaveText(site.pages.find((p) => p.route === '/about')!.h1)
    await expect(page.locator('#A01')).toBeVisible()
    expect(problems, problems.join('\n')).toEqual([])
  })
}
