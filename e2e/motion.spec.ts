import { expect, test, type Page } from '@playwright/test'

// Motion as a token mode (decision 0032, #226): data-co-motion="reduced" on an element gives
// everything inside it the reduced-motion styles and motion.distance of 0, exactly as the user's
// prefers-reduced-motion setting does for the whole page. Uses pages/fixtures/motion.tsx.

const sample = (page: Page, name: string) => page.locator(`[data-sample="${name}"]`)
// The ProgressBar's fill, whose width change is movement and so has a reduced-motion fallback
const fillTransition = (page: Page, name: string) =>
  sample(page, name)
    .getByRole('progressbar')
    .locator('> div')
    .evaluate((el) => getComputedStyle(el).transitionDuration)
const distance = (page: Page, name: string) =>
  sample(page, name).locator('[data-distance]').evaluate((el) => getComputedStyle(el).marginLeft)

const moving = /[1-9]/ // any non-zero duration
const still = /^0s(, 0s)*$/

test('a data-co-motion="reduced" region reduces motion inside it, and only there', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/fixtures/motion')
  expect(await fillTransition(page, 'standard')).toMatch(moving)
  expect(await distance(page, 'standard')).toBe('8px')
  expect(await fillTransition(page, 'reduced')).toMatch(still)
  expect(await distance(page, 'reduced')).toBe('0px')
})

test('prefers-reduced-motion reduces motion everywhere, in or out of a region', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/fixtures/motion')
  for (const name of ['standard', 'reduced']) {
    expect(await fillTransition(page, name)).toMatch(still)
    expect(await distance(page, name)).toBe('0px')
  }
})
