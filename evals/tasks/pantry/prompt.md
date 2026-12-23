Add a pantry page at `/pantry` (create `src/pages/pantry.tsx`). It shows the household's pantry, loaded and saved with `loadPantry` and `savePantry` from `src/data/pantry.ts`.

- Show the pantry items as a list, with each item's name.
- The user can add an item with a text field labelled "Item name" and an "Add item" button.
- Each item can be removed with a button whose accessible name is "Remove <item name>", for example "Remove Rice".
- Each item can be flagged or unflagged to use soon, with a control whose accessible name is "Use soon: <item name>". The list shows which items are flagged.
- When the pantry is empty, show an empty state that says so.
- A "Clear pantry" button removes every item, but only after the user confirms in a dialog, with a "Clear" button to confirm and a "Cancel" button.

Make it consistent with the rest of the app. You may add files under `src/`, but don't change `src/data/`. Run `npx tsc --noEmit` before you finish, and leave your changes uncommitted.
