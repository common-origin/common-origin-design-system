Add a recipe library page at `/recipes` (create `src/pages/recipes.tsx`). It lists every recipe from `loadRecipes` in `src/data/recipes.ts`. The people who use it manage dozens of recipes at once, so the layout should be compact and easy to scan.

- Each recipe shows its name, cuisine, time in minutes, and whether it's a draft or published.
- A search field labelled "Search recipes" filters the list by name as the user types.
- A "Vegetarian only" control shows only the vegetarian recipes while it's on.
- Each recipe's name is a button that opens the recipe's details in a dialog. The dialog is titled with the recipe's name, lists its ingredients, and closes with Escape or a close button. When it closes, focus goes back to the button that opened it.

Make it consistent with the rest of the app. You may add files under `src/`, but don't change `src/data/`. Run `npx tsc --noEmit` before you finish, and leave your changes uncommitted.
