---
title: Set up a product
description: How to install the system, load its stylesheet and font, and connect your router. Read it before the first screen in a project.
section: Get started
order: 1
covers:
  - src/tokens.ts
  - src/lib/cssVariables.ts
---

The system works in any React app: Next.js, Vite, React Router and others. Setup is three steps, and two more if they apply.

## 1. Install it

```bash
npm install @common-origin/design-system react react-dom styled-components
```

It needs React {{version react}} and styled-components {{version styled-components}}. [Browsers and dependencies](requirements.md) lists the rest.

## 2. Load the tokens

Import `tokens.css` once, at the root of the app:

```tsx
import '@common-origin/design-system/tokens.css'
```

Components look right without it, because each one carries its own values. Load it anyway, because these need it:

- [density](density.md) and [dark mode](dark-mode.md)
- smaller headings on phones, narrower than {{base.breakpoint.md}}
- the `--co-*` variables, in CSS of your own

## 3. Load Inter

All text is set in Inter, and the package doesn't load fonts. Without it, text falls back to the device's own font. The simplest way is Fontsource:

```bash
npm install @fontsource/inter
```

```tsx
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
```

Your own `@font-face` works too, if its family is named exactly `Inter`. **Don't use `next/font`**: it renames the family, so the tokens can't find it.

## Build a screen

```tsx
import { Button, Stack, Typography } from '@common-origin/design-system'

export function Welcome() {
  return (
    <Stack direction="column" gap="md" alignItems="flex-start">
      <Typography variant="h1">Welcome</Typography>
      <Button variant="primary">Get started</Button>
    </Stack>
  )
}
```

If your framework renders on the server, as Next.js does, [set that up too](server-rendering.md). Without it, pages show unstyled for a moment.

## Connect your router

Components that navigate render a plain link. To move between pages without a full load, pass your router's link as `linkComponent`:

```tsx
import Link from 'next/link'
import { Button } from '@common-origin/design-system'

export const AboutLink = () => (
  <Button purpose="link" url="/about" linkComponent={Link}>About</Button>
)
```

## Use the tokens in your own styles

Take every colour, space and size from a token, never a raw value. In CSS, use the variables:

```css
.panel {
  color: var(--co-semantic-color-text-default);
  padding: var(--co-semantic-space-300);
}
```

In TypeScript, import the tokens with the components, or on their own:

```tsx
import { tokens } from '@common-origin/design-system/tokens'

const padding = tokens.semantic.space[300]
```

- Use semantic tokens only. Base tokens exist to build them.
- Don't set the variables yourself to restyle components. An override on an element doesn't reach the variables built on it. Use the modes instead.

## Helpful links

- [The package on npm](https://www.npmjs.com/package/@common-origin/design-system)
- [The repository](https://github.com/common-origin/common-origin-design-system), and [its releases](https://github.com/common-origin/common-origin-design-system/releases)
- [Report a problem or ask for something](https://github.com/common-origin/common-origin-design-system/issues)
- [Lucide](https://lucide.dev/icons/), where most of the icons come from
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/), the accessibility standard the components meet at level AA
