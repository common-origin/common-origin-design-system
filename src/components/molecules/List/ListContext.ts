import { createContext } from 'react'

export type ListSpacing = 'compact' | 'default'

/**
 * The padding inside the rows that ActionSheet and SearchField build from ListItem: `compact` is
 * one inset step tighter. Internal: not exported from the package, and not density, which a
 * product sets on a region with `data-co-density` (P9, decision 0061). List's public `spacing`
 * prop was removed in 4.0.
 */
export const ListSpacingContext = createContext<ListSpacing>('default')
