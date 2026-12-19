import { expect, test, type Locator, type Page } from '@playwright/test'

// Density as a token mode (decision 0032, #191): data-co-density on an element changes control
// heights, control insets and row heights (decision 0051) for everything inside it, and nothing
// outside it. Uses
// pages/fixtures/density.tsx, which loads tokens.css through the docs site.

const height = (locator: Locator) => locator.evaluate((el) => el.getBoundingClientRect().height)
const paddingLeft = (locator: Locator) => locator.evaluate((el) => parseFloat(getComputedStyle(el).paddingLeft))

const region = (page: Page, density: string) => page.locator(`[data-density-preview="${density}"]`)
const button = (page: Page, density: string, name: string) => region(page, density).getByRole('button', { name, exact: true })

test.beforeEach(async ({ page }) => {
  await page.goto('/fixtures/density')
})

test('control heights move one 8px step per context (decision 0034)', async ({ page }) => {
  const heights = async (density: string) =>
    Promise.all(['Small', 'Medium', 'Large'].map((name) => height(button(page, density, name))))
  expect(await heights('compact')).toEqual([24, 32, 40])
  expect(await heights('default')).toEqual([32, 40, 48])
  expect(await heights('comfortable')).toEqual([40, 48, 56])
})

test('fields take the large control height in each context', async ({ page }) => {
  const field = (density: string) => region(page, density).getByRole('textbox', { name: 'Payee' })
  expect(await height(field('compact'))).toBe(40)
  expect(await height(field('default'))).toBe(48)
  expect(await height(field('comfortable'))).toBe(56)
})

test('the inset inside controls moves one step with them', async ({ page }) => {
  // A medium Button's sides are space.inset.lg: 12, 16 and 20px
  const sides = await Promise.all(['compact', 'default', 'comfortable'].map((d) => paddingLeft(button(page, d, 'Medium'))))
  expect(sides).toEqual([12, 16, 20])
})

test('a region changes only what is inside it, and a nested default resets it', async ({ page }) => {
  expect(await height(page.locator('[data-outside]').getByRole('button'))).toBe(40)
  expect(await height(page.locator('[data-nested-reset]').getByRole('button'))).toBe(40)
})

test('contexts nest: compact inside comfortable takes compact values throughout', async ({ page }) => {
  // A small IconButton's padding is space.inset.xs: 4px in compact and default, 8px in comfortable
  const nested = page.locator('[data-nested-compact]').getByRole('button', { name: 'Nested search' })
  const compact = region(page, 'compact').getByRole('button', { name: 'Search' })
  expect(await paddingLeft(nested)).toBe(await paddingLeft(compact))
  expect(await height(nested)).toBe(24)
})

test('compact keeps every control at least 24 × 24px (WCAG 2.5.8)', async ({ page }) => {
  const controls = region(page, 'compact').locator('button, input, [role="combobox"]')
  const sizes = await controls.evaluateAll((elements) =>
    elements.map((el) => {
      const box = el.getBoundingClientRect()
      return { label: el.getAttribute('aria-label') ?? el.textContent?.trim() ?? el.tagName, width: box.width, height: box.height }
    })
  )
  expect(sizes.length).toBeGreaterThan(0)
  expect(sizes.filter(({ width, height }) => width < 24 || height < 24)).toEqual([])
})

test('rows move with density and keep today\'s heights at default (decision 0051)', async ({ page }) => {
  const rows = (kind: string) =>
    Promise.all(['compact', 'default', 'comfortable'].map((d) => height(page.locator(`[data-rows="${d}"] [data-testid="row-${kind}"]`))))
  expect(await rows('list')).toEqual([40, 48, 56])
  // The deprecated spacing="compact" (SearchField, ActionSheet) changes padding, not height
  expect(await rows('list-compact-spacing')).toEqual([40, 48, 56])
  expect(await rows('two-line')).toEqual([64, 72, 80])
})

// One height scale (decision 0061): each job takes a size.control step, with no vertical padding
// that could make a single line taller than its step. comfortable goes in 4.0 (#406).
const rowsRegion = (page: Page, density: string) => page.locator(`[data-rows="${density}"]`)

async function scaleHeights(page: Page, density: string) {
  const r = rowsRegion(page, density)
  const checkbox = r.getByText(`Remember me ${density}`).locator('xpath=ancestor::label[1]')
  const search = r.getByPlaceholder(`Search ${density}`).locator('xpath=..')
  const trigger = region(page, density).locator('[aria-haspopup="listbox"]')
  await trigger.click()
  const option = await height(region(page, density).getByRole('option').first())
  await page.keyboard.press('Escape')
  await r.getByRole('button', { name: `Actions ${density}` }).click()
  const menuItem = page.getByRole('menuitem', { name: 'Rename' })
  const values = {
    checkbox: await height(checkbox),
    tab: await height(r.getByRole('tab', { name: 'One' })),
    search: await height(search),
    dropdown: await height(trigger),
    option,
    menuItem: await height(menuItem),
  }
  await page.keyboard.press('Escape')
  await expect(menuItem).toBeHidden()
  return values
}

test('rows and controls sit on one height scale in each context (decision 0061)', async ({ page }) => {
  expect(await scaleHeights(page, 'compact')).toEqual({ checkbox: 24, tab: 40, search: 40, dropdown: 40, option: 40, menuItem: 24 })
  expect(await scaleHeights(page, 'default')).toEqual({ checkbox: 32, tab: 48, search: 48, dropdown: 48, option: 48, menuItem: 32 })
})

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true, isMobile: true })

  test('compact keeps every row and control at least 24px tall on touch (decisions 0051, 0061)', async ({ page }) => {
    expect(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)).toBe(true)
    const targets = page.locator(
      '[data-density-preview="compact"] :is(button, input, [role="combobox"]), [data-rows="compact"] :is(button, input:not([type="checkbox"]), [role="tab"], label, li)'
    )
    const heights = await targets.evaluateAll((elements) =>
      elements
        .filter((el) => (el as HTMLElement).offsetParent !== null)
        .map((el) => ({ label: el.getAttribute('aria-label') ?? el.textContent?.trim() ?? el.tagName, height: el.getBoundingClientRect().height }))
    )
    expect(heights.length).toBeGreaterThan(5)
    expect(heights.filter(({ height }) => height < 24)).toEqual([])
  })
})
