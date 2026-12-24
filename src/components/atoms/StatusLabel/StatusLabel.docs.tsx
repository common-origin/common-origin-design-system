import { ComponentDocumentation } from '../../../lib/docgen/types'
import { StatusLabel } from './StatusLabel'
import { labelGuide, labelGuideNotes } from '../../../lib/docgen/labelGuide'

export const statusLabelDocs: ComponentDocumentation = {
  id: 'status-label',
  name: 'StatusLabel',
  description: 'Conveys the status of something, such as a transaction or task (decision 0018). Uses only the status colour tokens and always shows its text, with the status icon (or, at the small size, the status shape), so status is never conveyed by colour alone (decision 0045). Not interactive. Announces status changes through an ARIA live region. Replaces StatusBadge, removed in 3.0.',
  category: 'Labels',
  tier: 'Atom',
  whenToUse: "to show the status of something, such as a payment or task, with a status colour, icon and text.",
  whenNotToUse: "for a category (use CategoryLabel), for a count of new items (use Badge) or for a message (use InlineAlert).",
  related: ["CategoryLabel", "Badge", "InlineAlert"],
  layout: {
    margin: 'none',
    width: 'hugs',
  },
  
  props: [
    {
      name: 'status',
      type: "'pending' | 'completed' | 'failed' | 'cancelled' | 'processing' | 'scheduled'",
      required: true,
      default: 'undefined',
      description: 'The status, which sets the colour, the icon and the default label (decision 0045). Completed is success, failed is danger and processing is accent (in progress). Pending, scheduled and cancelled are neutral, told apart by their icon and label.'
    },
    {
      name: 'label',
      type: 'string',
      required: false,
      default: 'Derived from status type',
      description: 'Custom label text overriding the default status label. Use for localization or context-specific messaging while maintaining semantic status colors.'
    },
    {
      name: 'size',
      type: "'small' | 'medium'",
      required: false,
      default: "'medium'",
      description: 'Height: small (20px) for compact layouts, medium (24px) for standard use. Medium shows the status icon. A 12px outline icon is too small to read, so small shows the status shape instead (a circle for completed, a hexagon for failed, a half-filled circle for processing), and the neutral statuses show text only (decision 0045).'
    },
    {
      name: 'liveRegion',
      type: 'boolean',
      required: false,
      default: 'true',
      description: 'Enables ARIA live region for screen reader announcements when status changes. Set to false for static status displays that don\'t update dynamically: this sets aria-live="off", because role="status" is otherwise announced politely.'
    },
    {
      name: 'aria-label',
      type: 'string',
      required: false,
      default: '"Status: {label}"',
      description: 'Accessible label. It names the status and, because a live region announces its content rather than its name, it also replaces the announced content: the visible text and icon are hidden from assistive technology (#78). Defaults to "Status: {label}", with the visible text announced.'
    },
    {
      name: 'data-testid',
      type: 'string',
      required: false,
      default: 'undefined',
      description: 'Testing identifier for automated test location and interaction verification.'
    }
  ],

  tokens: [
    // Status colors
    'component.status.pending.text',
    'component.status.pending.background',
    'component.status.completed.text',
    'component.status.completed.background',
    'component.status.failed.text',
    'component.status.failed.background',
    'component.status.cancelled.text',
    'component.status.cancelled.background',
    'component.status.processing.text',
    'component.status.processing.background',
    'component.status.scheduled.text',
    'component.status.scheduled.background',
    // Height (decision 0018 size scale)
    'semantic.size.label.small',
    'semantic.size.label.medium',
    // Spacing
    'semantic.space.100',
    'semantic.space.200',
    // Typography
    'component.badge.label.typography.small',
    'component.badge.label.typography.medium',
    // Border
    'semantic.radius.full',
    // Icon sizes
    'semantic.size.icon.xs',
    'semantic.size.icon.sm',
    // Motion
    'semantic.motion.transition.feedback',
    'semantic.motion.duration.moderate',
    'semantic.motion.easing.decelerate',
  ],

  examples: [
    {
      name: 'All Status Types',
      description: 'The six statuses, each with one meaning, role and icon (decision 0045). Colour only repeats what the icon and label already say.',
      code: `<div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
    <StatusLabel status="pending" />
    <StatusLabel status="processing" />
    <StatusLabel status="scheduled" />
  </div>
  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
    <StatusLabel status="completed" />
    <StatusLabel status="failed" />
    <StatusLabel status="cancelled" />
  </div>
</div>`,
      renderComponent: () => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <StatusLabel status="pending" />
            <StatusLabel status="processing" />
            <StatusLabel status="scheduled" />
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <StatusLabel status="completed" />
            <StatusLabel status="failed" />
            <StatusLabel status="cancelled" />
          </div>
        </div>
      )
    },
    {
      name: 'Custom Labels',
      description: 'Override default status labels for localization or context-specific messaging while maintaining semantic status colors.',
      code: `<div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
  <StatusLabel status="pending" label="Awaiting Approval" />
  <StatusLabel status="processing" label="In Progress" />
  <StatusLabel status="completed" label="Success" />
  <StatusLabel status="failed" label="Error" />
</div>`,
      renderComponent: () => (
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <StatusLabel status="pending" label="Awaiting Approval" />
          <StatusLabel status="processing" label="In Progress" />
          <StatusLabel status="completed" label="Success" />
          <StatusLabel status="failed" label="Error" />
        </div>
      )
    },
    {
      name: 'Size Variants',
      description: 'Medium shows the status icon. Small shows the shape indicator for the coloured statuses and text only for the neutral ones.',
      code: `<div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
  <div>
    <p style={{ marginBottom: '8px', fontSize: '14px', }}>Small (20px height)</p>
    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
      <StatusLabel status="pending" size="small" />
      <StatusLabel status="completed" size="small" />
      <StatusLabel status="failed" size="small" />
    </div>
  </div>
  <div>
    <p style={{ marginBottom: '8px', fontSize: '14px', }}>Medium (24px height)</p>
    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
      <StatusLabel status="pending" size="medium" />
      <StatusLabel status="completed" size="medium" />
      <StatusLabel status="failed" size="medium" />
    </div>
  </div>
</div>`,
      renderComponent: () => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <p style={{ marginBottom: '8px', fontSize: '14px', }}>Small (20px height)</p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <StatusLabel status="pending" size="small" />
              <StatusLabel status="completed" size="small" />
              <StatusLabel status="failed" size="small" />
            </div>
          </div>
          <div>
            <p style={{ marginBottom: '8px', fontSize: '14px', }}>Medium (24px height)</p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <StatusLabel status="pending" size="medium" />
              <StatusLabel status="completed" size="medium" />
              <StatusLabel status="failed" size="medium" />
            </div>
          </div>
        </div>
      )
    },
    {
      name: 'Live Region Updates',
      description: 'ARIA live region enabled by default announces status changes to screen readers. Useful for dynamic status updates in transaction monitoring.',
      code: `// Live region announcements (enabled by default)
<StatusLabel status="processing" liveRegion={true} />

// Static status display (no announcements)
<StatusLabel status="completed" liveRegion={false} />`,
      renderComponent: () => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <p style={{ marginBottom: '8px', fontSize: '14px', }}>With live announcements (default)</p>
            <StatusLabel status="processing" liveRegion={true} />
          </div>
          <div>
            <p style={{ marginBottom: '8px', fontSize: '14px', }}>Static display (no announcements)</p>
            <StatusLabel status="completed" liveRegion={false} />
          </div>
        </div>
      )
    }
  ],

  accessibility: {
    notes: [
      'Uses role="status" for semantic ARIA landmark',
      'ARIA live region (aria-live="polite", aria-atomic="true") enabled by default for screen reader announcements',
      'The icon is decorative, but Icon does not yet honour aria-hidden, so screen readers may announce it as an image (for example "refresh") unless an aria-label is provided, which hides it. Making icons decorative by default is #85.',
      'Hidden "{status} status" text adds context beyond the visible label, unless an aria-label replaces the content (#78)',
      'Every status meets WCAG 2.2 AA (4.5:1) for its text and icon on its background, enforced by tests. Pending uses yellow.1000 (#825800), 5.69:1 (#115).',
      'Accessible name: the aria-label if provided, otherwise "Status: {label}". A provided aria-label also replaces the announced content (#78)',
      'No accessibility violations detected by jest-axe across all variants',
      'Non-interactive element (no keyboard navigation needed)'
    ],
    keyboardNavigation: 'Not applicable - status labels are non-interactive display elements.',
    screenReader: 'By default the status is named "Status: {label}", and screen readers read its content: the visible text, then hidden context text "{status} status" (and the icon, until #85). When aria-label is provided, it becomes both the name and the only content read; the visible text, icon and context text are hidden from assistive technology (#78). With liveRegion (the default) changes are announced politely; liveRegion={false} sets aria-live="off".'
  },

  anatomy: {
    description: 'A compact pill with status-specific styling: an icon, the label text and hidden "{status} status" context, wrapped in a visible-content span. When an aria-label is given, that span is hidden from assistive technology and a visually hidden label is announced instead (#78).',
    diagram: `
┌───────────────────────────────────┐
│  StatusLabel (role="status")      │
│  ┌ Visible content ────────────┐  │
│  │ ┌──────┐  ┌──────────┐      │  │
│  │ │ Icon │  │  Label   │      │  │
│  │ │      │  │  (text)  │      │  │
│  │ └──────┘  └──────────┘      │  │
│  │ Hidden "{status} status"    │  │
│  └─────────────────────────────┘  │
│  Hidden label (aria-label only)   │
└───────────────────────────────────┘
    `,
    parts: [
      {
        name: 'Container',
        description: 'Root element with rounded corners and status-specific background color. Includes role="status" and optional ARIA live region attributes.',
        tokens: [
          'component.status.pending.text',
          'component.status.completed.text',
          'component.status.failed.text',
          'component.status.cancelled.text',
          'component.status.processing.text',
          'component.status.scheduled.text',
          'component.status.pending.background',
          'component.status.completed.background',
          'component.status.failed.background',
          'component.status.cancelled.background',
          'component.status.processing.background',
          'component.status.scheduled.background',
          'semantic.radius.full',
          'semantic.size.label.small',
          'semantic.size.label.medium'
        ]
      },
      {
        name: 'Icon',
        description: 'Leading icon, always shown, selected by status type. xs on small labels and sm on medium. Decorative (see the accessibility notes and #85).',
        tokens: [
          'semantic.size.icon.xs',
          'semantic.size.icon.sm'
        ]
      },
      {
        name: 'Label',
        description: 'Status text using status-specific color. Default labels provided but can be overridden. Typography scales with the label size.',
        tokens: [
          'component.badge.label.typography.small',
          'component.badge.label.typography.medium',
        ]
      },
      {
        name: 'Screen Reader Text',
        description: 'Visually hidden text providing additional context for assistive technologies: "{status} status". When an aria-label is provided, the visually hidden aria-label replaces it and the visible content (#78).',
        tokens: []
      },
      {
        name: 'Visible content',
        description: 'Wraps the icon, label and "{status} status" text with display: contents, so it adds no box and keeps the container layout. It gets aria-hidden="true" only when a non-blank aria-label is given (#78).',
        tokens: []
      },
      {
        name: 'Hidden label (aria-label only)',
        description: 'Rendered only when a non-blank aria-label is given: the aria-label as visually hidden text. Because a live region announces its content, this is what screen readers read; the aria-label also names the status (#78).',
        tokens: []
      }
    ]
  },

  guides: [labelGuide],
  notes: [
    'Renamed from StatusBadge in 2.16 (decision 0018); StatusBadge was removed in 3.0. Migrate by renaming: status, size, label and liveRegion are unchanged, and showIcon is gone because the icon is always shown.',
    ...labelGuideNotes
  ]
}
