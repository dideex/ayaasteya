import { expect, test } from '@playwright/test'
import { allUrls, notFoundUrl, settle, watchConsole } from './helpers'

// Safari-ish smoke (WebKit, iPhone 13 profile, 390 wide). Runs only in the `webkit` project.
for (const url of allUrls) {
  test(`webkit 390: ${url}`, async ({ page }) => {
    const problems = watchConsole(page)
    const res = await page.goto(url)
    expect(res!.status()).toBe(url === notFoundUrl ? 404 : 200)
    await settle(page)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(0)
    expect(problems, problems.join('\n')).toEqual([])
  })
}

test('webkit 390: menu Enter/Escape', async ({ page }) => {
  await page.goto('/library')
  await settle(page)
  const toggle = page.locator('button[aria-controls="mobile-menu"]')
  await toggle.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#mobile-menu')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('#mobile-menu')).toHaveCount(0)
  await expect(toggle).toBeFocused()
})
