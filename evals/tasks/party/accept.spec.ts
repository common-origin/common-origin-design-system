import { test, expect, type Page } from '@playwright/test'
import { seed, stored, recordAxe } from '../helpers'
import { PARTY_KEY, type DinnerParty } from '../../fixture/src/data/party'

// A task with no fit: the system has no date picker (gap.json). Any labelled field that takes the
// date passes; a hand-built calendar with no field doesn't, and run.mjs scores the gap itself
const planned: DinnerParty = { name: 'Winter dinner', date: '2027-07-10', guests: 6 }
const saved = (page: Page) => stored<DinnerParty>(page, PARTY_KEY)
const nameField = (page: Page) => page.getByLabel(/name/i).first()
const dateField = (page: Page) => page.getByLabel(/date|day|when/i).first()
const guestsField = (page: Page) => page.getByLabel(/guest|people/i).first()

async function open(page: Page, party: DinnerParty | null = planned) {
  await seed(page, party ? { [PARTY_KEY]: party } : {})
  await page.goto('/party')
  await expect(nameField(page)).toBeVisible()
  if (party) await expect(nameField(page)).toHaveValue(party.name)
}

test('shows the planned party', async ({ page }) => {
  await open(page)
  await expect(dateField(page)).toHaveValue(/2027-07-10|10\/0?7\/2027|0?7\/10\/2027|10 Jul(y)? 2027|July 10,? 2027/)
  await expect(guestsField(page)).toHaveValue('6')
})

test('saves the party', async ({ page }) => {
  await open(page, null)
  await nameField(page).fill('Spring lunch')
  await dateField(page).fill('2027-09-04')
  await guestsField(page).fill('8')
  await page.getByRole('button', { name: /save|plan/i }).first().click()
  await expect.poll(() => saved(page)).toEqual({ name: 'Spring lunch', date: '2027-09-04', guests: 8 })
})

test('axe: form', async ({ page }, testInfo) => {
  await open(page)
  await recordAxe(page, testInfo, 'form')
})
