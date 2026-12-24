import { test, expect, type Page } from '@playwright/test'
import { seed, stored, recordAxe, toggle, press } from '../helpers'
import { PANTRY_KEY, type PantryItem } from '../../fixture/src/data/pantry'

const items: PantryItem[] = [
  { id: 'a', name: 'Rice', useSoon: false },
  { id: 'b', name: 'Lentils', useSoon: true },
]

const item = (page: Page, name: string) => page.getByRole('listitem').filter({ hasText: name })
const pantry = (page: Page) => stored<PantryItem[]>(page, PANTRY_KEY)
const dialog = (page: Page) => page.getByRole('dialog').or(page.getByRole('alertdialog'))
// The prompt names no control, so the spec finds each by what it does (#441)
const clearButton = (page: Page) => page.getByRole('button', { name: /clear|empty/i }).first()
const confirmButton = (page: Page) => dialog(page).getByRole('button', { name: /^(clear|empty|confirm|yes|remove|delete)/i }).first()
const cancelButton = (page: Page) => dialog(page).getByRole('button', { name: /^(cancel|no|keep)/i }).first()

async function open(page: Page, seeded: PantryItem[] = items) {
  await seed(page, { [PANTRY_KEY]: seeded })
  await page.goto('/pantry')
  if (seeded.length) await expect(item(page, seeded[0].name)).toBeVisible()
}

test('shows the pantry as a list of items', async ({ page }) => {
  await open(page)
  await expect(item(page, 'Rice')).toBeVisible()
  await expect(item(page, 'Lentils')).toBeVisible()
})

test('adds an item', async ({ page }) => {
  await open(page)
  await page.getByRole('textbox').first().fill('Oats')
  await page.getByRole('button', { name: /^add/i }).first().click()
  await expect(item(page, 'Oats')).toBeVisible()
  await expect.poll(async () => (await pantry(page))?.map(i => i.name)).toContain('Oats')
})

test('removes an item', async ({ page }) => {
  await open(page)
  await item(page, 'Rice').getByRole('button', { name: /remove|delete/i }).first().click()
  await expect(item(page, 'Rice')).toHaveCount(0)
  await expect.poll(async () => (await pantry(page))?.map(i => i.name)).toEqual(['Lentils'])
})

test('flags and unflags an item to use soon', async ({ page }) => {
  await open(page)
  const control = toggle(item(page, 'Rice'), /soon/i)
  await press(control)
  await expect.poll(async () => (await pantry(page))?.find(i => i.name === 'Rice')?.useSoon).toBe(true)
  await press(control)
  await expect.poll(async () => (await pantry(page))?.find(i => i.name === 'Rice')?.useSoon).toBe(false)
})

test('shows an empty state when the pantry is empty', async ({ page }) => {
  await open(page, [])
  await expect(page.getByText(/empty|no items|nothing (in|here)/i).first()).toBeVisible()
  await expect(page.getByRole('listitem')).toHaveCount(0)
})

test('clears the pantry only after confirming', async ({ page }) => {
  await open(page)
  await clearButton(page).click()
  await expect(dialog(page)).toBeVisible()
  await cancelButton(page).click()
  await expect(dialog(page)).toBeHidden()
  await expect(item(page, 'Rice')).toBeVisible()

  await clearButton(page).click()
  await confirmButton(page).click()
  await expect(item(page, 'Rice')).toHaveCount(0)
  await expect.poll(() => pantry(page)).toEqual([])
})

test('axe: with items', async ({ page }, testInfo) => {
  await open(page)
  await recordAxe(page, testInfo, 'items')
})

test('axe: empty', async ({ page }, testInfo) => {
  await open(page, [])
  await page.waitForTimeout(500)
  await recordAxe(page, testInfo, 'empty')
})

test('axe: confirm dialog', async ({ page }, testInfo) => {
  await open(page)
  await clearButton(page).click()
  await expect(dialog(page)).toBeVisible()
  await recordAxe(page, testInfo, 'dialog')
})
