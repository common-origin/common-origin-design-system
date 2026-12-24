import type { ComponentDocumentation } from '@/lib/docgen/types'
import { ActionSheet } from './ActionSheet'
import { Button } from '../../atoms/Button/Button'
import { Typography } from '../../atoms/Typography/Typography'
import { useState } from 'react'
import type { Action } from './ActionSheet'

// Example Components (must be defined outside to use hooks)
const BasicExample = () => {
  const [isOpen, setIsOpen] = useState(false)
  
  const actions: Action[] = [
    {
      id: 'edit',
      label: 'Edit',
      icon: 'edit',
      onSelect: () => {
        alert('Edit clicked')
        setIsOpen(false)
      }
    },
    {
      id: 'share',
      label: 'Share',
      icon: 'export',
      onSelect: () => {
        alert('Share clicked')
        setIsOpen(false)
      }
    }
  ]
  
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>
        Open Actions
      </Button>
      
      <ActionSheet
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        actions={actions}
      />
    </>
  )
}

const WithHeaderExample = () => {
  const [isOpen, setIsOpen] = useState(false)
  
  const actions: Action[] = [
    {
      id: 'download',
      label: 'Download',
      icon: 'export',
      onSelect: () => setIsOpen(false)
    },
    {
      id: 'print',
      label: 'Print',
      onSelect: () => setIsOpen(false)
    }
  ]
  
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>
        Open with Header
      </Button>
      
      <ActionSheet
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Choose an action"
        description="Select one of the following options to continue"
        actions={actions}
      />
    </>
  )
}

const DestructiveExample = () => {
  const [isOpen, setIsOpen] = useState(false)
  
  const actions: Action[] = [
    {
      id: 'edit',
      label: 'Edit Item',
      icon: 'edit',
      onSelect: () => setIsOpen(false)
    },
    {
      id: 'duplicate',
      label: 'Duplicate',
      onSelect: () => setIsOpen(false)
    },
    {
      id: 'delete',
      label: 'Delete',
      icon: 'trash',
      destructive: true,
      onSelect: () => {
        alert('Delete clicked')
        setIsOpen(false)
      }
    }
  ]
  
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>
        Open with Destructive Action
      </Button>
      
      <ActionSheet
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Manage Item"
        actions={actions}
      />
    </>
  )
}

const DisabledExample = () => {
  const [isOpen, setIsOpen] = useState(false)
  
  const actions: Action[] = [
    {
      id: 'view',
      label: 'View Details',
      icon: 'search',
      onSelect: () => setIsOpen(false)
    },
    {
      id: 'edit',
      label: 'Edit (No Permission)',
      icon: 'edit',
      disabled: true,
      onSelect: () => setIsOpen(false)
    },
    {
      id: 'download',
      label: 'Download',
      icon: 'export',
      onSelect: () => setIsOpen(false)
    }
  ]
  
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>
        Open with Disabled Action
      </Button>
      
      <ActionSheet
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Item Actions"
        actions={actions}
      />
    </>
  )
}

const ManyActionsExample = () => {
  const [isOpen, setIsOpen] = useState(false)
  
  const actions: Action[] = [
    { id: 'view', label: 'View', icon: 'search', onSelect: () => setIsOpen(false) },
    { id: 'edit', label: 'Edit', icon: 'edit', onSelect: () => setIsOpen(false) },
    { id: 'duplicate', label: 'Duplicate', onSelect: () => setIsOpen(false) },
    { id: 'move', label: 'Move', onSelect: () => setIsOpen(false) },
    { id: 'rename', label: 'Rename', onSelect: () => setIsOpen(false) },
    { id: 'share', label: 'Share', icon: 'export', onSelect: () => setIsOpen(false) },
    { id: 'download', label: 'Download', icon: 'export', onSelect: () => setIsOpen(false) },
    { id: 'archive', label: 'Archive', onSelect: () => setIsOpen(false) },
    { id: 'delete', label: 'Delete', icon: 'trash', destructive: true, onSelect: () => setIsOpen(false) }
  ]
  
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>
        Open with Many Actions
      </Button>
      
      <ActionSheet
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="File Actions"
        description="Choose what you'd like to do with this file"
        actions={actions}
      />
    </>
  )
}

const CustomCloseExample = () => {
  const [isOpen, setIsOpen] = useState(false)
  
  const actions: Action[] = [
    {
      id: 'save',
      label: 'Save',
      icon: 'check',
      onSelect: () => {
        alert('Saved!')
        setIsOpen(false)
      }
    },
    {
      id: 'cancel',
      label: 'Cancel',
      onSelect: () => setIsOpen(false)
    }
  ]
  
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>
        Custom Close Behavior
      </Button>
      
      <div style={{ marginTop: '8px' }}>
        <Typography variant="caption" color="subdued">
          Clicking overlay won't close (must use button or action)
        </Typography>
      </div>
      
      <ActionSheet
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Confirm Action"
        description="Click outside won't close this sheet"
        closeOnOverlayClick={false}
        closeOnEscape={true}
        showCloseButton={true}
        actions={actions}
      />
    </>
  )
}

export const actionSheetDocs: ComponentDocumentation = {
  id: 'action-sheet',
  name: 'ActionSheet',
  description: 'A bottom sheet modal component for displaying a list of actions. Includes focus trap, keyboard navigation, and proper accessibility support.',
  category: 'Actions',
  tier: 'Molecule',
  whenToUse: "for a list of actions in a sheet from the bottom of the screen, mostly on touch screens.",
  whenNotToUse: "on large screens where actions open beside their button (use Menu), or for content and forms (use Sheet or Modal).",
  related: ["Menu", "Sheet", "Modal"],
  layout: {
    margin: 'none',
    width: 'It isn\'t in the layout: it rises over the page from the bottom edge.',
  },
  
  props: [
    {
      name: 'isOpen',
      type: 'boolean',
      required: true,
      description: 'Controls whether the action sheet is visible'
    },
    {
      name: 'onClose',
      type: '() => void',
      required: true,
      description: 'Callback when the action sheet should close'
    },
    {
      name: 'actions',
      type: 'Action[]',
      required: true,
      description: 'Array of action objects. Each has id, label, optional icon, destructive flag, disabled flag, and onSelect callback.'
    },
    {
      name: 'title',
      type: 'string',
      required: false,
      description: 'Optional title displayed at the top of the action sheet'
    },
    {
      name: 'description',
      type: 'string',
      required: false,
      description: 'Optional description text shown below the title'
    },
    {
      name: 'closeOnOverlayClick',
      type: 'boolean',
      required: false,
      default: 'true',
      description: 'Whether clicking the overlay backdrop closes the sheet'
    },
    {
      name: 'closeOnEscape',
      type: 'boolean',
      required: false,
      default: 'true',
      description: 'Whether pressing Escape key closes the sheet'
    },
    {
      name: 'showCloseButton',
      type: 'boolean',
      required: false,
      default: 'true',
      description: 'Whether to show the close button in the header'
    },
    {
      name: 'data-testid',
      type: 'string',
      required: false,
      description: 'Test identifier for automated testing'
    }
  ],
  
  tokens: [
    'semantic.layer.modal',
    'semantic.surface.overlay',
    'semantic.color.fill.muted',
    'semantic.color.border.default',
    'semantic.color.text.default',
    'semantic.color.text.muted',
    'semantic.color.text.danger',
    'semantic.color.text.disabled',
    'semantic.color.icon.muted',
    'semantic.color.icon.default',
    'semantic.space.100',
    'semantic.space.200',
    'semantic.space.300',
    'semantic.space.400',
    'semantic.border.default',
    'semantic.border.focus',
    'semantic.radius.md',
    'component.overlay.borderRadius',
    'semantic.typography.h3',
    'semantic.typography.body',
    'semantic.elevation.overlay',
    'semantic.surface.scrim',
    // Motion
    'semantic.motion.transition.feedback',
    'semantic.motion.duration.moderate',
    'semantic.motion.duration.slow',
    'semantic.motion.easing.decelerate',
    'semantic.motion.duration.fast',
  ],
  
  examples: [
    {
      name: 'Basic Action Sheet',
      description: 'Simple action sheet with icons and onSelect callbacks',
      code: `const [isOpen, setIsOpen] = useState(false)

const actions = [
  {
    id: 'edit',
    label: 'Edit',
    icon: 'edit' as const,
    onSelect: () => console.log('Edit clicked')
  },
  {
    id: 'share',
    label: 'Share',
    icon: 'share' as const,
    onSelect: () => console.log('Share clicked')
  }
]

<Button onClick={() => setIsOpen(true)}>
  Open Actions
</Button>

<ActionSheet
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  actions={actions}
/>`,
      renderComponent: () => <BasicExample />
    },
    {
      name: 'With Title and Description',
      description: 'Action sheet with header content for context',
      code: `<ActionSheet
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Choose an action"
  description="Select one of the following options to continue"
  actions={actions}
/>`,
      renderComponent: () => <WithHeaderExample />
    },
    {
      name: 'Destructive Action',
      description: 'Action sheet with destructive action styled in red with divider',
      code: `const actions = [
  {
    id: 'edit',
    label: 'Edit',
    icon: 'edit' as const,
    onSelect: () => console.log('Edit')
  },
  {
    id: 'delete',
    label: 'Delete',
    icon: 'trash' as const,
    destructive: true,
    onSelect: () => console.log('Delete')
  }
]

<ActionSheet
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Document Actions"
  actions={actions}
/>`,
      renderComponent: () => <DestructiveExample />
    },
    {
      name: 'Disabled Actions',
      description: 'Some actions can be disabled based on conditions',
      code: `const actions = [
  {
    id: 'copy',
    label: 'Copy',
    icon: 'copy' as const,
    onSelect: () => console.log('Copy')
  },
  {
    id: 'paste',
    label: 'Paste',
    icon: 'clipboard' as const,
    disabled: true, // No clipboard content
    onSelect: () => console.log('Paste')
  },
  {
    id: 'cut',
    label: 'Cut',
    icon: 'cut' as const,
    onSelect: () => console.log('Cut')
  }
]`,
      renderComponent: () => <DisabledExample />
    },
    {
      name: 'Custom Close Behavior',
      description: 'Control when and how the sheet closes',
      code: `<ActionSheet
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  closeOnOverlayClick={false}  // Must use close button or action
  closeOnEscape={true}          // But Escape still works
  showCloseButton={true}
  actions={actions}
/>`,
      renderComponent: () => <CustomCloseExample />
    }
  ],
  
  accessibility: {
    notes: [
      'Implements WAI-ARIA dialog pattern with role="dialog" and aria-modal="true"',
      'Uses aria-labelledby to reference title when provided',
      'Uses aria-describedby to reference description when provided',
      'Implements focus trap - focus stays within dialog when open',
      'Tab cycles through focusable elements, Shift+Tab cycles backwards',
      'First focusable element (usually first action) receives focus on open',
      'Focus returns to the element that opened it when it closes. If that element has gone by then (a Clear button whose list was cleared), focus goes to its nearest ancestor still on the page, then to <main>.',
      'Escape key closes dialog (when closeOnEscape=true)',
      'Prevents body scroll when open',
      'All action buttons have aria-label attributes',
      'Disabled actions have disabled attribute and cannot be activated',
      'Destructive actions visually distinct with red text color',
      'Portal rendering ensures proper z-index stacking'
    ],
    keyboardNavigation: 'Tab and Shift+Tab navigate actions, Enter/Space activate focused action, Escape closes dialog',
    screenReader: 'Announces "Choose an action dialog" with modal status, action count, and individual action labels including destructive warnings'
  },
  
  anatomy: {
    description: 'ActionSheet consists of an overlay backdrop and a bottom-aligned sheet container with header and action list.',
    parts: [
      {
        name: 'Overlay',
        description: 'Full-screen semi-transparent backdrop',
        tokens: ['semantic.surface.scrim', 'semantic.layer.modal']
      },
      {
        name: 'Sheet Container',
        description: 'Bottom-aligned container that slides up on open and fades out on close',
        tokens: [
          'semantic.surface.overlay',
          'component.overlay.borderRadius',
          'semantic.elevation.overlay'
        ]
      },
      {
        name: 'Header',
        description: 'Optional header with title, description, and close button',
        tokens: [
          'semantic.border.default',
          'semantic.space.400',
          'semantic.space.300',
          'semantic.typography.h3'
        ]
      },
      {
        name: 'Close Button',
        description: 'Icon button to dismiss the sheet',
        tokens: [
          'semantic.color.icon.muted',
          'semantic.radius.md',
          'semantic.border.focus'
        ]
      },
      {
        name: 'Actions List',
        description: 'Scrollable list of action buttons using ListItem components',
        tokens: ['semantic.space.200', 'semantic.space.300']
      },
      {
        name: 'Action Item (ListItem)',
        description: 'Individual action using ListItem with optional icon and interactive states',
        tokens: [
          'semantic.color.fill.muted',
          'semantic.typography.body'
        ]
      },
      {
        name: 'Destructive Action',
        description: 'Action styled in error color using ListItem destructive prop',
        tokens: [
          'semantic.color.text.danger'
        ]
      },
      {
        name: 'Disabled Action',
        description: 'Action with disabled styling and no interaction',
        tokens: ['semantic.color.text.disabled']
      }
    ]
  }
}
