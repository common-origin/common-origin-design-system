---
title: Which label do I use?
description: How to choose between Badge, StatusLabel, CategoryLabel, Tag and the chips. Read it before showing a count, a status, a category or a filter.
section: Use the system
covers:
  - src/components/atoms/Badge/Badge.tsx
  - src/components/atoms/StatusLabel/StatusLabel.tsx
  - src/components/atoms/CategoryLabel/CategoryLabel.tsx
  - src/components/atoms/Tag/Tag.tsx
  - src/components/atoms/Chip/Chip.tsx
  - src/components/atoms/Chip/FilterChip.tsx
  - src/components/atoms/Chip/InputChip.tsx
---

Several components show a short piece of text or a number. Each has one job. Pick by what the label means, not by how it looks.

| Component | Use for | Not for | Example |
|---|---|---|---|
| [Badge](../../components/Badge.md) | A count or a dot anchored to another element, such as a button, tab or icon. | Standalone labels or status text. Use StatusLabel or Tag. | {{example badge: Three unread messages, on an Inbox button}} |
| [StatusLabel](../../components/StatusLabel.md) | The status of something: pending, completed, failed and so on. Always shows an icon, so status never relies on colour alone. | Categories or neutral metadata. Status colours mean status. | {{example status-label: Completed}} |
| [CategoryLabel](../../components/CategoryLabel.md) | Colour-codes an item's category, such as a transaction's, with an optional icon. Category colours carry no status meaning. | Status (use StatusLabel) or neutral metadata (use Tag). | {{example category-label: Groceries, in periwinkle}} |
| [Tag](../../components/Tag.md) | Neutral metadata in dense layouts: `default`, or `emphasis` (the strongest neutral fill) to make one stand out. | Status (use StatusLabel), or a coloured category (use CategoryLabel). | {{example tag: A version number, and New with emphasis}} |
| [Chip](../../components/Chip.md) | A static, chip-shaped label. | Anything clickable. Use a Button, or one of the interactive chips below. | {{example chip: Design}} |
| [FilterChip](../../components/FilterChip.md) | Toggles a filter on and off. Selected shows light blue with a checkmark. | Applied values the user can remove. Use InputChip. | {{example filter-chip: Open now, selected}} |
| [InputChip](../../components/InputChip.md) | A value the user has added and can remove, such as an applied filter. | On/off toggles. Use FilterChip. | {{example input-chip: Under $20, with a remove button}} |

## Sizes

Labels share one height scale: small {{size.label.small}}, medium {{size.label.medium}} and large {{size.label.large}}. StatusLabel and Tag take small and medium; CategoryLabel takes medium and large. Chips have one size, at least {{size.label.medium}} tall.

## Why it works this way

Decisions [0016](../foundation/decisions/0016-accent-selection-and-chip-types.md) (chip types), [0018](../foundation/decisions/0018-indicators-and-labels.md) (indicators and labels), [0029](../foundation/decisions/0029-accent-emphasis-audit.md) (emphasis) and [0035](../foundation/decisions/0035-chips-have-one-size.md) (one chip size).
