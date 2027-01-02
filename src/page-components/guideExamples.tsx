import type { ReactNode } from 'react'
import styled from 'styled-components'
import { Badge, Button, CategoryLabel, Chip, FilterChip, InputChip, Stack, StatusLabel, Tag } from '../components'
import { DensityPreview } from './DensityPreview'
import { ThemePreview } from './ThemePreview'
import tokens from '@/lib/cssTokens'

// Two columns side by side, stacking on narrow screens
const Columns = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
  gap: ${tokens.semantic.space[800]};
`

/**
 * The live examples a guide can show, by the name its `{{example name: words}}` marker uses
 * (decision 0070). src/lib/guides.test.ts fails when this and the guides disagree.
 */
export const guideExamples: Record<string, ReactNode> = {
  density: (
    <Columns>
      <DensityPreview density="compact" />
      <DensityPreview density="default" />
    </Columns>
  ),
  theme: (
    <Columns>
      <ThemePreview theme="light" />
      <ThemePreview theme="dark" />
    </Columns>
  ),
  badge: (
    <Badge count={3} aria-label="3 unread messages">
      <Button variant="secondary" size="small">Inbox</Button>
    </Badge>
  ),
  'status-label': <StatusLabel status="completed" liveRegion={false} />,
  'category-label': <CategoryLabel color="periwinkle">Groceries</CategoryLabel>,
  tag: (
    <Stack direction="row" gap="sm" alignItems="center">
      <Tag>v2.17</Tag>
      <Tag variant="emphasis">New</Tag>
    </Stack>
  ),
  chip: <Chip>Design</Chip>,
  'filter-chip': (
    <FilterChip selected onClick={() => {}}>
      Open now
    </FilterChip>
  ),
  'input-chip': <InputChip onDismiss={() => {}}>Under $20</InputChip>,
}
