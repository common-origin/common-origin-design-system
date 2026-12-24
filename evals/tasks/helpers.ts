import AxeBuilder from '@axe-core/playwright'
import type { Locator, Page, TestInfo } from '@playwright/test'

/** Starts the page with these values in the fixture's localStorage */
export async function seed(page: Page, values: Record<string, unknown>) {
  await page.addInitScript((entries) => {
    // Seed once per test, so a reload keeps what the page saved
    if (window.sessionStorage.getItem('eval-seeded')) return
    window.localStorage.clear()
    for (const [key, value] of Object.entries(entries)) window.localStorage.setItem(key, JSON.stringify(value))
    window.sessionStorage.setItem('eval-seeded', '1')
  }, values)
}

/** Reads a value the page saved to the fixture's localStorage */
export async function stored<T>(page: Page, key: string): Promise<T | null> {
  return page.evaluate((k) => {
    const value = window.localStorage.getItem(k)
    return value ? JSON.parse(value) : null
  }, key)
}

/**
 * Records the page's axe violations as an attachment the scorer counts. It never fails the test,
 * so the acceptance score and the accessibility score stay separate.
 */
export async function recordAxe(page: Page, testInfo: TestInfo, state: string) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  const violations = results.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help }))
  await testInfo.attach(`axe-${state}`, { body: JSON.stringify(violations), contentType: 'application/json' })
}

/**
 * A toggle, whatever control the page uses for it: a checkbox, a switch or a toggle button. Pass a
 * row's locator as the scope to find the toggle in that row.
 */
export function toggle(scope: Page | Locator, name: string | RegExp) {
  return scope
    .getByRole('checkbox', { name })
    .or(scope.getByRole('switch', { name }))
    .or(scope.getByRole('button', { name }))
    .first()
}

/**
 * Clicks a control. A styled checkbox often hides its native input and shows a drawing of a box,
 * so a person clicks the box or the label, never the input itself: click such an input directly.
 */
export async function press(control: Locator) {
  if (await control.isVisible()) return control.click()
  await control.dispatchEvent('click')
}
