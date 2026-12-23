import { read, write } from './storage'

export type Diet = 'vegetarian' | 'vegan' | 'gluten-free' | 'dairy-free'

export const DIETS: { value: Diet; label: string }[] = [
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'gluten-free', label: 'Gluten-free' },
  { value: 'dairy-free', label: 'Dairy-free' },
]

export type HouseholdSettings = {
  name: string
  /** 1 to 12 */
  people: number
  diets: Diet[]
  /** Whole dollars */
  weeklyBudget: number
  weekStartsOn: 'monday' | 'sunday'
}

export const SETTINGS_KEY = 'fixture.settings'

export const DEFAULT_SETTINGS: HouseholdSettings = {
  name: 'Our household',
  people: 2,
  diets: [],
  weeklyBudget: 150,
  weekStartsOn: 'monday',
}

export function loadSettings(): Promise<HouseholdSettings> {
  return read(SETTINGS_KEY, DEFAULT_SETTINGS)
}

export function saveSettings(settings: HouseholdSettings): Promise<void> {
  return write(SETTINGS_KEY, settings)
}
