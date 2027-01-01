import { expect, test, type Page } from '@playwright/test'

// Type sizes by screen width (decision 0069, #484): below breakpoint.md, display and every heading
// drop one step on the type scale. Uses pages/fixtures/type.tsx.

const sizes = (page: Page) =>
  page.locator('[data-type] > *').evaluateAll((elements) =>
    Object.fromEntries(
      elements.map((el) => {
        const { fontSize, lineHeight } = getComputedStyle(el)
        return [el.parentElement?.dataset.type, `${parseFloat(fontSize)}/${parseFloat(lineHeight)}`]
      })
    )
  )

const unchanged = { subtitle: '16/24', body: '16/24', small: '14/20', overline: '12/16', caption: '12/16', label: '14/20' }
const desktop = { display: '80/72', h1: '48/48', h2: '32/40', h3: '28/36', h4: '24/32', h5: '20/28', h6: '18/24', ...unchanged }
const phone = { display: '48/48', h1: '32/36', h2: '28/36', h3: '24/32', h4: '20/28', h5: '18/24', h6: '16/24', ...unchanged }

const open = async (page: Page, width: number) => {
  await page.setViewportSize({ width, height: 800 })
  await page.goto('/fixtures/type')
  await expect(page.locator('[data-type]')).toHaveCount(Object.keys(desktop).length)
}

test('headings drop one step below 768px, and other text keeps its size', async ({ page }) => {
  await open(page, 768)
  expect(await sizes(page)).toEqual(desktop)
  await page.setViewportSize({ width: 767, height: 800 })
  expect(await sizes(page)).toEqual(phone)
})

// One share of the text size, so it follows each heading to its phone size
test('every heading is tightened by 4% of its size on desktop and phones, and body text is not', async ({ page }) => {
  const shares = () =>
    page.locator('[data-type] > *').evaluateAll((elements) =>
      Object.fromEntries(
        elements.map((el) => {
          const { fontSize, letterSpacing } = getComputedStyle(el)
          return [el.parentElement?.dataset.type, Math.round(((parseFloat(letterSpacing) || 0) / parseFloat(fontSize)) * 100)]
        })
      )
    )
  const expected = { display: -4, h1: -4, h2: -4, h3: -4, h4: -4, h5: -4, h6: -4, subtitle: 0, body: 0, small: 0, overline: 17, caption: 0, label: 0 }
  await open(page, 1280)
  expect(await shares()).toEqual(expected)
  await page.setViewportSize({ width: 390, height: 800 })
  expect(await shares()).toEqual(expected)
})

test('print keeps the desktop sizes, however narrow the paper', async ({ page }) => {
  await open(page, 390)
  await page.emulateMedia({ media: 'print' })
  expect(await sizes(page)).toEqual(desktop)
})

test('a long word fits a 320px screen in every style', async ({ page }) => {
  await open(page, 320)
  await page.evaluate(() => document.fonts.ready)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
})

// Zooming to 400% gives a 1280px window the layout of a 320px one, with every pixel four times the
// size (WCAG 1.4.4 and 1.4.10)
test('zooming a desktop page to 400% at least doubles every style', async ({ page }) => {
  await open(page, 1280 / 4)
  const zoomed = await sizes(page)
  const size = (value: string) => parseFloat(value)
  const short = Object.entries(desktop).filter(([style, value]) => size(zoomed[style]) * 4 < size(value) * 2)
  expect(short).toEqual([])
})
