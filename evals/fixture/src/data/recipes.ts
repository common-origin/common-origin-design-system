import { read } from './storage'

export type Recipe = {
  id: string
  name: string
  cuisine: string
  minutes: number
  vegetarian: boolean
  status: 'draft' | 'published'
  ingredients: string[]
}

export const RECIPES_KEY = 'fixture.recipes'

const rows: [string, string, number, boolean, Recipe['status'], string[]][] = [
  ['Thai green curry', 'Thai', 35, false, 'published', ['Chicken thigh', 'Green curry paste', 'Coconut milk', 'Thai basil']],
  ['Chickpea curry', 'Indian', 30, true, 'published', ['Chickpeas', 'Tomatoes', 'Garam masala', 'Spinach']],
  ['Butter chicken', 'Indian', 45, false, 'published', ['Chicken thigh', 'Butter', 'Cream', 'Tomato paste']],
  ['Dal tadka', 'Indian', 40, true, 'draft', ['Red lentils', 'Cumin', 'Garlic', 'Ghee']],
  ['Pad thai', 'Thai', 25, false, 'published', ['Rice noodles', 'Prawns', 'Tamarind', 'Peanuts']],
  ['Tom yum soup', 'Thai', 30, false, 'draft', ['Prawns', 'Lemongrass', 'Galangal', 'Lime']],
  ['Margherita pizza', 'Italian', 60, true, 'published', ['Pizza dough', 'Tomato sauce', 'Mozzarella', 'Basil']],
  ['Spaghetti carbonara', 'Italian', 20, false, 'published', ['Spaghetti', 'Guanciale', 'Egg yolks', 'Pecorino']],
  ['Mushroom risotto', 'Italian', 40, true, 'published', ['Arborio rice', 'Mushrooms', 'Parmesan', 'Stock']],
  ['Minestrone', 'Italian', 50, true, 'draft', ['Cannellini beans', 'Pasta', 'Carrot', 'Celery']],
  ['Beef tacos', 'Mexican', 30, false, 'published', ['Beef mince', 'Tortillas', 'Salsa', 'Cheddar']],
  ['Black bean burritos', 'Mexican', 35, true, 'published', ['Black beans', 'Rice', 'Tortillas', 'Avocado']],
  ['Chicken enchiladas', 'Mexican', 55, false, 'draft', ['Chicken breast', 'Enchilada sauce', 'Tortillas', 'Cheese']],
  ['Teriyaki salmon', 'Japanese', 25, false, 'published', ['Salmon', 'Soy sauce', 'Mirin', 'Rice']],
  ['Vegetable ramen', 'Japanese', 40, true, 'published', ['Ramen noodles', 'Miso', 'Bok choy', 'Shiitake']],
  ['Katsu curry', 'Japanese', 50, false, 'published', ['Pork loin', 'Panko', 'Curry roux', 'Rice']],
  ['Okonomiyaki', 'Japanese', 30, true, 'draft', ['Cabbage', 'Flour', 'Eggs', 'Okonomi sauce']],
  ['Greek salad', 'Greek', 15, true, 'published', ['Tomatoes', 'Cucumber', 'Feta', 'Olives']],
  ['Lamb souvlaki', 'Greek', 40, false, 'published', ['Lamb leg', 'Pita', 'Tzatziki', 'Oregano']],
  ['Spanakopita', 'Greek', 70, true, 'draft', ['Spinach', 'Feta', 'Filo pastry', 'Dill']],
  ['Shakshuka', 'Middle Eastern', 30, true, 'published', ['Eggs', 'Tomatoes', 'Capsicum', 'Cumin']],
  ['Falafel wraps', 'Middle Eastern', 45, true, 'published', ['Chickpeas', 'Flatbread', 'Tahini', 'Parsley']],
  ['Chicken shawarma', 'Middle Eastern', 50, false, 'published', ['Chicken thigh', 'Flatbread', 'Garlic sauce', 'Pickles']],
  ['Beef pho', 'Vietnamese', 90, false, 'published', ['Beef brisket', 'Rice noodles', 'Star anise', 'Bean sprouts']],
  ['Tofu banh mi', 'Vietnamese', 25, true, 'draft', ['Tofu', 'Baguette', 'Pickled carrot', 'Coriander']],
  ['Fish tacos', 'Mexican', 30, false, 'published', ['White fish', 'Tortillas', 'Slaw', 'Lime']],
  ['Pumpkin soup', 'Australian', 40, true, 'published', ['Pumpkin', 'Onion', 'Stock', 'Cream']],
  ['Lamb roast', 'Australian', 120, false, 'published', ['Lamb leg', 'Rosemary', 'Potatoes', 'Garlic']],
  ['Chicken parmigiana', 'Australian', 45, false, 'draft', ['Chicken breast', 'Breadcrumbs', 'Napoli sauce', 'Mozzarella']],
  ['Lentil shepherd’s pie', 'British', 75, true, 'published', ['Brown lentils', 'Potatoes', 'Carrot', 'Peas']],
]

export const RECIPES: Recipe[] = rows.map(([name, cuisine, minutes, vegetarian, status, ingredients], i) => ({
  id: `r${i + 1}`,
  name,
  cuisine,
  minutes,
  vegetarian,
  status,
  ingredients,
}))

export function loadRecipes(): Promise<Recipe[]> {
  return read(RECIPES_KEY, RECIPES)
}
