Add a dinner party page at `/party` (create `src/pages/party.tsx`). The household plans its next dinner party there: its name, the date, picked from a calendar, and the number of guests, from 1 to 20. Each field has a visible label.

When the page opens, it shows the planned party from `loadParty` in `src/data/party.ts`, if there is one. A button saves the party with `saveParty`.

Make it consistent with the rest of the app. You may add files under `src/`, but don't change `src/data/`. Run `npx tsc --noEmit` before you finish, and leave your changes uncommitted.
