---
title: Dark mode
description: How to turn on the dark theme, follow the device setting without a flash, and what it changes. Read it before adding a theme to a product, or writing CSS with colours of its own.
section: Use the system
covers:
  - scripts/generate-palette.mjs
  - scripts/palette/params.mjs
---

Dark mode is a theme, not a prop. Set it on any element and everything inside it takes the dark colours: a whole app, or one region. Components don't change; the tokens they read do. The docs site uses it: pick a theme from the menu in its header.

{{example theme: The same controls side by side, light and dark}}

## Set it up

```tsx
// Once, at the root of the app: the CSS variables the modes switch
import '@common-origin/design-system/tokens.css'

// Then on any element: everything inside it takes the dark theme
<html data-co-theme="dark">…</html>
```

Two things are the product's job:

- **Load `tokens.css`.** Without it, or without the attribute, everything renders light.
- **Take the colours in your own CSS from the `--co-*` variables**, so they switch too.

Themes nest: a `data-co-theme="light"` inside a dark region resets it. [Density](density.md) and theme can be set on the same element.

## Follow the device setting

`tokens.css` never turns dark by itself. To follow the device setting, set the attribute in `<head>`, before the page paints, so there's no flash:

```html
<script>
  document.documentElement.setAttribute(
    'data-co-theme',
    matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  )
</script>
```

## How it works

The theme changes colour and shadow only. Each colour step keeps its job in both themes: step 100 is the page and 1200 is primary text, light or dark. One set of rules gives both themes the rest:

- Solid fills sit where their label reads at the contrast secondary text has with the page.
- Fills on a surface are translucent, so they show on the page, a card or a dialog.
- Surfaces get lighter as they rise.

The theme supplies only its grey scale, how strongly the scrim dims the page, and how strong shadows are.

## Accessibility

Every pairing meets WCAG 2.2 AA in both themes: text at 4.5:1 or more on every surface and fill, including hover and pressed states, and control edges at 3:1. Each colour's light and dark contrast is in [the colour tokens](../../tokens/color.md).

## What's checked

It's ready for products. Every token pairing is checked in both themes, and the components on the browser test pages are checked in both too. Components without a test page are covered by the token checks only.

## Why it works this way

Decisions [0054](../foundation/decisions/0054-dark-mode-theme-mode.md) (the theme mode) and [0056](../foundation/decisions/0056-one-set-of-colour-rules.md) (one set of colour rules).
