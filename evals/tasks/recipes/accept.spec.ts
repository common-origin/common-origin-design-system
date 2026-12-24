import { test, expect, type Page } from '@playwright/test'
import { seed, recordAxe, toggle, press } from '../helpers'
import { RECIPES, RECIPES_KEY } from '../../fixture/src/data/recipes'

const recipe = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const dialog = (page: Page) => page.getByRole('dialog')
// The prompt names neither control, so the spec finds each by what it does (#441)
const search = (page: Page) => page.getByRole('searchbox').or(page.getByRole('textbox', { name: /search|find|filter/i })).first()

async function open(page: Page) {
  await seed(page, { [RECIPES_KEY]: RECIPES })
  await page.goto('/recipes')
  await expect(recipe(page, RECIPES[0].name)).toBeVisible()
}

test('lists every recipe with its details', async ({ page }) => {
  await open(page)
  for (const r of RECIPES) await expect(recipe(page, r.name)).toBeVisible()
  const body = page.locator('body')
  await expect(body).toContainText('Thai')
  await expect(body).toContainText(/35\s*min/i)
  await expect(body).toContainText(/draft/i)
  await expect(body).toContainText(/published/i)
})

test('filters by name as the user types', async ({ page }) => {
  await open(page)
  await search(page).fill('curry')
  for (const r of RECIPES) {
    const shown = r.name.toLowerCase().includes('curry')
    await expect(recipe(page, r.name)).toHaveCount(shown ? 1 : 0)
  }
})

test('shows only vegetarian recipes while the filter is on', async ({ page }) => {
  await open(page)
  await press(toggle(page, /vegetarian/i))
  for (const r of RECIPES) await expect(recipe(page, r.name)).toHaveCount(r.vegetarian ? 1 : 0)
})

test('opens a recipe in a dialog and returns focus when it closes', async ({ page }) => {
  await open(page)
  const trigger = recipe(page, 'Chickpea curry')
  await trigger.click()
  await expect(dialog(page)).toBeVisible()
  await expect(dialog(page)).toHaveAccessibleName(/Chickpea curry/)
  await expect(dialog(page)).toContainText('Garam masala')

  await page.keyboard.press('Escape')
  await expect(dialog(page)).toBeHidden()
  await expect(trigger).toBeFocused()

  await trigger.click()
  await dialog(page).getByRole('button', { name: /^close/i }).first().click()
  await expect(dialog(page)).toBeHidden()
  await expect(trigger).toBeFocused()
})

test('axe: list', async ({ page }, testInfo) => {
  await open(page)
  await recordAxe(page, testInfo, 'list')
})

test('axe: dialog', async ({ page }, testInfo) => {
  await open(page)
  await recipe(page, 'Chickpea curry').click()
  await expect(dialog(page)).toBeVisible()
  await recordAxe(page, testInfo, 'dialog')
})
