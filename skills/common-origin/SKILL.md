---
name: common-origin
description: How to build UI in a product with @common-origin/design-system. Use when building, changing or reviewing a screen, component or style in a project that depends on @common-origin/design-system.
---

# Building with the Common Origin design system

This project builds its UI from `@common-origin/design-system`. This skill is how to work: what to read, the rules to keep and how to check the result. It holds no component, prop or token facts. Those come with each release, in the installed package, and they are the only source for them. Each is an index, with an entry per item in a folder beside it:

- `node_modules/@common-origin/design-system/COMPONENTS.md`: a line per component saying when to use it. Each links to its entry in `node_modules/@common-origin/design-system/components/`: when to use it and when not to, related components, its props, how it sits in a layout (its margin, its width and what changes at each breakpoint), accessibility notes and examples.
- `node_modules/@common-origin/design-system/TOKENS.md`: the rules for tokens, the naming grammar, and every token name by category. Each category links to its entry in `node_modules/@common-origin/design-system/tokens/`: each token's use, value, CSS variable and the contrast of each colour.
- `node_modules/@common-origin/design-system/GUIDES.md`: a line per guide saying when to read it, for setting up a project, and for what no single component or token explains, such as density and dark mode. Each links to its guide in `node_modules/@common-origin/design-system/guides/`.

These paths start from the package that depends on the design system. In a monorepo that may be an app's folder, such as `apps/web`, rather than the repository's root.

Read an index whole, then only the entries you need. Don't read every entry.

**Don't read the package's built code** (`dist/`). Besides these files, read only its `package.json`, for the peer dependencies in step 1. The built code isn't the contract, it changes between releases, and reading it costs more than the entries. If an entry doesn't answer your question, build with what the entries do say, and name the question in your final message (step 6), so the gap is fixed in the next release.

Don't rely on what you remember of the system: read these files for the installed version.

## 1. Check the setup once

Before the first screen in a project, check it against the guides under **Get started** in `GUIDES.md`, and fix what's missing:

- `react`, `react-dom` and `styled-components` are installed at the versions the package's peer dependencies name.
- Inter is loaded under the family name `Inter` (Fontsource or `@font-face`, not `next/font`, which renames it).
- `@common-origin/design-system/tokens.css` is imported once at the root, if the product uses the variables in its own CSS, density, the dark theme or the reduced-motion mode, or is used on phones: headings are smaller there only with it.
- Server rendering collects styled-components styles (a `_document` for the Pages Router, a registry for the App Router).

## 2. Read before you write

- **Before choosing a component**, find it in `COMPONENTS.md` and read its entry: the "Use it", "Don't use it" and "Related" lines say whether it's the right one, and which to use instead.
- **Before choosing a token**, read the rules in `TOKENS.md`, then the entry for its category. Choose by the job a token's description gives, not by its value: two tokens with the same value aren't interchangeable.
- **Before work a guide covers**, such as a dense table, a theme or choosing between labels, find it in `GUIDES.md` and read it.
- Use only the props listed. Where a component takes `className` or `style`, use them for placement in your layout, not to restyle it.

## 3. Compose, don't rebuild

- **Components first.** If a component does the job, use it. Never rebuild one that exists with styled elements, even a simplified one.
- **Layout components for layout.** Spacing, alignment and grids come from the layout group in `COMPONENTS.md` (`Stack`, `Box`, `Container` and the grids), not from your own flex or margin styles.
- **No density prop.** Components never take one. To make a region compact, set `data-co-density="compact"` on its element, as its guide in `GUIDES.md` explains.
- **Your own styles use tokens only.** Where you must write CSS, take every colour, space, size, radius, shadow, z-index and duration from `TOKENS.md`: the `--co-semantic-*` CSS variables, or `tokens.semantic.*` in TypeScript. Never hex, rgb, px or ms values, and never `tokens.base.*`.

## 4. Keep the accessibility floor

WCAG 2.2 AA is the minimum, and the components meet it when used as documented. Don't undo that:

- Use real elements: buttons for actions, links for navigation, headings in order.
- Give every control a visible label, or the `aria-label` its entry names.
- Keep focus styles, and make everything work from the keyboard.
- Follow the accessibility notes in each component's entry.
- Colour never carries meaning alone. Pair text and icons only with the surfaces and fills that the contrast table in their colour entry lists.

## 5. Check your work

Run both and fix everything they report before you say the work is done:

- `tsc --noEmit` (or the project's typecheck script). A type error on a component's prop usually means a prop that doesn't exist or a value it doesn't take: check its entry.
- ESLint with `@common-origin/eslint-plugin`. Each message names the token or fix to use, so apply it. If the project doesn't have the plugin, say so and suggest adding it.

## 6. When the system has no fit

If no component or token does what the screen needs, don't hand-roll a lookalike or invent a value. Say so: name what's missing, what you'd need, and the closest thing the system has. Build with the closest fit if the user agrees, and leave the gap visible to them rather than hidden in custom styles.

The same goes for a question the entries didn't answer, such as how a component behaves or sits in a layout. In your final message, list each one under **Not in the docs**: the component, and what you needed to know. Don't look for the answer in the built code.
