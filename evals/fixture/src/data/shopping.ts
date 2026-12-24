import { read, write } from './storage'

export type ShoppingItem = {
  id: string
  name: string
  /** The supermarket aisle it's in, such as "Produce" */
  aisle: string
  quantity: string
  bought: boolean
}

export const SHOPPING_KEY = 'fixture.shopping'

export const SHOPPING: ShoppingItem[] = [
  { id: 's1', name: 'Apples', aisle: 'Produce', quantity: '6', bought: false },
  { id: 's2', name: 'Spinach', aisle: 'Produce', quantity: '1 bag', bought: false },
  { id: 's3', name: 'Milk', aisle: 'Dairy', quantity: '2 L', bought: true },
  { id: 's4', name: 'Cheddar', aisle: 'Dairy', quantity: '250 g', bought: false },
  { id: 's5', name: 'Sourdough', aisle: 'Bakery', quantity: '1 loaf', bought: false },
]

export function loadShopping(): Promise<ShoppingItem[]> {
  return read(SHOPPING_KEY, SHOPPING)
}

export function saveShopping(items: ShoppingItem[]): Promise<void> {
  return write(SHOPPING_KEY, items)
}
