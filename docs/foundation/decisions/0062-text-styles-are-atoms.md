# 0062. Text styles are atoms

- **Status:** Accepted
- **Date:** 2026-12-20
- **Decided by:** Ollie (owner)
- **Principles:** P1, P3, P4, P5, P7, P9
- **Amends:** [0014](0014-token-tiers.md) (components no longer depart from a text style through component tokens), [0032](0032-token-modes.md) (density never changes text), [0060](0060-sidebarnav-density-interim.md) (the interim SidebarNav text tokens go) and [0018](0018-indicators-and-labels.md) (labels take the label family)
- **Amended by:** [0069](0069-type-drops-one-step-on-phones.md): every heading, `display` and `h1`–`h6`, shares one tracking, `letterSpacing.tight`, which is a share of the text size
- **Issue:** [#401](https://github.com/common-origin/common-origin-design-system/issues/401)

## Context

[#401](https://github.com/common-origin/common-origin-design-system/issues/401) asked whether text should follow density. Answering it meant first asking how components use the type scale. An audit of `src/components` on 2026-12-20 (after 4.0's density work) found most components read a text style unchanged: Menu, ListItem, the fields, Dropdown, SearchField's input, Checkbox labels, chips and Typography. Twelve didn't. They changed a style through component tokens, which [visual-language.md](../visual-language.md) allowed:

- **Weight:** Button `small` (`caption` at medium), the badge-label family (`caption` or `small` at medium), TabBar's count and the required asterisk (made bold), MoneyDisplay's `weight` prop.
- **Parts instead of a style:** Button `medium` and `large` and TabBar tabs (500 at 14 / 24 and 16 / 24), the WorkspaceSwitcher in a SidebarNav (600 at 16 / 24), CodeBlock (monospace 12 / 20), Avatar initials (their own size for each avatar size).
- **Line height:** Alert's title and message, cut to 20px.
- **Case and tracking:** SearchField's section header (`caption`, uppercase, wide tracking), Breadcrumbs and Badge's count (uppercase).
- **Density:** SidebarNav's item and switcher text, through the two interim tokens in [0060](0060-sidebarnav-density-interim.md).

Two gaps in the scale explained most of them: it had no medium-weight style for UI text, and no monospace style. A third explained the rest: a style was a CSS `font` value only, so it couldn't carry its tracking (Typography added it to headings in its own code) or its case (`overline` was described as uppercase, but nothing made it so).

The owner set the principle: text styles are atoms, used unchanged all the way up, and any break needs a decision.

## Decision

1. **Components use text styles unchanged.** A component picks a style by job and never changes its weight, size, line height, tracking or case. A departure needs a decision record. This replaces the rule that let components depart through component tokens; a component token may still name the style a component uses (for example `component.field.label.typography`), but only as a reference to a style.
2. **A label family for UI text.** `labelSmall` (500, 12 / 16), `labelMedium` (500, 14 / 20) and `labelLarge` (500, 16 / 24) are for short text on controls and indicators. Semantic tokens, built from `fontWeight.medium` and the existing sizes and line heights.
3. **The semibold `label` goes.** Field labels and its other users take `labelMedium`, and Typography's `variant="label"` renders it. One label family at one weight, with no near-duplicates.
4. **A `code` style.** 400, 12 / 20, `fontFamily.monospace`, for code.
5. **A style carries its tracking and case.** One shared helper, `textStyle()`, writes a style's font, tracking and case, and Typography and every component use it. Headings keep their tracking wherever they're used, and `overline` is uppercase with wide tracking. When the DTCG composite tokens arrive ([0017](0017-token-pipeline-dtcg-style-dictionary-5.md)), the helper reads them instead.
6. **Text doesn't follow density.** Density is the height scale and its insets ([0061](0061-two-densities-one-height-scale.md)); every style is the same in both contexts. Changing a style per density would reach everything that reads it: reading text and field input (which iOS zooms into below 16px) through `body`, or buttons, tabs and labels through the label family, whose smallest step has nowhere to go.
7. **Each break lands on a style:**

   | Component | Style |
   |---|---|
   | Button `small`, `medium`, `large`; TabBar tabs | `labelSmall`, `labelMedium`, `labelLarge`; `labelMedium` |
   | StatusLabel, CategoryLabel, Tag (small, medium); TabBar's count | `labelSmall`, `labelMedium`; `labelSmall` |
   | Field labels, the required asterisk, Dropdown, Slider and DateFormatter labels, CardSmall's subtitle and meta | `labelMedium` |
   | Alert title, message | `labelLarge`, `small` |
   | SearchField's section header | `overline` |
   | Breadcrumbs | `caption`, in sentence case |
   | Avatar initials xs, sm, md, lg, xl | `labelSmall`, `labelMedium`, `labelLarge`, `h6`, `h5`; the code builds the initials in capitals |
   | CodeBlock | `code` |
   | SidebarNav items, WorkspaceSwitcher | `labelMedium`, `labelLarge`, in both densities |
   | MoneyDisplay | its size's style; the `weight` prop goes |

## Consequences

- 4.0 adds `typography.labelSmall`, `labelMedium`, `labelLarge` and `code`, and removes `typography.label`, MoneyDisplay's `weight` prop and the component text tokens that changed a style. [MIGRATION-V4.md](../../../MIGRATION-V4.md) lists each.
- Visible changes: field labels and the other `label` users go from semibold to medium; Alert's title and message are smaller; SearchField's section header is bold; Breadcrumbs lose their capitals; large and extra-large Avatar initials are semibold; SidebarNav text is 14px medium and the WorkspaceSwitcher 16px medium, in both densities; Button `medium` and TabBar tabs keep their size on a 20px line. No height changes: heights come from the size scale.
- The interim SidebarNav tokens and their compact overrides go, so density changes no text and, with [0061](0061-two-densities-one-height-scale.md)'s removals, no component token.
- A new text job is a new style with the owner's sign-off ([0022](0022-no-component-spacing-tokens.md) rule on new tokens), not a component override.
