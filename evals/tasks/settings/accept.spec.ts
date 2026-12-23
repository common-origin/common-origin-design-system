import { test, expect, type Page } from '@playwright/test'
import { seed, stored, recordAxe, press } from '../helpers'
import { SETTINGS_KEY, type HouseholdSettings } from '../../fixture/src/data/settings'

const current: HouseholdSettings = {
  name: 'The Smiths',
  people: 3,
  diets: ['vegetarian'],
  weeklyBudget: 200,
  weekStartsOn: 'monday',
}

const saved = (page: Page) => stored<HouseholdSettings>(page, SETTINGS_KEY)

async function open(page: Page) {
  await seed(page, { [SETTINGS_KEY]: current })
  await page.goto('/settings')
  await expect(page.getByLabel('Household name')).toHaveValue('The Smiths')
}

/** Picks an option in a labelled choice, whether the page uses a native select, a listbox or radios */
async function choose(page: Page, label: string, option: string) {
  const radio = page.getByRole('radio', { name: option })
  if (await radio.count()) return press(radio)
  const field = page.getByLabel(label).first()
  if (await field.evaluate(el => el.tagName === 'SELECT')) return field.selectOption({ label: option })
  await field.click()
  await page.getByRole('option', { name: option }).click()
}

test('shows the current settings', async ({ page }) => {
  await open(page)
  await expect(page.getByLabel('People')).toHaveValue('3')
  await expect(page.getByLabel('Vegetarian')).toBeChecked()
  await expect(page.getByLabel('Vegan')).not.toBeChecked()
  await expect(page.getByLabel('Weekly budget')).toHaveValue(/^\$?200(\.00)?$/)
})

test('saves the form', async ({ page }) => {
  await open(page)
  await page.getByLabel('Household name').fill('The Joneses')
  await page.getByLabel('People').fill('4')
  await press(page.getByLabel('Vegan'))
  await page.getByLabel('Weekly budget').fill('180')
  await choose(page, 'Week starts on', 'Sunday')
  await page.getByRole('button', { name: 'Save settings' }).click()
  await expect
    .poll(() => saved(page))
    .toEqual({ name: 'The Joneses', people: 4, diets: expect.arrayContaining(['vegetarian', 'vegan']), weeklyBudget: 180, weekStartsOn: 'sunday' })
})

test('announces that the settings were saved', async ({ page }) => {
  await open(page)
  await page.getByRole('button', { name: 'Save settings' }).click()
  await expect(page.locator('[role="status"], [role="alert"], [aria-live]').filter({ hasText: /saved/i }).first()).toBeVisible()
})

test('does not save without a household name, and marks the field invalid', async ({ page }) => {
  await open(page)
  await page.getByLabel('Household name').fill('')
  await page.getByRole('button', { name: 'Save settings' }).click()
  await expect(page.getByLabel('Household name')).toHaveAttribute('aria-invalid', 'true')
  await page.waitForTimeout(500)
  expect((await saved(page))?.name).toBe('The Smiths')
})

test('axe: form', async ({ page }, testInfo) => {
  await open(page)
  await recordAxe(page, testInfo, 'form')
})

test('axe: with an error', async ({ page }, testInfo) => {
  await open(page)
  await page.getByLabel('Household name').fill('')
  await page.getByRole('button', { name: 'Save settings' }).click()
  await page.waitForTimeout(500)
  await recordAxe(page, testInfo, 'error')
})
