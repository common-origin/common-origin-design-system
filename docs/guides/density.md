---
title: Density
description: How to make a region of a product compact, what changes and when to use it. Read it before building tables, filters, toolbars and other dense screens.
section: Use the system
covers:
  - src/tokens/modes/density/compact.json
  - src/components/controlHeights.test.tsx
---

Density is a mode, not a prop. Set it on any element and every control inside that element takes it: a whole app, one table or a sidebar. Components don't change; the tokens they read do.

{{example density: The same controls side by side, compact and default}}

## Set it up

```tsx
// Once, at the root of the app: the CSS variables the modes switch
import '@common-origin/design-system/tokens.css'

// Then on any element: everything inside it takes that density
<section data-co-density="compact">
  <TransactionsTable />
</section>
```

Without `tokens.css`, components render the default density. Regions nest: a `data-co-density="default"` inside a compact region resets it. Density and [theme](dark-mode.md) can be set on the same element.

## What changes

Control heights move one step, and the padding inside controls moves one step with them.

| Height | Compact | Default | Takes it |
|---|---|---|---|
| Small | {{size.control.sm compact}} | {{size.control.sm}} | Small buttons, menu items, Checkbox rows |
| Medium | {{size.control.md compact}} | {{size.control.md}} | Medium buttons, navigation rows |
| Large | {{size.control.lg compact}} | {{size.control.lg}} | Large buttons, fields, list rows, tabs |

Controls and rows share this one scale, so everything in a region lines up. Text, colour, radius and layout spacing stay the same.

## When to use it

Use compact for dense, data-heavy work: tables, filters and toolbars in tools and dashboards, where people scan and act on many rows. Leave editorial pages, occasional tasks and touch-first screens at default.

## Accessibility

Compact never makes a control or row smaller than {{size.pointerTarget}}, the minimum pointer target (WCAG 2.2, 2.5.8), on any kind of pointer, touch included. That's what lets dense products fit, so for screens used mainly by touch, prefer default.

## Why it works this way

Decisions [0032](../foundation/decisions/0032-token-modes.md) (token modes), [0034](../foundation/decisions/0034-control-heights.md) (control heights), [0041](../foundation/decisions/0041-components-read-css-variables.md) (CSS variables), [0051](../foundation/decisions/0051-row-heights-and-dense-targets.md) (dense targets) and [0061](../foundation/decisions/0061-two-densities-one-height-scale.md) (one height scale).
