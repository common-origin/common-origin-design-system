# Migration guide: 3.x to 4.0

4.0 makes density simpler: two contexts, `compact` and `default`, and one height scale, `size.control`, that controls and rows share ([decision 0061](docs/foundation/decisions/0061-two-densities-one-height-scale.md)). It removes the third density, the row height tokens, two components that only a parked product used, and the tokens and prop that 3.x deprecated. The full scope is in [#406](https://github.com/common-origin/common-origin-design-system/issues/406).

Nothing changes at the default density, apart from ActionSheet actions and SearchField suggestions, which now take the standard ListItem padding (see [Props](#props)).

## Before you upgrade

1. **Fix what TypeScript strikes through on 3.x.** The `spacing` prop is marked `@deprecated` there, and the deprecated tokens carry `$deprecated` with their replacement.
2. **Search for `comfortable`** in your markup and CSS (see [Density](#density)).
3. **Search for removed CSS variables** if you use `tokens.css` directly (see [Tokens](#tokens)).
4. Upgrade to 4.0 and run your type check: anything left is a type error, apart from plain JavaScript and CSS.

## Components

| Removed | Use instead |
|---|---|
| `TransactionListItem` (and `TransactionListItemProps`, `TransactionStatus`, `TransactionCategory`) | Compose a `ListItem` in a `List`: the merchant as `primary`, the date as `secondary`, a `MoneyDisplay` in `badge` and an `Avatar` in `icon` |
| `DateGroup` (and `DateGroupProps`) | A heading (`Typography`) above each day's `List`, with `DateFormatter` for the date |

## Props

| Component | Removed | Use instead |
|---|---|---|
| List, ListItem | `spacing` | Drop it. Set density on a region with `data-co-density="compact"`, and rows follow it ([P9](docs/foundation/principles.md#p9-serve-the-full-range)). Since 3.1 it has set only the padding, not the height |

In plain JavaScript, `spacing` is ignored: rows take the standard padding.

ActionSheet actions and SearchField suggestions also take the standard ListItem padding now: 12px above and below and 16px at the sides at default, 4px more each way than before. A two-line suggestion is 8px taller.

## Density

| Removed | Use instead |
|---|---|
| `data-co-density="comfortable"` | `default`, or remove the attribute. A region left at `comfortable` takes the density around it, which is `default` unless it sits in a compact region |

At `compact`, these land on their step of the one height scale (changed in the 3.x release before 4.0): Dropdown triggers and SearchField 40px, Menu items 24px, Checkbox and radio rows 24px, and TabBar tabs 40px. SidebarNav's rail is 48px in compact and 56px at default.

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
| `component.alert.title.fontWeight` | `semantic.fontWeight.semibold` |

The matching CSS variables are gone from `tokens.css`: `--co-semantic-size-row-*`, `--co-semantic-size-1500`, `--co-semantic-size-1800`, `--co-component-transaction-list-item-min-height`, `--co-component-checkbox-row-min-height`, `--co-component-sidebar-nav-item-gap`, `--co-component-sidebar-nav-width-rail`, `--co-component-list-item-expanded-indent-*` and `--co-component-alert-title-font-weight`, along with the `[data-co-density="comfortable"]` block.
