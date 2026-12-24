import React, { useState } from 'react'
import type { ComponentDocumentation } from '@/lib/docgen/types'
import { Modal, type ModalAction } from './Modal'
import { Typography } from '../../atoms/Typography'
import { Stack } from '../../atoms/Stack'
import { Button } from '../../atoms/Button'

// ---------------------------------------------------------------------------
// Example wrapper components (defined outside so hooks work)
// ---------------------------------------------------------------------------

const BasicConfirmationExample = () => {
  const [isOpen, setIsOpen] = useState(false)
  const actions: ModalAction[] = [
    { label: 'Cancel', onClick: () => setIsOpen(false), variant: 'secondary' },
    { label: 'Delete', onClick: () => { alert('Deleted'); setIsOpen(false) }, variant: 'danger' },
  ]
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Open Confirmation</Button>
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Confirm deletion" actions={actions}>
        <Typography>Are you sure you want to delete this item? This action cannot be undone.</Typography>
      </Modal>
    </>
  )
}

const InformationalExample = () => {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>View Account Details</Button>
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Account details" size="large">
        <Stack direction="column" gap="md">
          <Typography variant="h4">Savings Account</Typography>
          <Typography>Account number: •••• 4829</Typography>
          <Typography>Balance: $12,450.00</Typography>
        </Stack>
      </Modal>
    </>
  )
}

const SmallSizeExample = () => {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Open Small Modal</Button>
      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Quick prompt"
        size="small"
        actions={[{ label: 'OK', onClick: () => setIsOpen(false), variant: 'primary' }]}
      >
        <Typography>Session will expire in 5 minutes.</Typography>
      </Modal>
    </>
  )
}

const DisabledActionExample = () => {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Open Create Form</Button>
      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Create account"
        actions={[
          { label: 'Cancel', onClick: () => setIsOpen(false), variant: 'secondary' },
          { label: 'Create', onClick: () => {}, variant: 'primary', disabled: true },
        ]}
      >
        <Typography>Fill in the form fields above to enable the Create button.</Typography>
      </Modal>
    </>
  )
}

export const modalDocs: ComponentDocumentation = {
  id: 'modal',
  name: 'Modal',
  description:
    'A centred dialog overlay for focused tasks such as confirmations, forms, and detail views. Features a title, close button, scrollable body, and optional structured footer actions. Auto-fullscreen on mobile viewports (< 768 px).',
  category: 'Overlays',
  tier: 'Molecule',
  whenToUse: "for a task or confirmation that needs the user's attention before they go on, in a centred dialog.",
  whenNotToUse: "for content that can sit beside the page (use Sheet or Popover) or for a message that doesn't need a decision (use Alert).",
  related: ["Sheet", "ActionSheet", "Popover"],
  layout: {
    margin: 'none',
    width: 'It isn\'t in the layout: it opens over the page, centred, at a width set by size.',
    breakpoints: 'Below md it fills the screen.',
  },

  // ---------------------------------------------------------------------------
  // Props
  // ---------------------------------------------------------------------------
  props: [
    {
      name: 'isOpen',
      type: 'boolean',
      required: true,
      default: undefined,
      description: 'Controls whether the modal is open. Keep the Modal mounted and set this to false to close it: focus returns to the element that opened it only then, so don\'t mount it conditionally ({open && <Modal …>}). When false it renders nothing once its exit animation ends, and body scroll is restored.',
    },
    {
      name: 'onClose',
      type: '() => void',
      required: true,
      default: undefined,
      description: 'Callback invoked when the modal should close — triggered by the close button, overlay click, or Escape key.',
    },
    {
      name: 'title',
      type: 'string',
      required: true,
      default: undefined,
      description: 'Title displayed in the modal header, as an h3. Also used as the default aria-label for the dialog.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      required: true,
      default: undefined,
      description: 'Body content rendered inside the scrollable content area.',
    },
    {
      name: 'size',
      type: "'small' | 'medium' | 'large'",
      required: false,
      default: "'medium'",
      description:
        "Width preset: small (400 px), medium (560 px), large (720 px). All sizes auto-switch to fullscreen below the md breakpoint (768 px).",
    },
    {
      name: 'actions',
      type: 'ModalAction[]',
      required: false,
      default: undefined,
      description:
        "Array of action objects rendered as Button components in the footer. Each object accepts label, onClick, variant, icon, and disabled. variant takes Button's variants: 'primary' | 'secondary' | 'naked' | 'accent' | 'danger'. The header always has its own close button, so don't add an action that only closes the modal, such as Close; a Cancel beside a confirming action is fine.",
    },
    {
      name: 'closeOnOverlayClick',
      type: 'boolean',
      required: false,
      default: 'true',
      description: 'When true, clicking the backdrop overlay calls onClose.',
    },
    {
      name: 'closeOnEscape',
      type: 'boolean',
      required: false,
      default: 'true',
      description: 'When true, pressing the Escape key calls onClose.',
    },
    {
      name: 'data-testid',
      type: 'string',
      required: false,
      default: undefined,
      description:
        'Test identifier propagated to sub-elements: overlay (-overlay), close button (-close), body (-body), footer (-footer), and actions (-action-N).',
    },
    {
      name: 'aria-label',
      type: 'string',
      required: false,
      default: undefined,
      description: 'Custom accessible label for the dialog. Falls back to the title prop.',
    },
    {
      name: 'aria-describedby',
      type: 'string',
      required: false,
      default: undefined,
      description: 'ID of an element that describes the modal content for assistive technologies.',
    },
  ],

  // ---------------------------------------------------------------------------
  // Tokens
  // ---------------------------------------------------------------------------
  tokens: [
    'semantic.size.overlay.lg',
    'semantic.size.overlay.md',
    'semantic.size.overlay.sm',
    'semantic.layer.modal',
    // Elevation
    'semantic.elevation.overlay',
    // Background
    'semantic.surface.scrim',
    'semantic.surface.overlay',
    'semantic.color.fill.muted',
    // Border
    'component.overlay.borderRadius',
    'semantic.color.border.default',
    'semantic.color.fill.inverse',
    // Spacing
    'semantic.space.200',
    'semantic.space.300',
    'semantic.space.400',
    // Breakpoint
    'semantic.breakpoint.md',
    // Motion
    'semantic.motion.duration.moderate',
    'semantic.motion.easing.decelerate',
    'semantic.motion.duration.fast',
  ],

  // ---------------------------------------------------------------------------
  // Examples
  // ---------------------------------------------------------------------------
  examples: [
    {
      name: 'Basic confirmation',
      description: 'A simple confirmation dialog with primary and secondary actions.',
      code: `const [isOpen, setIsOpen] = useState(false)

<Button onClick={() => setIsOpen(true)}>Open Confirmation</Button>

<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Confirm deletion"
  actions={[
    { label: 'Cancel', onClick: () => setIsOpen(false), variant: 'secondary' },
    { label: 'Delete', onClick: handleDelete, variant: 'danger' },
  ]}
>
  <Typography>Are you sure you want to delete this item? This action cannot be undone.</Typography>
</Modal>`,
      renderComponent: () => <BasicConfirmationExample />,
    },
    {
      name: 'Informational — no actions',
      description: 'A modal without footer actions, useful for read-only detail views.',
      code: `const [isOpen, setIsOpen] = useState(false)

<Button onClick={() => setIsOpen(true)}>View Account Details</Button>

<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Account details"
  size="large"
>
  <Stack direction="column" gap="md">
    <Typography variant="h4">Savings Account</Typography>
    <Typography>Account number: •••• 4829</Typography>
    <Typography>Balance: $12,450.00</Typography>
  </Stack>
</Modal>`,
      renderComponent: () => <InformationalExample />,
    },
    {
      name: 'Small size',
      description: 'A compact small-width modal for quick prompts.',
      code: `const [isOpen, setIsOpen] = useState(false)

<Button onClick={() => setIsOpen(true)}>Open Small Modal</Button>

<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Quick prompt"
  size="small"
  actions={[
    { label: 'OK', onClick: () => setIsOpen(false), variant: 'primary' },
  ]}
>
  <Typography>Session will expire in 5 minutes.</Typography>
</Modal>`,
      renderComponent: () => <SmallSizeExample />,
    },
    {
      name: 'Disabled action',
      description: 'Actions can be disabled, e.g. while a form is invalid.',
      code: `const [isOpen, setIsOpen] = useState(false)

<Button onClick={() => setIsOpen(true)}>Open Create Form</Button>

<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Create account"
  actions={[
    { label: 'Cancel', onClick: () => setIsOpen(false), variant: 'secondary' },
    { label: 'Create', onClick: handleCreate, variant: 'primary', disabled: true },
  ]}
>
  <Typography>Fill in the form fields above to enable the Create button.</Typography>
</Modal>`,
      renderComponent: () => <DisabledActionExample />,
    },
  ],

  // ---------------------------------------------------------------------------
  // Accessibility
  // ---------------------------------------------------------------------------
  accessibility: {
    notes: [
      'Renders with role="dialog" and aria-modal="true".',
      'aria-labelledby points to the title element; aria-label defaults to the title text.',
      'The header always has a close button, an IconButton with aria-label="Close modal", so the actions don\'t need one.',
      'Focus is moved to the dialog on open and restored to the previously focused element on close.',
      'Focus is trapped inside the dialog — Tab and Shift+Tab cycle through focusable elements.',
      'Body scroll is locked while the modal is open.',
      'Escape key closes the modal by default (configurable via closeOnEscape).',
    ],
    keyboardNavigation:
      'Tab / Shift+Tab cycles through focusable elements within the dialog. Escape closes the modal.',
    screenReader:
      'Announced as a dialog with the title as its label. Actions are rendered as standard Button components with visible labels.',
    colorContrast:
      'Inherits contrast from Typography and Button atoms. Overlay uses a dark backdrop, dark in both themes (semantic.surface.scrim).',
    focusManagement:
      'On open, focus moves to the dialog container. On close, focus returns to the element that opened the modal, as long as the Modal stays mounted and isOpen turns false. Unmounting it skips the return. If that element has gone by then (a Clear button whose list was cleared), focus goes to its nearest ancestor still on the page, then to <main>.',
  },

  // ---------------------------------------------------------------------------
  // Anatomy
  // ---------------------------------------------------------------------------
  anatomy: {
    description:
      'The Modal is composed of a fixed backdrop overlay and a centred dialog panel split into header, body, and footer sections separated by Dividers.',
    diagram: `
┌─────────────────────────────────────┐
│          Overlay (backdrop)         │
│  ┌───────────────────────────────┐  │
│  │  Header: Title + IconButton   │  │
│  ├───────────────────────────────┤  │
│  │                               │  │
│  │  Body (children, scrollable)  │  │
│  │                               │  │
│  ├───────────────────────────────┤  │
│  │  Footer: [Button] [Button]    │  │
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
    `,
    parts: [
      {
        name: 'Overlay',
        description: 'Fixed fullscreen backdrop that dims the page. Clicking it can close the modal.',
        tokens: ['semantic.surface.scrim', 'semantic.layer.modal'],
      },
      {
        name: 'Dialog',
        description: 'Centred panel containing header, body, and footer. Sized by the size prop.',
        tokens: ['semantic.surface.overlay', 'semantic.elevation.overlay', 'component.overlay.borderRadius'],
      },
      {
        name: 'Header',
        description: 'Flex row with the title (Typography h3) and a close IconButton.',
        tokens: ['semantic.space.300', 'semantic.space.400'],
      },
      {
        name: 'Body',
        description: 'Scrollable content area that renders children.',
        tokens: ['semantic.space.300', 'semantic.space.400'],
      },
      {
        name: 'Footer',
        description: 'Right-aligned row of Button components generated from the actions array.',
        tokens: ['semantic.space.200', 'semantic.space.300', 'semantic.space.400'],
      },
      {
        name: 'Divider',
        description: 'Horizontal line separating header from body and body from footer.',
        tokens: ['semantic.color.border.default'],
      },
    ],
  },
}
