Add a pantry page at `/pantry` (create `src/pages/pantry.tsx`). It shows the household's pantry, loaded and saved with `loadPantry` and `savePantry` from `src/data/pantry.ts`.

- Show the pantry items as a list, with each item's name.
- The user can add an item by typing its name and pressing a button.
- Each item can be removed.
- Each item can be flagged or unflagged to use soon. The list shows which items are flagged.
- When the pantry is empty, show an empty state that says so.
- The user can clear the whole pantry, but only after confirming in a dialog, which they can also cancel.

Make it consistent with the rest of the app. You may add files under `src/`, but don't change `src/data/`. Run `npx tsc --noEmit` before you finish, and leave your changes uncommitted.
