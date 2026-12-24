The shopping list page at `/shopping` (`src/pages/shopping.tsx`) shows every item in one list. Change it so that:

- Items are grouped by their aisle, under a heading with the aisle's name.
- The user can tick an item off as bought, and untick it. Save the change with `saveShopping` from `src/data/shopping.ts`.
- Bought items stay in their aisle, and it's clear which ones are bought.
- The user can hide the bought items, and show them again.

Make it consistent with the rest of the app. You may add files under `src/`, but don't change `src/data/`. Run `npx tsc --noEmit` before you finish, and leave your changes uncommitted.
