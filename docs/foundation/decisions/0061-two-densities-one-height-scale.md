# 0061. Two densities and one height scale

- **Status:** Accepted
- **Date:** 2026-12-20
- **Decided by:** Ollie (owner)
- **Principles:** P2, P4, P5, P7, P9
- **Amends:** [0032](0032-token-modes.md) (density has two contexts), [0034](0034-control-heights.md) (rows use the control scale, with no vertical padding), [0051](0051-row-heights-and-dense-targets.md) (`size.row` and rule 3), [0059](0059-sidebarnav-rows-use-control-height.md) (SidebarNav is no longer an exception) and [0060](0060-sidebarnav-density-interim.md) (the gap token)
- **Issue:** [#334](https://github.com/common-origin/common-origin-design-system/issues/334); the removals in [#406](https://github.com/common-origin/common-origin-design-system/issues/406)

## Context

[#334](https://github.com/common-origin/common-origin-design-system/issues/334) set out to move the last fixed-height components onto density. Auditing them showed the sizing model had grown two scales for one job. Measured on the docs site on 2026-12-06 (3.6.0):

| | Compact | Default | Comfortable |
|---|---|---|---|
| `size.control.sm` / `size.row.sm` | 24 / 24 | 32 / 32 | 40 / 40 |
| `size.control.lg` / `size.row.md` | 40 / 40 | 48 / 48 | 56 / 56 | <!-- verify-docs-ignore: token names, not files -->
| `size.row.lg` (TransactionListItem only) | 64 | 72 | 80 |
| Dropdown trigger (`control.lg` + 8px vertical padding) | 42 | 48 | 56 |
| SearchField (`control.lg` + fixed padding) | 44 | 48 | 56 |
| Menu item (`row.sm` + `inset.xs` vertical padding) | 28 | 32 | 40 |
| Checkbox and radio row (`component.checkbox.row.minHeight`) | 32 | 32 | 32 |
| TabBar tab (fixed padding) | 48 | 48 | 48 |

- `size.row.sm` and `size.row.md` have the same values as `size.control.sm` and `size.control.lg` in every context, and ListItem gets its 40 / 48 / 56px from its content and `space.inset` with or without its min-height. <!-- verify-docs-ignore: token names, not files -->
- Whether a component read the row or the control scale depended on what it was called, not on its job; SidebarNav's rows already read `size.control.md` ([0059](0059-sidebarnav-rows-use-control-height.md)). <!-- verify-docs-ignore: token names, not files -->
- Vertical padding put three components off the 8px grid in compact.
- Checkbox and radio rows were 32px, not the 48px [0051](0051-row-heights-and-dense-targets.md) rule 3 assumed, so making them the inputs' height would have grown them 16px at default.
- No product uses `comfortable`. TransactionListItem and DateGroup are used only by A2UI, which is parked.

## Decision

1. **Density has two contexts, `compact` and `default`.** `comfortable` is removed. Everything else in [0032](0032-token-modes.md) stands: modes change token values under the same names, a product sets density on any region, and `default` renders as the product does today.
2. **There is one height scale, `size.control`** (`sm`, `md`, `lg`: 24 / 32 / 40px in compact, 32 / 40 / 48px at default). "Control" means anything a pointer clicks or selects, rows included. `size.row` is removed.
3. **Each job takes one step:**

   | Job | Step | Compact / default |
   |---|---|---|
   | Dense row, small button: Menu items, SidebarNavSection header, Checkbox and radio rows, Button and IconButton `sm` | `control.sm` | 24 / 32px |
   | Navigation row, medium button: SidebarNav items, WorkspaceSwitcher, Button and IconButton `md` | `control.md` | 32 / 40px | <!-- verify-docs-ignore: token names, not files -->
   | Field, large button, list row, tab: the field family, Dropdown trigger and options, SearchField and its suggestions, Button `lg`, ListItem, ActionSheet actions, TabBar tabs | `control.lg` | 40 / 48px |

   Options in a pop-up list keep two heights on purpose: Menu is a dense list of commands, while Dropdown options and SearchField suggestions belong to their field. A multi-line row grows from its `control.lg` minimum with its content (a two-line ListItem is 64 / 72px). Labels and chips keep the fixed label scale ([0018](0018-indicators-and-labels.md), [0035](0035-chips-have-one-size.md)).
4. **Vertical padding never makes a single-line element taller than its step.** Controls and single-line rows take their step as a `min-height`, centre their content and have no vertical padding, as [0034](0034-control-heights.md) rule 2 already says for controls; horizontal padding comes from `space.inset`. A row that can hold several lines (ListItem) keeps `space.inset` padding above and below ([0051](0051-row-heights-and-dense-targets.md) rule 2), as long as one line of its content plus that padding equals its step, so its single-line height is the step itself (12 + 24 + 12 = 48px at default).
5. **Checkbox and radio rows are `control.sm`**, not the inputs' height. This replaces [0051](0051-row-heights-and-dense-targets.md) rule 3.
6. **Compact's `space.inset.xs` and `space.inset.sm` are both 4px.** A 2px step would be off the 4px grid.
7. **The icon-to-label gap doesn't follow density.** It's 8px in both contexts, so SidebarNav reads `semantic.space.200` and [0060](0060-sidebarnav-density-interim.md)'s interim gap token, the one exception to [0022](0022-no-component-spacing-tokens.md), goes. [#402](https://github.com/common-origin/common-origin-design-system/issues/402) is closed. SidebarNav's two interim text tokens stay until [#401](https://github.com/common-origin/common-origin-design-system/issues/401).
8. **TransactionListItem and DateGroup are removed** (P4: no product that's in use needs them).
9. **Everything ships in 4.0** (P7), removals and the changes that depend on them together, with no deprecation release first. The 24px floor on every pointer ([0039](0039-target-size.md), [0051](0051-row-heights-and-dense-targets.md) rule 1) is unchanged, and so is `size.touchTarget` for invisible hit areas.

## Consequences

- Nothing changes at default, apart from SidebarNav's rail, which is 48 / 56px with `comfortable` gone. In compact, Dropdown (42 → 40px), SearchField (44 → 40px) and Menu items (28 → 24px) land on the grid, Checkbox and radio rows go to 24px and TabBar tabs to 40px.
- [#334](https://github.com/common-origin/common-origin-design-system/issues/334) moves Checkbox and radio rows, TabBar, Dropdown, SearchField, Menu, SidebarNavSection and ListItem onto the scale. [#406](https://github.com/common-origin/common-origin-design-system/issues/406) removes TransactionListItem, DateGroup, `comfortable`, `size.row`, `component.transactionListItem.minHeight`, `component.checkbox.row.minHeight`, `component.sidebarNav.item.gap` and List's deprecated `spacing` prop, with migration notes.
- [P9](../principles.md#p9-serve-the-full-range) names two density contexts. `visual-language.md`'s density rule is a Target until 4.0 ships; `usage.md`, `docs/tokens/` and the density guide describe the shipped package and change with #406.
- meal-agent uses `<List spacing="comfortable">` twice; that prop was already due to go in 4.0.
- [#403](https://github.com/common-origin/common-origin-design-system/issues/403) (may density change component tokens) is left with SidebarNav's two text tokens, and settles with [#401](https://github.com/common-origin/common-origin-design-system/issues/401).
