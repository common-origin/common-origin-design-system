import { read, write } from './storage'

export type PantryItem = {
  id: string
  name: string
  /** Flagged by the household to use soon */
  useSoon: boolean
}

export const PANTRY_KEY = 'fixture.pantry'

export function loadPantry(): Promise<PantryItem[]> {
  return read<PantryItem[]>(PANTRY_KEY, [])
}

export function savePantry(items: PantryItem[]): Promise<void> {
  return write(PANTRY_KEY, items)
}
