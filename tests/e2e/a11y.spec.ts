import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { allUrls, settle, site, vp } from './helpers'

for (const width of [1440, 390]) {
  test.describe(`axe @${width}`, () => {
    test.use({ viewport: vp(width) })
    for (const url of allUrls) {
      test(`${url} has no serious/critical violations`, async ({ page }) => {
        await page.goto(url)
        await settle(page)
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze()
        const severe = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
        const report = severe.map((v) => `${v.impact} ${v.id}: ${v.help}\n  ${v.nodes.slice(0, 5).map((n) => n.target.join(' ')).join('\n  ')}`)
        expect(severe, report.join('\n')).toEqual([])
      })
    }
  })
}

test.describe('keyboard', () => {
  for (const width of [1440, 390]) {
    test(`skip link moves focus to #content @${width}`, async ({ page }) => {
      await page.setViewportSize(vp(width))
      await page.goto('/about')
      await settle(page)
      await page.keyboard.press('Tab')
      const skip = page.getByRole('link', { name: site.microcopy.nav.skip })
      await expect(skip).toBeFocused()
      await expect(skip).toBeInViewport()
      await page.keyboard.press('Enter')
      await expect(page.locator('#content')).toBeFocused()
    })
  }

  test('brand link has a space-separated accessible name', async ({ page }) => {
    await page.goto('/about')
    await settle(page)
    // text content (what AT concatenates) must keep a word break between the two lines of the logo
    const text = await page.locator('header a[href="/"]').first().evaluate((el) => el.textContent)
    expect(text).toBe('NOBLE FOX Ая Астея')
    await expect(page.getByRole('banner').getByRole('link', { name: /^NOBLE FOX Ая Астея$/i })).toBeVisible()
  })
})

test.describe('mobile menu @390', () => {
  test.use({ viewport: vp(390) })

  test('opens with Enter, traps focus, background inert, closes with Escape', async ({ page }) => {
    await page.goto('/about')
    await settle(page)
    const toggle = page.locator('button[aria-controls="mobile-menu"]')
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await toggle.focus()
    await page.keyboard.press('Enter')
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    const dialog = page.locator('#mobile-menu')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('link')).toHaveCount(site.pages.length)
    // first item focused, background content inert
    await expect(dialog.getByRole('link').first()).toBeFocused()
    await expect(page.locator('main')).toHaveJSProperty('inert', true)
    // Tab cycling stays within dialog + toggle
    for (let i = 0; i < site.pages.length + 3; i++) {
      await page.keyboard.press('Tab')
      const inside = await page.evaluate(() => {
        const a = document.activeElement
        return !!a && (!!a.closest('#mobile-menu') || a.matches('button[aria-controls="mobile-menu"]'))
      })
      expect(inside, `focus escaped after ${i + 1} Tab`).toBe(true)
    }
    await page.keyboard.press('Escape')
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(dialog).toHaveCount(0)
    await expect(toggle).toBeFocused()
    await expect(page.locator('main')).toHaveJSProperty('inert', false)
  })

  test('navigating from the menu closes it and lands on the route', async ({ page }) => {
    await page.goto('/')
    await settle(page)
    await page.locator('button[aria-controls="mobile-menu"]').click()
    await page.locator('#mobile-menu').getByRole('link', { name: site.microcopy.nav.contacts }).click()
    await expect(page).toHaveURL(/\/contacts$/)
    await expect(page.locator('#mobile-menu')).toHaveCount(0)
  })

  test('tapping the current-route link closes the menu', async ({ page }) => {
    await page.goto('/contacts')
    await settle(page)
    const toggle = page.locator('button[aria-controls="mobile-menu"]')
    await toggle.click()
    await page.locator('#mobile-menu').getByRole('link', { name: site.microcopy.nav.contacts }).click()
    await expect(page.locator('#mobile-menu')).toHaveCount(0)
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(page.locator('main')).toHaveJSProperty('inert', false)
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('')
  })

  test('open menu, resize past the breakpoint → menu closes, page usable', async ({ page }) => {
    await page.goto('/about')
    await settle(page)
    await page.locator('button[aria-controls="mobile-menu"]').click()
    await expect(page.locator('main')).toHaveJSProperty('inert', true)
    await page.setViewportSize({ width: 1100, height: 900 })
    await expect(page.locator('#mobile-menu')).toHaveCount(0)
    await expect(page.locator('main')).toHaveJSProperty('inert', false)
    await expect(page.locator('footer')).toHaveJSProperty('inert', false)
    expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).not.toBe('hidden')
  })
})

test.describe('touch targets @390', () => {
  test.use({ viewport: vp(390) })
  for (const url of allUrls) {
    test(`${url}: interactive elements ≥44×44`, async ({ page }) => {
      await page.goto(url)
      await settle(page)
      const small = await page.evaluate(() => {
        const sel = 'a[href], button, input, select, textarea, summary, [role="button"], [tabindex]:not([tabindex="-1"])'
        const out: string[] = []
        for (const el of Array.from(document.querySelectorAll<HTMLElement>(sel))) {
          let r = el.getBoundingClientRect()
          // stretched-link pattern: an absolutely positioned ::after covers the containing card
          const after = getComputedStyle(el, '::after')
          if (after.content !== 'none' && after.position === 'absolute' && el.offsetParent) {
            const a = (el.offsetParent as HTMLElement).getBoundingClientRect()
            if (a.width * a.height > r.width * r.height) r = a
          }
          const cs = getComputedStyle(el)
          if (r.width === 0 && r.height === 0) continue // not rendered
          if (cs.visibility === 'hidden' || el.closest('[hidden],[inert]')) continue
          // the skip link is visually hidden until focused (measured in the keyboard test)
          if (el.matches('a[href="#content"]') && r.height <= 1) continue
          if (r.width < 44 || r.height < 44) out.push(`${el.tagName.toLowerCase()} "${(el.textContent ?? '').trim().slice(0, 40)}" ${Math.round(r.width)}×${Math.round(r.height)}`)
        }
        return out
      })
      expect(small, small.join('\n')).toEqual([])
    })
  }
})
