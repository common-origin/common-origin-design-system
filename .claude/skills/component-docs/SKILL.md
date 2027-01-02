---
name: component-docs
description: 'Write or update a component''s docs-site page (its .docs.tsx documentation object and registration). Use when docs are missing, drift from the code, or a component''s API or tokens change.'
---

# Component docs page

Each component's docs page is its `Name.docs.tsx` object, rendered by `pages/components.tsx` through `src/lib/componentsData.ts`. Standards are in `.github/DOCUMENTATION_STANDARDS.md`; good examples are `Button`, `Chip` and `ProgressBar`. For a larger docs pass, use the `documentation-specialist` subagent.

## Rules

- **Read the component source first.** Document what the code does, not what the docs used to say. Every prop in the props interface appears, with an accurate type, `required` and `default`.
- **Required fields:** `id`, `name`, `description`, `category` (the docs-site group by purpose, from `COMPONENT_GROUPS` in `src/lib/componentGroups.ts`: the group for the job someone uses it for, not how it works, per [0057](../../../docs/foundation/decisions/0057-docs-groups-by-purpose.md); if none clearly fits, ask the owner), `tier` (matching its folder: `Atom`, `Molecule`, `Organism` or `Layout`), `whenToUse`, `whenNotToUse` (naming the component to use instead) `related` (names of components with docs pages) ([0066](../../../docs/foundation/decisions/0066-agent-ready-system.md)) and `layout` (its outer `margin`, its `width`, and its `breakpoints` if it changes at any: the keywords `none`, `centred`, `fills` and `hugs`, or a sentence where they don't fit; `componentLayout.test.tsx` checks them against what it renders, #453), `props`, `tokens`, `examples` (at least 3, each with `code` and `renderComponent`, real use cases), `accessibility`, `anatomy` (ASCII diagram plus parts, each with its tokens).
- **Tokens are exact paths** from `src/styles/tokens.json`, one per styled reference the component uses. Put explanations in comments or anatomy parts, not in the path string.
- **Examples** import only from the package's components, never from `src/page-components/` or `src/patterns/`. `code` is what people copy and agents read, so it must compile: `npm run verify:examples` type-checks it. Keep it showing the same thing as `renderComponent`, and take colours from the component's props or the `--co-semantic-*` variables.
- **Don't type contrast figures or hex values into prose.** Say what it meets (at least 4.5:1) and name the token: the values move with the palette, and `src/tokens/contrast.test.ts` checks them.
- **Registration:** import the docs object in `src/lib/componentsData.ts` and add it to `componentDocs`. Deprecated components aren't registered.
- **Manifest:** run `npm run build:components` and commit `components.json`, `COMPONENTS.md`, `components/` and `src/lib/componentProps.json`. It fails, naming the prop, when the docs and the props type disagree: a prop missing from the docs, a documented prop the component doesn't take, or `required` that doesn't match. A page whose `name` isn't the export it documents sets `component` (GridSystem documents `Grid`).

## Validate

`npm run check -- --changed` (it runs typecheck, where `.docs.tsx` type errors are common, `verify:docs` and `verify:examples`), and open the page on the docs site (`.claude/launch.json` → `docs`, then pick the component on `/components`) to check the examples render.
