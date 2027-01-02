import { readdirSync } from 'fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

// The guides (decision 0070): each Markdown file in docs/guides/ is a page with live examples,
// reached from the site's navigation.

// Every guide, so a new one is checked without being listed here
const guides = readdirSync('docs/guides')
  .filter((file) => file.endsWith('.md') && file !== 'README.md')
  .map((file) => file.replace(/\.md$/, ''))

test.use({ reducedMotion: 'reduce' })

test('the site navigation leads to every guide', async ({ page }) => {
  await page.goto('/tokens')
  await page.getByRole('link', { name: 'Guides' }).first().click()
  await expect(page.getByRole('heading', { level: 1, name: 'Guides' })).toBeVisible()
  const sidebar = page.getByRole('navigation', { name: 'Guides' })
  await expect(sidebar.getByRole('link')).toHaveCount(guides.length)
  await sidebar.getByRole('link', { name: 'Density' }).click()
  await expect(page).toHaveURL(/\/guides\/density$/)
  await expect(sidebar.getByRole('link', { name: 'Density' })).toHaveAttribute('aria-current', 'page')
})

test('a guide fills in token values and shows live examples', async ({ page }) => {
  await page.goto('/guides/density')
  await expect(page.getByRole('row', { name: 'Small 24px 32px' })).toBeVisible()
  const small = (density: string) => page.locator(`[data-density-preview="${density}"]`).getByRole('button', { name: 'Small' })
  // The table says what the live controls do
  expect((await small('compact').boundingBox())?.height).toBe(24)
  expect((await small('default').boundingBox())?.height).toBe(32)
})

for (const guide of guides) {
  for (const theme of ['light', 'dark'] as const) {
    test(`${guide} has no accessibility violations in ${theme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
      await page.goto(`/guides/${guide}`)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
      expect(violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(' ')}`))).toEqual([])
    })
  }

  // A phone, a tablet (the narrowest with the full navigation) and a small laptop
  for (const width of [390, 768, 1024]) {
    test(`${guide} fits a ${width}px screen`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(`/guides/${guide}`)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    })
  }
}
