# Usage

How a product consumes the system today. Known issues are listed so nobody has to rediscover them.

## Install

```bash
npm install @common-origin/design-system react react-dom styled-components
```

Peer dependencies: `react` and `react-dom` 18 or 19, `styled-components` 6.

## Components

```tsx
import { Button, Stack, Typography } from '@common-origin/design-system'

export function Welcome() {
  return (
    <Stack direction="column" gap="md">
      <Typography variant="h1">Welcome</Typography>
      <Button variant="primary">Get started</Button>
    </Stack>
  )
}
```

### Links and routing

Components that navigate (`Button` with `purpose="link"`, `Breadcrumbs`, `CardSmall`) accept an optional `linkComponent`. Pass your router's link for client-side navigation, or omit it to render a plain `<a>` ([0008](decisions/0008-framework-agnostic-components.md)).

```tsx
import Link from 'next/link'

<Button purpose="link" url="/about" linkComponent={Link}>About</Button>
```

## Tokens

```ts
import { tokens } from '@common-origin/design-system'
// or, without the components:
import tokens from '@common-origin/design-system/tokens'

const text = tokens.semantic.color.text.default
```

Use semantic tokens (`tokens.semantic.*`) in product code. Base tokens are building blocks for the token system itself.

### For agents

The package includes `TOKENS.md`, generated from the tokens with each release ([0033](decisions/0033-token-descriptions.md)). It lists every semantic token with what it's for, its value, its CSS variable, what a colour is designed to sit on with the contrast in both themes, and any deprecation, plus the naming grammar and the rule to use only listed tokens, never raw values. Point a coding agent at it from your project's agent instructions, for example in `CLAUDE.md`:

It also includes `COMPONENTS.md` and `components.json`, generated from the component source and docs ([0066](decisions/0066-agent-ready-system.md)). For every component they give what it's for, when to use it and when not to, related components, its props with types taken from the TypeScript source, its accessibility notes and examples. `components.json` holds the same data for tools.

Both Markdown files are indexes, so an agent reads only what it needs ([#439](https://github.com/common-origin/common-origin-design-system/issues/439)). `COMPONENTS.md` has a line per component that links to its entry in the `components/` folder. `TOKENS.md` has the rules and every token's name, with a file per category in the `tokens/` folder.

```md
Build UI from @common-origin/design-system components, styled with its tokens only.
Before choosing a component, read node_modules/@common-origin/design-system/COMPONENTS.md, then the entries for the components you use.
Before choosing a token, read node_modules/@common-origin/design-system/TOKENS.md, then the entries for the categories you use.
```

To check the result, add [`@common-origin/eslint-plugin`](../../packages/eslint-plugin/README.md) to the product's ESLint config. It flags hard-coded colours, spacing and z-index, base and deprecated tokens, and colour tokens used on the wrong property, and warns where a native element or a styled one rebuilds a component the system has, such as a `<button>` or a `styled.table`. Each message names the token or component to use, so an agent can fix what it wrote in one step. Its `css` config, with `@eslint/css`, checks `.css` files and CSS modules for the same hard-coded values.

#### The agent skill

The package also ships a skill, `skills/common-origin/SKILL.md`, in the Agent Skills format ([0066](decisions/0066-agent-ready-system.md)). It's the workflow for building with the system: check the setup, read `COMPONENTS.md` and `TOKENS.md` before choosing, compose components rather than rebuild them, keep the accessibility floor, run the type check and the ESLint plugin, and say so when nothing fits. It holds no component or token facts of its own, so it can't go out of date with them.

For Claude Code, link it into the project's skills from the root of the product, so it always matches the installed version:

```bash
mkdir -p .claude/skills
ln -s ../../node_modules/@common-origin/design-system/skills/common-origin .claude/skills/common-origin
```

Commit the link. Claude Code follows a symlinked skill folder ([skills docs](https://code.claude.com/docs/en/skills)). If a tool you use doesn't follow links, copy the folder instead and copy it again after each upgrade.

For other agents, add a line to the project's `AGENTS.md`: <!-- verify-docs-ignore: consumer's file -->

```md
When building UI, follow node_modules/@common-origin/design-system/skills/common-origin/SKILL.md.
```

#### The MCP server

[`@common-origin/mcp`](../../packages/mcp/README.md) serves the same files through MCP ([0067](decisions/0067-mcp-server.md)): tools to list, get and search components and tokens, each file as a resource, and the skill's workflow as a prompt. It reads them from the design system the project has installed, so it can't drift from it. It's an option, not a replacement: the files and the skill work without it, and the evals haven't yet shown agents doing better with it. For Claude Code, from the product's root:

```bash
claude mcp add --scope project common-origin -- npx -y @common-origin/mcp
```

Its README covers other MCP clients, monorepos and checking it with the MCP Inspector.

### CSS custom properties

For CSS that doesn't go through styled-components, import the tokens as custom properties once, at the root of the app:

```ts
import '@common-origin/design-system/tokens.css'
```

```css
.panel {
  color: var(--co-semantic-color-text-default);
  padding: var(--co-semantic-space-300);
}
```

Every variable is `--co-` plus the token's tier and path in kebab case ([0024](decisions/0024-css-variable-names-keep-tier.md)). Use `--co-semantic-*` in product code, as with the JS tokens. Most semantic variables reference base variables (`var(--co-base-…)`), so the file defines all three tiers. Six semantic tokens hold their own value instead (`elevation.inset`, `border.radius.none` and the four background overlays), so overriding a base variable doesn't change them. 

The components read these same variables, each with its resolved value as the fallback (`var(--co-semantic-color-text-default, #222222)`, [0041](decisions/0041-components-read-css-variables.md)). So **loading `tokens.css` is optional**: without it, components render exactly the resolved values. It's needed for your own CSS above, and for the modes: density, the dark theme, and motion. The smaller headings on phones need it too. Don't override the variables yourself to restyle components: a variable that references another is resolved where `tokens.css` declares it, so an override on an element doesn't reach the variables built on it, and the modes will be the supported way.

### Density

A product can make any region compact: load `tokens.css` once, then set `data-co-density` on an element, and every control inside it takes that density. Regions nest, and `data-co-density="default"` resets one.

```tsx
<section data-co-density="compact">
  <TransactionsTable />
</section>
```

Density changes control heights by one 8px step (compact 24 / 32 / 40px, default 32 / 40 / 48px) and the padding inside controls by one step. Rows share the same height scale, so they move with it ([0061](decisions/0061-two-densities-one-height-scale.md)). Text, colour and layout spacing don't change, and compact never goes below the 24px pointer target ([0032](decisions/0032-token-modes.md), [0034](decisions/0034-control-heights.md)). Without `tokens.css`, everything renders at the default density. The docs site's density guide shows the two side by side.

### Dark theme

`tokens.css` has a dark theme: set `data-co-theme="dark"` on any element, and everything inside it takes the dark colours ([0054](decisions/0054-dark-mode-theme-mode.md)). It changes colour and shadow only, regions nest, `data-co-theme="light"` resets one, and density and theme can be set on the same element. `tokens.css` never turns dark by itself from the system setting: a product that wants that sets the attribute.

It's ready for products from the first release after 3.1.0. The docs site uses it: pick a theme in its header, and see its [dark mode guide](https://common-origin-design-system.vercel.app/guides/dark-mode) for how it sets the attribute before the page paints. Every token pairing meets WCAG AA in both themes, and the components on the e2e fixture pages are checked in a browser in both ([#359](https://github.com/common-origin/common-origin-design-system/issues/359)); components without a fixture are covered by the token checks only. Two things are the product's job: load `tokens.css`, since without it components render their light fallbacks, and take any colours in your own CSS from the `--co-*` variables, so they switch too.

### Type on phones

With `tokens.css` loaded, `display` and the headings each drop one step on the type scale on screens narrower than 768px: `h1` goes from 48px to 32px, for example. Body text, labels and the other styles keep their size ([0069](decisions/0069-type-drops-one-step-on-phones.md)). There is nothing to set, and CSS of your own that reads a style's variable, such as `font: var(--co-semantic-typography-h1)`, follows too. Without `tokens.css`, headings keep their desktop size everywhere. Don't set a heading size of your own for small screens.

`display` is for short hero titles: at 48px, a word of about 12 letters or more can be wider than the narrowest phones.

### Reduced motion

Components follow the user's `prefers-reduced-motion` setting by themselves: movement becomes a fade or an instant change. A product can also force it on any region with `data-co-motion="reduced"`, for example a dashboard that refreshes often, and everything inside it moves the same way ([0064](decisions/0064-reduced-motion-mode.md)).

```tsx
<section data-co-motion="reduced">
  <LiveFeed />
</section>
```

This works without `tokens.css`, since each component's reduced styles are part of its own CSS. With `tokens.css`, `--co-semantic-motion-distance-sm` is also 0 in the region, for your own CSS. There is no way to switch motion back on inside a region: the user's setting always wins.

## Fonts

The tokens specify **Inter** (weights 400, 500, 600, 700) for all UI text, as the literal family name `'Inter'`. The package does not load any fonts, so each product must load Inter itself **under the family name `Inter`**. Without it, text falls back to the system sans-serif.

- **Fontsource** (`@fontsource/inter`) or your own `@font-face` with `font-family: 'Inter'` both work as-is. The docs site uses `@font-face` in `styles/fonts.css`.
- **`next/font`** renames the family to a generated name (such as `__Inter_a1b2c3`), so the tokens' `'Inter'` won't match it. Use one of the options above instead.

## Server rendering

Components are styled with styled-components, which needs server-side style collection to avoid a flash of unstyled content:

- **Next.js Pages Router:** collect styles in `pages/_document.tsx` with `ServerStyleSheet`.
- **Next.js App Router:** add a styled-components registry (below) to the root layout.

### React Server Components

The package marks its components `'use client'`, so in the App Router you can import and render them straight from Server Components:

```tsx
// app/page.tsx — a Server Component
import { Button, Typography } from '@common-origin/design-system'
import { tokens } from '@common-origin/design-system/tokens'

export default function Page() {
  return (
    <>
      <Typography variant="h1">Welcome</Typography>
      <Button variant="primary">Get started</Button>
    </>
  )
}
```

- `tokens` and `iconsData` are plain data and can be read in Server Components. `tokens` is exported by both `@common-origin/design-system` and `@common-origin/design-system/tokens`; `iconsData` only by the main entry.
- Server Components can't pass functions to Client Components. Props such as `onClick`, `onChange` and `linkComponent` have to be set inside a Client Component (a file starting with `'use client'`).

The styled-components registry, from the [Next.js guide](https://nextjs.org/docs/app/guides/css-in-js#styled-components):

```tsx
// app/registry.tsx
'use client'
import React, { useState } from 'react'
import { useServerInsertedHTML } from 'next/navigation'
import { ServerStyleSheet, StyleSheetManager } from 'styled-components'

export default function StyledComponentsRegistry({ children }: { children: React.ReactNode }) {
  const [sheet] = useState(() => new ServerStyleSheet())
  useServerInsertedHTML(() => {
    const styles = sheet.getStyleElement()
    sheet.instance.clearTag()
    return <>{styles}</>
  })
  if (typeof window !== 'undefined') return <>{children}</>
  return <StyleSheetManager sheet={sheet.instance}>{children}</StyleSheetManager>
}
```

Wrap `{children}` in `<StyledComponentsRegistry>` inside `<body>` in `app/layout.tsx`. <!-- verify-docs-ignore: consumer's file -->

## Known issues

| Issue | Workaround |
|---|---|
| Every bundle that uses Icon (Button, IconButton, Alert and more) includes all icon data, because icons are looked up by name at run time. Components themselves tree-shake ([0042](decisions/0042-package-build.md)) | None yet. Research in [#253](https://github.com/common-origin/common-origin-design-system/issues/253) |
