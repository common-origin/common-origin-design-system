---
title: Typography
description: Which text style to use for each job, how to order headings, and what changes on phones. Read it before adding headings or text to a screen, or setting text in your own CSS.
section: Foundations
order: 1
covers:
  - src/components/atoms/Typography/Typography.tsx
  - src/tokens/modes/screen/phone.json
---

Text comes in ready-made styles. Each one sets the size, line height, weight, letter spacing and case together, so pick a style by its job and use it unchanged.

{{example type-scale: The main text styles, largest first}}

## Choose a style

Set the style with the `variant` prop of [Typography](../../components/Typography.md).

| Style | Use it for | Size / line height | On phones |
|---|---|---|---|
| `display` | A short hero title | {{typography.display}} | {{typography.display phone}} |
| `h1` | The page's title | {{typography.h1}} | {{typography.h1 phone}} |
| `h2` | The page's main sections | {{typography.h2}} | {{typography.h2 phone}} |
| `h3` | The third level of heading | {{typography.h3}} | {{typography.h3 phone}} |
| `h4` | The fourth level | {{typography.h4}} | {{typography.h4 phone}} |
| `h5` | The fifth level | {{typography.h5}} | {{typography.h5 phone}} |
| `h6` | The smallest heading | {{typography.h6}} | {{typography.h6 phone}} |
| `subtitle` | A short line under a heading | {{typography.subtitle}} | The same |
| `body` | Paragraphs. The default | {{typography.body}} | The same |
| `small` | Secondary text | {{typography.small}} | The same |
| `caption` | Helper text, metadata and image captions | {{typography.caption}} | The same |
| `overline` | A short label above a heading, in capitals | {{typography.overline}} | The same |
| `label` | The name of a field or control | {{typography.labelMedium}} | The same |

- **Most components set their own text.** Buttons, fields, tabs and labels already have the right style, so you don't add one.
- **For code,** use [CodeBlock](../../components/CodeBlock.md). **For amounts of money,** use [MoneyDisplay](../../components/MoneyDisplay.md).
- **If no style fits,** [ask for one](https://github.com/common-origin/common-origin-design-system/issues) rather than changing a size, weight or line height.

## Order your headings

People using a screen reader move through a page by its headings, so their levels have to match the page's structure:

- Give each page one `h1`, and don't skip a level on the way down.
- Choose the level from the structure, never for its size. When the right level looks too big or too small, keep the level and change the style:

```tsx
import { Typography } from '@common-origin/design-system'

// A level 2 heading, in the smaller h4 style
export const PanelTitle = () => (
  <Typography variant="h4" as="h2">Recent orders</Typography>
)
```

`display` is a level 1 heading too. If the page has another title, give one of them a different element with `as`.

## On phones

On screens narrower than {{base.breakpoint.md}}, `display` and every heading take a smaller size from the same scale. It happens by itself once `tokens.css` is [loaded](setup.md#2-load-the-tokens), so never set a phone size yourself.

- Body text stays the same size, because small text is harder to read, and iPhones zoom the page when a field's text is smaller than `body`.
- It follows the width of the screen, not the container. Printed pages keep the larger sizes.
- Keep `display` titles short. A word of about 12 letters can be wider than the narrowest phones, so use `h1` for a longer one.

## Show what matters

Hierarchy comes from size and weight, not colour. Text has two levels: the default, and `color="subdued"` for what matters less. Keep the other colours for their meaning, such as `error`, and say it in words too.

## In your own CSS

Use Typography where you can. Where you can't, read the style's variable. It follows the phone sizes too, but can't carry letter spacing, so add that for a heading:

```css
.title {
  font: var(--co-semantic-typography-h2);
  letter-spacing: var(--co-semantic-letter-spacing-tight);
}
```

- `display` and every heading share this spacing. It's a share of the text's size, so it's right at every size.
- `overline` needs `--co-semantic-letter-spacing-wide` and capitals. Every other style uses normal spacing.
- Don't size text with `vw` or `clamp()`. It can stop people making text larger by zooming.
- In TypeScript, `tokens.semantic.typography` always gives the larger size. Use the CSS variable when it has to change on phones.

## Why it works this way

Decisions [0050](../foundation/decisions/0050-headings-are-semibold.md) (heading weights), [0062](../foundation/decisions/0062-text-styles-are-atoms.md) (styles are used unchanged) and [0069](../foundation/decisions/0069-type-drops-one-step-on-phones.md) (phone sizes and letter spacing).
