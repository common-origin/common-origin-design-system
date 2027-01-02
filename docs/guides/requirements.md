---
title: Browsers and dependencies
description: The browsers, React, styled-components and Node versions the system supports. Read it before adding the system to a product or choosing which browsers the product supports.
section: Get started
order: 4
covers:
  - docs/foundation/decisions/0071-supported-browsers.md
  - src/lib/useFloatingLayer.ts
---

## Browsers

| Browser | Oldest version |
|---|---|
| Chrome | 114 |
| Edge | 114 |
| Firefox | 125 |
| Safari, on Mac, iPhone and iPad | 17 |

Everything works in these and later versions, and a bug there is ours to fix. They're the first with two features the components need: mixing colours in CSS, for hover and pressed states, and the Popover API, for menus and tooltips.

Older browsers may work, but aren't tested. Before the versions above, menus, popovers and tooltips use simpler positioning. Before Chrome and Edge 111, Firefox 113 and Safari 16.2, buttons lose their fill on hover, so their labels can be hard to read.

The minimum only goes up in a major version. Our browser tests run in Chromium, the engine behind Chrome and Edge. Firefox and Safari aren't tested automatically yet.

## Dependencies

| Package | Version | Where it comes from |
|---|---|---|
| `react` and `react-dom` | {{version react}} | You install it |
| `styled-components` | {{version styled-components}} | You install it |
| `date-fns` | {{version date-fns}} | Comes with the package |
| Node | {{version node}} | For building and rendering on the server |

TypeScript is optional. The package includes its own types.

There's no dependency on Next.js or any other framework, and no other component library.

## Why it works this way

Decisions [0071](../foundation/decisions/0071-supported-browsers.md) (supported browsers) and [0008](../foundation/decisions/0008-framework-agnostic-components.md) (no framework).
