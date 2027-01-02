import type { ReactNode } from 'react'
import styled from 'styled-components'
import { Badge, Button, CategoryLabel, Chip, FilterChip, InputChip, Stack, StatusLabel, Tag, Typography, type TypographyProps } from '../components'
import { DensityPreview } from './DensityPreview'
import { ThemePreview } from './ThemePreview'
import tokens from '@/lib/cssTokens'

// Two columns side by side, stacking on narrow screens
const Columns = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
  gap: ${tokens.semantic.space[800]};
`

// Not headings: a guide's own outline is its title and sections
const typeScale: [NonNullable<TypographyProps['variant']>, string][] = [
  ['display', 'Display'],
  ['h1', 'Heading 1'],
  ['h2', 'Heading 2'],
  ['h3', 'Heading 3'],
  ['h4', 'Heading 4'],
  ['h5', 'Heading 5'],
  ['h6', 'Heading 6'],
  ['body', 'Body'],
  ['small', 'Small'],
  ['caption', 'Caption'],
]

// So sample headings don't look like the guide's own
const Frame = styled.div`
  border: ${tokens.semantic.border.default};
  border-radius: ${tokens.semantic.radius.lg};
  padding: ${tokens.semantic.space[600]};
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
  'type-scale': (
    <Frame>
      <Stack direction="column" gap="md">
        {typeScale.map(([variant, name]) => (
          <Typography key={variant} variant={variant} as="p">{name}</Typography>
        ))}
      </Stack>
    </Frame>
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
