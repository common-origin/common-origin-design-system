# Migration guide: 3.x to 4.0

4.0 makes density simpler: two contexts, `compact` and `default`, and one height scale, `size.control`, that controls and rows share ([decision 0061](docs/foundation/decisions/0061-two-densities-one-height-scale.md)). It removes the third density, the row height tokens, two components that only a parked product used, and the tokens and prop that 3.x deprecated. The full scope is in [#406](https://github.com/common-origin/common-origin-design-system/issues/406).

It also makes text styles atoms: components use the type scale unchanged, a new label family carries UI text, and text no longer follows density ([decision 0062](docs/foundation/decisions/0062-text-styles-are-atoms.md), [#401](https://github.com/common-origin/common-origin-design-system/issues/401)). Some text looks different as a result (see [Text](#text)).

Heights don't change at the default density. Apart from the text changes, the only difference there is that ActionSheet actions and SearchField suggestions now take the standard ListItem padding (see [Props](#props)).

## Before you upgrade

1. **Fix what TypeScript strikes through on 3.x.** The `spacing` prop is marked `@deprecated` there, and the deprecated tokens carry `$deprecated` with their replacement.
2. **Search for `comfortable`** in your markup and CSS (see [Density](#density)).
3. **Search for `typography.label`, `variant="caption"` and MoneyDisplay's `weight`** (see [Text](#text)).
4. **Search for removed CSS variables** if you use `tokens.css` directly (see [Tokens](#tokens)).
5. Upgrade to 4.0 and run your type check: anything left is a type error, apart from plain JavaScript and CSS.

## Components

| Removed | Use instead |
|---|---|
| `TransactionListItem` (and `TransactionListItemProps`, `TransactionStatus`, `TransactionCategory`) | Compose a `ListItem` in a `List`: the merchant as `primary`, the date as `secondary`, a `MoneyDisplay` in `badge` and an `Avatar` in `icon` |
| `DateGroup` (and `DateGroupProps`) | A heading (`Typography`) above each day's `List`, with `DateFormatter` for the date |

## Props

| Component | Removed | Use instead |
|---|---|---|
| MoneyDisplay | `weight` (and the `MoneyDisplayWeight` type) | Drop it. It never changed the rendered weight: the amount takes its size's text style (`caption`, `body`, `h3`, `h2`) |
| List, ListItem | `spacing` | Drop it. Set density on a region with `data-co-density="compact"`, and rows follow it ([P9](docs/foundation/principles.md#p9-serve-the-full-range)). Since 3.1 it has set only the padding, not the height |

In plain JavaScript, `spacing` is ignored: rows take the standard padding.

ActionSheet actions and SearchField suggestions also take the standard ListItem padding now: 12px above and below and 16px at the sides at default, 4px more each way than before. A two-line suggestion is 8px taller.

## Density

| Removed | Use instead |
|---|---|
| `data-co-density="comfortable"` | `default`, or remove the attribute. A region left at `comfortable` takes the density around it, which is `default` unless it sits in a compact region |

At `compact`, these land on their step of the one height scale (changed in the 3.x release before 4.0): Dropdown triggers and SearchField 40px, Menu items 24px, Checkbox and radio rows 24px, and TabBar tabs 40px. SidebarNav's rail is 48px in compact and 56px at default.

## Text

Components now use the text styles unchanged ([decision 0062](docs/foundation/decisions/0062-text-styles-are-atoms.md)). What you'll see:

| Where | 3.x | 4.0 |
|---|---|---|
| Field labels, Dropdown, Slider and DateFormatter labels, CardSmall's subtitle and meta, `<Typography variant="label">` | `label`, semibold (600) | `labelMedium`, medium (500) |
| Button `medium`, TabBar tabs | 14px on a 24px line | `labelMedium`: 14px on a 20px line. Heights don't change |
| Button `small`, StatusLabel, CategoryLabel and Tag | `caption` or `small` made medium | `labelSmall`, `labelMedium` (the same look) |
| TabBar's count | `caption` made bold | `labelSmall`, medium |
| Alert | title `h6` (18px semibold), message `body` (16px), both on a 20px line | title `labelLarge` (16px medium), message `small` (14px) |
| SearchField's section header | `caption` (regular), uppercase with wide tracking | `overline`: bold, uppercase, wide tracking |
| Breadcrumbs, `<Typography variant="caption">` | uppercase | sentence case. Use `overline` where you want capitals |
| Badge's count | uppercase | as written (counts are numbers) |
| Avatar initials | 12–20px medium, on a 1:1 line | `labelSmall`, `labelMedium`, `labelLarge`, `h6`, `h5` for xs to xl |
| CodeBlock | monospace 12px on a 20px line | `code` (the same look) |
| SidebarNav items, WorkspaceSwitcher in a SidebarNav | 14px in compact, 16px at default; the switcher semibold | `labelMedium` and `labelLarge` in both densities |

Density no longer changes any text. If you styled your own text from `typography.label`, use `typography.labelMedium`; for your own controls, pick from the label family by size.

## Tokens

| Removed | Use instead |
|---|---|
| `semantic.size.row.sm` | `semantic.size.control.sm` (same values) |
| `semantic.size.row.md` | `semantic.size.control.lg` (same values) |
| `semantic.size.row.lg` | None: grow a two-line row from `semantic.size.control.lg` with its content |
| `semantic.size.1500`, `semantic.size.1800` | None: nothing in the system used them after the removals above |
| `component.transactionListItem.minHeight` | None (the component is gone) |
| `component.checkbox.row.minHeight` | `semantic.size.control.sm` |
| `component.sidebarNav.item.gap` | `semantic.space.200` |
| `component.sidebarNav.width.rail` | None: the rail is `semantic.size.control.md` plus the nav's padding on each side |
| `component.listItem.expandedIndent.compact`, `component.listItem.expandedIndent.comfortable` | None: expanded content is padded by the row's own inset |
| `component.alert.title.fontWeight` | None: the title is `semantic.typography.labelLarge` |
| `semantic.typography.label` | `semantic.typography.labelMedium` (medium, not semibold) |
| `component.button.primary.font`, `component.button.sizes.small.font`, `component.button.sizes.medium.font`, `component.button.sizes.large.font`, `component.button.sizes.small.fontWeight` | `semantic.typography.labelSmall`, `labelMedium`, `labelLarge` |
| `component.badge.label.fontWeight` | None: `component.badge.label.typography.*` now name `labelSmall` and `labelMedium` |
| `component.tabBar.badge.fontWeight` | None: `component.tabBar.badge.typography` names `labelSmall` |
| `component.field.requiredIndicator.fontWeight` | None: the asterisk takes the label's style |
| `component.alert.title.lineHeight`, `component.alert.message.lineHeight` | None: each style carries its line height |
| `component.searchField.sectionHeader.letterSpacing` | None: `component.searchField.sectionHeader.typography` names `overline`, and `textStyle('overline')` adds the tracking |
| `component.avatar.initials.*` | The label family, `h6` and `h5` (see [Text](#text)) |
| `component.codeBlock.fontFamily`, `component.codeBlock.fontSize`, `component.codeBlock.lineHeight` | `semantic.typography.code` |
| `component.sidebarNav.item.typography`, `component.sidebarNav.switcher.typography` | `semantic.typography.labelMedium`, `labelLarge` |
| `component.badge.count.lineHeight` | None: the count takes `caption` |

New in 4.0: `semantic.typography.labelSmall`, `labelMedium`, `labelLarge` and `code`.

The matching CSS variables are gone from `tokens.css`: `--co-semantic-size-row-*`, `--co-semantic-size-1500`, `--co-semantic-size-1800`, `--co-component-transaction-list-item-min-height`, `--co-component-checkbox-row-min-height`, `--co-component-sidebar-nav-item-gap`, `--co-component-sidebar-nav-width-rail`, `--co-component-list-item-expanded-indent-*` `--co-component-alert-title-font-weight`, `--co-semantic-typography-label`, and the text variables for Button, Badge, TabBar, the required asterisk, Alert, SearchField, Avatar, CodeBlock and SidebarNav named above, along with the `[data-co-density="comfortable"]` block and its SidebarNav text overrides.
