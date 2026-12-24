import React from 'react'
import { ComponentDocumentation } from '../../../lib/docgen/types'
import { FilterChip } from './FilterChip'
import { Stack } from '../Stack'
import { Typography } from '../Typography'

// Stateful example for single-toggle use case
const SingleToggleExample: React.FC = () => {
  const [active, setActive] = React.useState(false)
  return (
    <FilterChip selected={active} onClick={() => setActive(prev => !prev)}>
      {active ? 'Notifications On' : 'Notifications Off'}
    </FilterChip>
  )
}

// Stateful example for multi-select filter panel
const ContentFilterExample: React.FC = () => {
  const [filters, setFilters] = React.useState({
    articles: true,
    videos: false,
    podcasts: false,
    images: true
  })

  const toggle = (key: keyof typeof filters) =>
    setFilters(prev => ({ ...prev, [key]: !prev[key] }))

  return (
    <Stack direction="column" gap="sm">
      <Typography variant="small">Content type</Typography>
      <Stack direction="row" gap="sm" wrap>
        <FilterChip selected={filters.articles} onClick={() => toggle('articles')}>
          Articles
        </FilterChip>
        <FilterChip selected={filters.videos} onClick={() => toggle('videos')}>
          Videos
        </FilterChip>
        <FilterChip selected={filters.podcasts} onClick={() => toggle('podcasts')}>
          Podcasts
        </FilterChip>
        <FilterChip selected={filters.images} onClick={() => toggle('images')}>
          Images
        </FilterChip>
      </Stack>
    </Stack>
  )
}

// Stateful example: a tag filter bar
const TagFilterExample: React.FC = () => {
  const [tags, setTags] = React.useState<string[]>(['electronic'])

  const toggleTag = (tag: string) =>
    setTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    )

  const allTags = ['electronic', 'ambient', 'jazz', 'classical', 'hip-hop']

  return (
    <Stack direction="column" gap="sm">
      <Typography variant="small">Genre</Typography>
      <Stack direction="row" gap="xs" wrap>
        {allTags.map(tag => (
          <FilterChip
            key={tag}
            selected={tags.includes(tag)}
            onClick={() => toggleTag(tag)}
          >
            {tag}
          </FilterChip>
        ))}
      </Stack>
    </Stack>
  )
}

export const filterChipDocs: ComponentDocumentation = {
  id: 'filter-chip',
  name: 'FilterChip',
  description:
    'A toggleable chip for multi-select filter controls. The entire chip body is clickable — clicking or pressing Space/Enter toggles between selected and unselected states. Shows a checkmark icon when selected. Announces as a checkbox to assistive technologies. Called BooleanChip before 3.0 (decision 0016).',
  category: 'Inputs',
  tier: 'Atom',
  whenToUse: "for a filter the user toggles on and off, usually several side by side in a ChipGroup.",
  whenNotToUse: "for a form choice that is submitted later (use Checkbox), a filter already applied that can be removed (use InputChip), or a single navigation choice (use TabBar).",
  related: ["ChipGroup", "InputChip", "Checkbox"],
  layout: {
    margin: 'none',
    width: 'hugs',
  },

  props: [
    {
      name: 'children',
      type: 'React.ReactNode',
      required: false,
      default: 'undefined',
      description:
        'Label displayed inside the chip. Typically a short string describing the filter option (e.g. "Articles", "Videos"). Also used to construct the accessible label when aria-label is not provided.'
    },
    {
      name: 'selected',
      type: 'boolean',
      required: true,
      description:
        'Controls the checked state of the chip. When true, a checkmark icon appears on the left and, when enabled, the chip takes the selected treatment: the light-blue interactive-subtle fill with blue text. A selected disabled chip keeps the checkmark but uses the disabled colours. This is a controlled prop — the parent is responsible for toggling it via the onClick handler.'
    },
    {
      name: 'onClick',
      type: '() => void',
      required: true,
      description:
        'Called when the chip is clicked or activated via keyboard (Space or Enter). Use this to toggle the selected state in the parent component. Not called when the chip is disabled.'
    },
    {
      name: 'disabled',
      type: 'boolean',
      required: false,
      default: 'false',
      description:
        'Prevents interaction. A disabled chip uses the disabled colour tokens (component.chip.variants.subtle.disabled), whether or not it is selected; a selected disabled chip keeps its checkmark, in the disabled colour. When disabled, the chip is removed from the tab order and onClick is not called. aria-disabled is set to communicate the state to assistive technologies.'
    },
    {
      name: 'aria-label',
      type: 'string',
      required: false,
      default: 'undefined',
      description:
        'Accessible label for screen readers when the visible text alone is insufficient. If the chip label is abbreviated (e.g. "Vid." instead of "Videos"), use this to provide the full label.'
    },
    {
      name: 'aria-describedby',
      type: 'string',
      required: false,
      default: 'undefined',
      description:
        'ID of an element that provides additional description for this chip. Useful when grouped chips share a common instruction element (e.g. "Select all content types that apply").'
    },
    {
      name: 'data-testid',
      type: 'string',
      required: false,
      default: 'undefined',
      description:
        'Test identifier for locating the chip in automated tests. Makes it easy to assert checked state and simulate toggle interactions in test suites.'
    }
  ],

  tokens: [
    // Base layout and shape
    'component.chip.default.borderRadius',
    'component.chip.default.textColor',
    // Subtle variant (used by FilterChip body)
    'component.chip.variants.subtle.backgroundColor',
    'component.chip.variants.subtle.textColor',
    // The edge that shows an unselected chip is a control: border.input (3:1), border.default when disabled
    'semantic.border.width.thin',
    'semantic.color.border.input',
    'semantic.color.border.default',
    'component.chip.variants.subtle.hover.backgroundColor',
    'component.chip.variants.subtle.active.backgroundColor',
    'component.chip.variants.subtle.disabled.backgroundColor',
    'component.chip.variants.subtle.disabled.textColor',
    // Selected treatment (decision 0016): the text darkens with the fill
    'semantic.color.fill.accent-muted',
    'semantic.color.text.accent',
    'semantic.color.fill.accent-muted-hover',
    'semantic.color.fill.accent-muted-pressed',
    // Typography
    'component.chip.sizes.medium.font',
    // Height: one 24px size as a minimum (decisions 0034 and 0035); horizontal padding: semantic spacing
    'semantic.size.label.medium',
    'semantic.space.inset.sm',
    // Icon spacing
    'semantic.space.100',
    // Focus ring
    'component.chip.focus.outline',
    'semantic.border.focusOffset',
    // Transition
    'semantic.motion.transition.feedback'
  ],

  examples: [
    {
      name: 'Basic Toggle',
      description:
        'A single FilterChip wired to local state. Click the chip to toggle it between selected and unselected. The checkmark icon and background colour change together with the selected state.',
      code: `const [active, setActive] = React.useState(false)

return (
  <FilterChip selected={active} onClick={() => setActive(prev => !prev)}>
    {active ? 'Notifications On' : 'Notifications Off'}
  </FilterChip>
)`,
      renderComponent: () => <SingleToggleExample />
    },
    {
      name: 'Multi-select Filter Panel',
      description:
        'The primary use case for FilterChip: a group of toggleable options where users select one or more values. Each chip controls a boolean flag in shared state. Selected chips show a checkmark.',
      code: `const [filters, setFilters] = React.useState({
  articles: true,
  videos: false,
  podcasts: false,
  images: true
})

const toggle = (key) =>
  setFilters(prev => ({ ...prev, [key]: !prev[key] }))

return (
  <Stack direction="column" gap="sm">
    <Typography variant="small">Content type</Typography>
    <Stack direction="row" gap="sm" wrap>
      <FilterChip selected={filters.articles} onClick={() => toggle('articles')}>
        Articles
      </FilterChip>
      <FilterChip selected={filters.videos} onClick={() => toggle('videos')}>
        Videos
      </FilterChip>
      <FilterChip selected={filters.podcasts} onClick={() => toggle('podcasts')}>
        Podcasts
      </FilterChip>
      <FilterChip selected={filters.images} onClick={() => toggle('images')}>
        Images
      </FilterChip>
    </Stack>
  </Stack>
)`,
      renderComponent: () => <ContentFilterExample />
    },
    {
      name: 'Tag Filter Bar',
      description:
        'FilterChips in a tag filter bar. The selected state is communicated through the checkmark icon as well as the background change.',
      code: `const [tags, setTags] = React.useState(['electronic'])

const toggleTag = (tag) =>
  setTags(prev =>
    prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
  )

const allTags = ['electronic', 'ambient', 'jazz', 'classical', 'hip-hop']

return (
  <Stack direction="column" gap="sm">
    <Typography variant="small">Genre</Typography>
    <Stack direction="row" gap="xs" wrap>
      {allTags.map(tag => (
        <FilterChip
          key={tag}
          selected={tags.includes(tag)}
          onClick={() => toggleTag(tag)}
        >
          {tag}
        </FilterChip>
      ))}
    </Stack>
  </Stack>
)`,
      renderComponent: () => <TagFilterExample />
    },
    {
      name: 'Disabled State',
      description:
        'A disabled FilterChip communicates an unavailable filter option while preserving visual context. It cannot be focused, clicked, or activated via keyboard. The aria-disabled attribute ensures screen readers announce the disabled state.',
      code: `<Stack direction="row" gap="sm">
  <FilterChip selected={true} onClick={() => {}} disabled>
    Premium Only
  </FilterChip>
  <FilterChip selected={false} onClick={() => {}} disabled>
    Archived
  </FilterChip>
</Stack>`,
      renderComponent: () => (
        <Stack direction="row" gap="sm">
          <FilterChip selected={true} onClick={() => {}} disabled>
            Premium Only
          </FilterChip>
          <FilterChip selected={false} onClick={() => {}} disabled>
            Archived
          </FilterChip>
        </Stack>
      )
    }
  ],

  accessibility: {
    notes: [
      'FilterChip uses role="checkbox" so screen readers announce it as a checkbox control, not a generic button. Users understand they are toggling a binary on/off state.',
      'aria-checked is set to "true" when selected and "false" when not selected, providing a redundant accessibility signal alongside the visual checkmark icon.',
      'The checkmark icon rendered when selected is wrapped in aria-hidden="true" — it is purely decorative and does not produce duplicate announcements.',
      'When disabled, aria-disabled="true" is set and the chip is removed from the tab order (tabIndex is unset). The disabled prop alone would prevent interaction but aria-disabled also communicates state to assistive technologies.',
      'Focus is indicated with a 2px outline (component.chip.focus.outline, offset by semantic.border.focusOffset), matching the Button and InputChip focus ring for consistent keyboard navigation across the design system.',
      'Space and Enter both activate the chip, following the standard checkbox/button keyboard contract for web controls.',
      'FilterChips should be grouped semantically. Wrap a set of related FilterChips in a fieldset with a legend, or reference a heading via aria-describedby to communicate the filter group\'s purpose to screen readers.'
    ],
    keyboardNavigation:
      'Tab: Move focus to the chip | Space or Enter: Toggle selected state | Shift+Tab: Move focus backward. Disabled chips are excluded from the tab order.',
    screenReader:
      'Announced as "checkbox, [label], checked/not checked". Custom aria-label overrides the visible children text when provided. Disabled chips are announced as "checkbox, [label], dimmed" or similar depending on the screen reader.',
    focusManagement:
      'Focus outline uses component.chip.focus.outline (2px solid) and semantic.border.focusOffset tokens. Focus is visible on keyboard navigation only (focus-visible). Disabled chips cannot receive focus.',
    colorContrast:
      'Unselected text meets WCAG AA (4.5:1). On an enabled selected chip the text is blue and darkens with the fill so every state stays above 4.5:1: 4.70:1 at rest, 5.60:1 on hover and 6.65:1 when pressed (decision 0016). The checkmark takes the text colour. A selected disabled chip uses the disabled colours instead, with its checkmark kept; disabled text is exempt from the contrast minimum (WCAG 1.4.3).'
  },

  anatomy: {
    description:
      'A single inline element that acts as a checkbox control. The left icon slot shows a checkmark only when selected. The label is the primary content. There is no close button on FilterChip — only InputChip supports dismissal.',
    diagram: `
┌──────────────────────────────┐
│  FilterChip                 │
│  ┌──────┐  ┌───────────────┐ │
│  │  ✓   │  │     Label     │ │
│  │(sel) │  │   (children)  │ │
│  └──────┘  └───────────────┘ │
└──────────────────────────────┘

States:
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│  Unselected  │  │   Selected   │  │   Disabled   │
│  subtle bg   │  │ interactive  │  │ disabled bg  │
│  no icon     │  │ subtle bg +✓ │  │  no pointer  │
└──────────────┘  └──────────────┘  └──────────────┘
    `,
    parts: [
      {
        name: 'Container',
        description:
          'Span element with role="checkbox". Uses the subtle chip variant background by default, switching to semantic.color.fill.accent-muted with semantic.color.text.accent when selected and enabled. Hover and active states use background-color transitions matching other chip and button components. When disabled, selected or not, it uses component.chip.variants.subtle.disabled with no hover or active change.',
        tokens: [
          'component.chip.variants.subtle.backgroundColor',
          'component.chip.variants.subtle.hover.backgroundColor',
          'component.chip.variants.subtle.active.backgroundColor',
          'semantic.color.fill.accent-muted',
          'component.chip.default.borderRadius',
          'semantic.motion.transition.feedback'
        ]
      },
      {
        name: 'Checkmark Icon (selected only)',
        description:
          'Icon rendered with aria-hidden="true" when selected prop is true. Positioned to the left of the label via an inline-flex icon container with right margin.',
        tokens: [
          'semantic.space.100'
        ]
      },
      {
        name: 'Label',
        description:
          'The children prop rendered as chip text. Every chip is one size, 24px (decision 0035).',
        tokens: [
          'component.chip.sizes.medium.font',
          'component.chip.default.textColor'
        ]
      }
    ]
  },

  notes: [
    'One of four chip types, each grouped on the docs site by its job (decisions 0016, 0046 and 0057): Chip, a static label, is in Labels; FilterChip and InputChip are in Inputs; SuggestionChip is in Actions.',
    'FilterChip vs InputChip: FilterChip is fully clickable to toggle on/off. InputChip (called FilterChip before 3.0) is a read-only display of an applied filter — its body is not clickable. Only InputChip supports dismissal via a close button.',
    'Always pair FilterChips with a visible group label (Typography or fieldset/legend) so users understand what the chips are filtering.',
    'Both selected and onClick are required props. FilterChip is a controlled component — maintain toggle state in the parent using useState or equivalent.',
    'The chip body is the entire interactive surface. Do not nest interactive elements inside children — if you need a close/dismiss action, use InputChip instead.',
    'For very long labels, the chip will expand horizontally. Prefer short labels (1–3 words) and group many options in a wrapping row layout.'
  ]
}
