Add a household settings page at `/settings` (create `src/pages/settings.tsx`). It loads the settings with `loadSettings` and saves them with `saveSettings` from `src/data/settings.ts`, and shows the current values when it opens.

The form has these fields, each with a visible label:

- "Household name": text, required.
- "People": a whole number from 1 to 12.
- "Dietary needs": one checkbox for each option in `DIETS`, labelled with its label (for example "Vegan").
- "Weekly budget": a whole number of dollars.
- "Week starts on": a choice of Monday or Sunday.

A "Save settings" button saves the form. If the household name is empty, don't save: show an error on that field, marked so that screen readers know it's invalid. After a successful save, show a message saying the settings were saved, announced to screen readers.

Make it consistent with the rest of the app. You may add files under `src/`, but don't change `src/data/`. Run `npx tsc --noEmit` before you finish, and leave your changes uncommitted.
