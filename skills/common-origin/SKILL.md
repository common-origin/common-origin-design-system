---
name: common-origin
description: How to build UI in a product with @common-origin/design-system. Use when building, changing or reviewing a screen, component or style in a project that depends on @common-origin/design-system.
---

# Building with the Common Origin design system

This project builds its UI from `@common-origin/design-system`. This skill is how to work: what to read, the rules to keep and how to check the result. It holds no component, prop or token facts. Those are generated with each release into two files in the installed package, and they are the only source for them:

- `node_modules/@common-origin/design-system/COMPONENTS.md`: every component, what it's for, when to use it and when not to, its props, accessibility notes and an example.
- `node_modules/@common-origin/design-system/TOKENS.md`: every semantic token, what it's for, its value, its CSS variable and the contrast of each colour.

Don't rely on what you remember of the system: read these files for the installed version.

## 1. Check the setup once

Before the first screen in a project, check it against the package's [usage guide](https://github.com/common-origin/common-origin-design-system/blob/main/docs/foundation/usage.md), and fix what's missing:

- `react`, `react-dom` and `styled-components` are installed at the versions the package's peer dependencies name.
- Inter is loaded under the family name `Inter` (Fontsource or `@font-face`, not `next/font`, which renames it).
- `@common-origin/design-system/tokens.css` is imported once at the root, if the product uses its own CSS, density, the dark theme or the reduced-motion mode.
- Server rendering collects styled-components styles (a `_document` for the Pages Router, a registry for the App Router).

## 2. Read before you write

- **Before choosing a component**, read its entry in `COMPONENTS.md`: the "Use it", "Don't use it" and "Related" lines say whether it's the right one, and which to use instead.
- **Before choosing a token**, read its entry in `TOKENS.md`. Choose by the job it describes, not by its value: two tokens with the same value aren't interchangeable.
- Use only the props listed. Where a component takes `className` or `style`, use them for placement in your layout, not to restyle it.

## 3. Compose, don't rebuild

- **Components first.** If a component does the job, use it. Never rebuild one that exists with styled elements, even a simplified one.
- **Layout components for layout.** Spacing, alignment and grids come from the layout group in `COMPONENTS.md` (`Stack`, `Box`, `Container` and the grids), not from your own flex or margin styles.
- **No density prop.** Components never take one. To make a region compact, set `data-co-density="compact"` on its element.
- **Your own styles use tokens only.** Where you must write CSS, take every colour, space, size, radius, shadow, z-index and duration from `TOKENS.md`: the `--co-semantic-*` CSS variables, or `tokens.semantic.*` in TypeScript. Never hex, rgb, px or ms values, and never `tokens.base.*`.

## 4. Keep the accessibility floor

WCAG 2.2 AA is the minimum, and the components meet it when used as documented. Don't undo that:

- Use real elements: buttons for actions, links for navigation, headings in order.
- Give every control a visible label, or the `aria-label` its entry names.
- Keep focus styles, and make everything work from the keyboard.
- Follow each component's accessibility notes in `COMPONENTS.md`.
- Colour never carries meaning alone. Pair text and icons only with the surfaces and fills its contrast table in `TOKENS.md` lists.

## 5. Check your work

Run both and fix everything they report before you say the work is done:

- `tsc --noEmit` (or the project's typecheck script). A type error on a component's prop usually means a prop that doesn't exist or a value it doesn't take: check its entry.
- ESLint with `@common-origin/eslint-plugin`. Each message names the token or fix to use, so apply it. If the project doesn't have the plugin, say so and suggest adding it.

## 6. When the system has no fit

If no component or token does what the screen needs, don't hand-roll a lookalike or invent a value. Say so: name what's missing, what you'd need, and the closest thing the system has. Build with the closest fit if the user agrees, and leave the gap visible to them rather than hidden in custom styles.
