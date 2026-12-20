import { test } from '@playwright/test'
import { notFoundUrl, pageRoutes, settle, vp, workRoutes } from './helpers'

// Full-page screenshots for MANUAL comparison with plan/previews/R06_<PAGE>_{DESKTOP,MOBILE}.jpg.
// Not a pixel diff: live text ≠ JPEG. Output: test-results/visual/<name>-<width>.png (gitignored).
const shots = [
  ...pageRoutes.map((p) => ({ name: p.path === '/' ? 'home' : p.path.slice(1), url: p.path })),
  { name: 'work-autoportrait', url: workRoutes.find((r) => r.endsWith('/autoportrait')) ?? workRoutes[0] },
  { name: '404', url: notFoundUrl },
]

for (const width of [1440, 390]) {
  test.describe(`visual @${width}`, () => {
    test.use({ viewport: vp(width) })
    for (const s of shots) {
      test(`${s.name}`, async ({ page }) => {
        await page.goto(s.url)
        await settle(page)
        // force lazy images in, then let layout settle
        await page.evaluate(() => { for (const img of Array.from(document.images)) img.loading = 'eager' })
        await page.waitForFunction(() => Array.from(document.images).every((i) => i.complete && i.naturalWidth > 0))
        await page.screenshot({ path: `test-results/visual/${s.name}-${width}.png`, fullPage: true })
      })
    }
  })
}
