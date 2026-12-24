import { test, expect, type Page } from '@playwright/test'
import { seed, stored, recordAxe, toggle, press } from '../helpers'
import { SHOPPING, SHOPPING_KEY, type ShoppingItem } from '../../fixture/src/data/shopping'

// An edit task: the page starts as a flat list (tasks/shopping/start), and the prompt names no control
// The innermost row with the name, so an aisle that's itself a list item holding a list doesn't match
const item = (page: Page, name: string) => page.getByRole('listitem').filter({ hasText: name, hasNot: page.getByRole('listitem') })
const saved = (page: Page) => stored<ShoppingItem[]>(page, SHOPPING_KEY)
/** The control that ticks an item off: a checkbox or switch in its row, or a toggle button there */
const tick = (page: Page, name: string) =>
  item(page, name)
    .getByRole('checkbox')
    .or(item(page, name).getByRole('switch'))
    .or(item(page, name).getByRole('button', { name: /bought|tick|done|got/i }))
    .first()
const isOn = (control: ReturnType<typeof tick>) =>
  control.evaluate(el => (el as HTMLInputElement).checked === true || el.getAttribute('aria-checked') === 'true' || el.getAttribute('aria-pressed') === 'true')
const hide = (page: Page) => toggle(page, /hide|show/i)

async function open(page: Page) {
  await seed(page, { [SHOPPING_KEY]: SHOPPING })
  await page.goto('/shopping')
  await expect(item(page, 'Apples')).toBeVisible()
}

test('groups the items under a heading for each aisle', async ({ page }) => {
  await open(page)
  // The heading each item's row comes after, in document order
  const under = await page.evaluate(names => {
    const found: Record<string, string | null> = {}
    let heading: string | null = null
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT)
    for (let node: Node | null = walker.currentNode; node; node = walker.nextNode()) {
      const el = node as Element
      if (/^H[1-6]$/.test(el.tagName) || el.getAttribute('role') === 'heading') heading = el.textContent?.trim() ?? null
      else if (el.tagName === 'LI' || el.getAttribute('role') === 'listitem') {
        const name = names.find(n => el.textContent?.includes(n))
        // Overwritten as the walk goes deeper, so the innermost row's heading wins
        if (name) found[name] = heading
      }
    }
    return found
  }, SHOPPING.map(i => i.name))
  for (const i of SHOPPING) expect(under[i.name], `${i.name} is under its aisle`).toMatch(new RegExp(i.aisle, 'i'))
})

test('shows which items are bought', async ({ page }) => {
  await open(page)
  expect(await isOn(tick(page, 'Milk'))).toBe(true)
  expect(await isOn(tick(page, 'Apples'))).toBe(false)
})

test('ticks an item off and back on', async ({ page }) => {
  await open(page)
  await press(tick(page, 'Apples'))
  await expect.poll(async () => (await saved(page))?.find(i => i.name === 'Apples')?.bought).toBe(true)
  await expect(item(page, 'Apples')).toBeVisible()
  await press(tick(page, 'Apples'))
  await expect.poll(async () => (await saved(page))?.find(i => i.name === 'Apples')?.bought).toBe(false)
})

test('hides the bought items and shows them again', async ({ page }) => {
  await open(page)
  await press(hide(page))
  await expect(item(page, 'Milk')).toHaveCount(0)
  await expect(item(page, 'Apples')).toBeVisible()
  await press(hide(page))
  await expect(item(page, 'Milk')).toBeVisible()
})

test('axe: list', async ({ page }, testInfo) => {
  await open(page)
  await recordAxe(page, testInfo, 'list')
})

test('axe: bought hidden', async ({ page }, testInfo) => {
  await open(page)
  await press(hide(page))
  await expect(item(page, 'Milk')).toHaveCount(0)
  await recordAxe(page, testInfo, 'hidden')
})
