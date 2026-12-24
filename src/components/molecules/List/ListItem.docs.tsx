import { ComponentDocumentation } from '../../../lib/docgen/types'
import { List } from './List'
import { ListItem } from './ListItem'
import { Chip } from '../../atoms/Chip'
import { Icon } from '../../atoms/Icon'

export const listItemDocs: ComponentDocumentation = {
  id: 'list-item',
  name: 'ListItem',
  description: 'A single row in a List, with a primary label and optional secondary text, leading icon, trailing badge, and expandable content. Items can be static, interactive, selected, disabled or destructive. Always render ListItems inside a List, which provides the list semantics and dividers. List has more patterns, including expandable items and a combobox.',
  category: 'Data display',
  tier: 'Molecule',
  whenToUse: "for one row inside a List.",
  whenNotToUse: "outside a List, or as a row of a SidebarNav (use SidebarNavItem).",
  related: ["List", "SidebarNavItem"],
  layout: {
    margin: 'none',
    width: 'fills',
  },
  parentId: 'list',

  props: [
    {
      name: 'primary',
      type: 'React.ReactNode',
      required: true,
      default: 'undefined',
      description: 'Main text, rendered inside a <p>, so it takes text and inline elements only: no Stack, Box or grid. It fills the width the icon and badge leave, and long text wraps onto more lines; the badge keeps its width.'
    },
    {
      name: 'secondary',
      type: 'React.ReactNode',
      required: false,
      default: 'undefined',
      description: 'Optional secondary text below the primary, in a smaller, subdued style, rendered inside a <span>. Like primary, it takes inline content only and wraps.'
    },
    {
      name: 'badge',
      type: 'React.ReactNode',
      required: false,
      default: 'undefined',
      description: "The row's trailing slot, on the right: a Badge, Chip or count, or the row's own controls and actions, such as a Switch for a flag that applies at once, a Checkbox for a choice that's submitted, or a remove IconButton (put several in a Stack). Controls go here only when the item isn't interactive or expandable, because those items' content is a button."
    },
    {
      name: 'icon',
      type: 'React.ReactNode',
      required: false,
      default: 'undefined',
      description: 'Optional icon component displayed on the left side in a 24x24px container.'
    },
    {
      name: 'expandable',
      type: 'boolean',
      required: false,
      default: 'false',
      description: 'Whether the item can expand to reveal additional content. Shows a rotating chevron indicator.'
    },
    {
      name: 'expanded',
      type: 'boolean',
      required: false,
      default: 'false',
      description: 'Controlled expansion state. Only applies when expandable is true.'
    },
    {
      name: 'onToggle',
      type: '() => void',
      required: false,
      default: 'undefined',
      description: 'Callback fired when an expandable item is clicked or activated with Enter or Space. Required for controlled expansion. When set on an expandable item, it replaces onClick rather than firing alongside it.'
    },
    {
      name: 'interactive',
      type: 'boolean',
      required: false,
      default: 'false',
      description: 'Whether the item is clickable. Adds hover states, a button role on the item\'s content, and makes it focusable.'
    },
    {
      name: 'onClick',
      type: '() => void',
      required: false,
      default: 'undefined',
      description: 'Click handler, also triggered by Enter and Space. Set interactive as well: onClick alone does not make the item focusable or give it a button role, so it would be mouse-only. On an expandable item with onToggle, onToggle is called instead and onClick is not.'
    },
    {
      name: 'disabled',
      type: 'boolean',
      required: false,
      default: 'false',
      description: 'Disables interaction while maintaining visual context. Applies 50% opacity and aria-disabled.'
    },
    {
      name: 'selected',
      type: 'boolean',
      required: false,
      default: 'false',
      description: 'Marks the item as currently selected with a subtle background highlight. Sets aria-current on the item\'s content element.'
    },
    {
      name: 'destructive',
      type: 'boolean',
      required: false,
      default: 'false',
      description: 'Applies destructive/danger styling with error color text. Used for delete or remove actions in action sheets and menus.'
    },
    {
      name: 'children',
      type: 'React.ReactNode',
      required: false,
      default: 'undefined',
      description: "Content revealed when the item is expanded, with even padding on a subtle background. Shown only when expandable is set, so a row's actions go in badge, not here."
    },
    {
      name: 'role',
      type: 'string',
      required: false,
      default: '"listitem"',
      description: 'Custom ARIA role. Useful for combobox patterns where role="option" is required.'
    },
    {
      name: 'aria-selected',
      type: 'boolean',
      required: false,
      default: 'undefined',
      description: 'ARIA selected state, used with role="option" for combobox/listbox patterns.'
    },
    {
      name: 'id',
      type: 'string',
      required: false,
      default: 'undefined',
      description: 'Custom element ID for ARIA references like aria-activedescendant.'
    },
    {
      name: 'tabIndex',
      type: 'number',
      required: false,
      default: 'undefined',
      description: 'Custom tab index for focus management. Overrides default behavior.'
    },
    {
      name: 'onKeyDown',
      type: '(e: React.KeyboardEvent) => void',
      required: false,
      default: 'undefined',
      description: 'Custom keyboard event handler. When provided, overrides default Enter/Space behavior.'
    },
    {
      name: 'className',
      type: 'string',
      required: false,
      default: 'undefined',
      description: 'Additional CSS class name for the list item element.'
    },
    {
      name: 'data-testid',
      type: 'string',
      required: false,
      default: 'undefined',
      description: 'Test identifier for automated testing.'
    }
  ],

  tokens: [
    'semantic.size.control.lg',
    'semantic.size.icon.lg',
    'semantic.space.100',
    'semantic.space.200',
    'semantic.space.300',
    'semantic.space.inset.sm',
    'semantic.space.inset.md',
    'semantic.space.inset.lg',
    'semantic.radius.md',
    'semantic.surface.raised',
    'semantic.border.width.thick',
    'semantic.border.focusOffset',
    'semantic.border.focus',
    // Row states, shared by every row component (decision 0030)
    'semantic.color.fill.muted',
    'semantic.color.fill.default',
    'semantic.color.fill.accent-muted',
    'semantic.color.fill.accent-muted-hover',
    'semantic.color.fill.accent-muted-pressed',
    'semantic.color.text.accent',
    'semantic.color.text.danger',
    'semantic.color.icon.muted',
    'semantic.opacity.disabled',
    'semantic.motion.duration.fast',
    'semantic.motion.duration.moderate',
    'semantic.motion.easing.decelerate'
  ],

  examples: [
    {
      name: 'Basic Usage',
      description: 'Primary text only, or with secondary text below it.',
      code: `<List>
  <ListItem primary="Milk" />
  <ListItem primary="Bread" secondary="Wholemeal, sliced" />
</List>`,
      renderComponent: () => (
        <List>
          <ListItem primary="Milk" />
          <ListItem primary="Bread" secondary="Wholemeal, sliced" />
        </List>
      )
    },
    {
      name: 'Icon and Badge',
      description: 'A leading icon and a trailing badge, such as a Chip.',
      code: `<List>
  <ListItem
    primary="Notifications"
    secondary="Push and email"
    icon={<Icon name="bell" iconColor="default" size="lg" />}
    badge={<Chip>3 new</Chip>}
  />
</List>`,
      renderComponent: () => (
        <List>
          <ListItem
            primary="Notifications"
            secondary="Push and email"
            icon={<Icon name="bell" iconColor="default" size="lg" />}
            badge={<Chip>3 new</Chip>}
          />
        </List>
      )
    },
    {
      name: 'Item States',
      description: 'Static, interactive, selected, disabled and destructive items. Interactive items need interactive as well as onClick.',
      code: `<List>
  <ListItem primary="Static item" secondary="No interaction" />
  <ListItem primary="Interactive item" interactive onClick={() => {}} />
  <ListItem primary="Selected item" interactive selected onClick={() => {}} />
  <ListItem primary="Disabled item" interactive disabled onClick={() => {}} />
  <ListItem primary="Delete" interactive destructive onClick={() => {}} />
</List>`,
      renderComponent: () => (
        <List>
          <ListItem primary="Static item" secondary="No interaction" />
          <ListItem primary="Interactive item" interactive onClick={() => {}} />
          <ListItem primary="Selected item" interactive selected onClick={() => {}} />
          <ListItem primary="Disabled item" interactive disabled onClick={() => {}} />
          <ListItem primary="Delete" interactive destructive onClick={() => {}} />
        </List>
      )
    }
  ],

  accessibility: {
    notes: [
      'Renders an li with role="listitem" by default; the parent List provides role="list"',
      'Interactive and expandable items get role="button" on their content, are focusable, and are never shorter than 24px, the WCAG 2.2 AA minimum target: 48px at default density, 40px in compact (decision 0051)',
      'onClick alone does not make an item keyboard accessible: set interactive (or expandable) as well',
      'Enter and Space activate interactive items and toggle expandable ones (an expandable item with onToggle calls onToggle, not onClick)',
      'Expandable items set aria-expanded; collapsed content is hidden from keyboard and screen readers',
      'Selected items set aria-current; disabled items set aria-disabled',
      'For combobox or listbox patterns, pass role="option" with aria-selected, id and tabIndex, and handle keys with onKeyDown',
      'The leading icon container and the chevron are decorative (aria-hidden="true")',
      'Put controls in badge only on an item that isn\'t interactive or expandable: those items\' content has role="button", and a control inside a button is invalid (axe nested-interactive)',
      'Destructive items rely on colour, so make the action clear in the text (for example "Delete")'
    ],
    keyboardNavigation: 'Tab moves to interactive and expandable items. Enter or Space activates or toggles them. A custom onKeyDown replaces the default Enter/Space handling.',
    screenReader: 'Interactive items are announced as a button with the primary and secondary text, plus expanded/collapsed when expandable. With role="option", items are announced as options with their selected state. Selected state is exposed via aria-current for buttons or aria-selected for options; disabled via aria-disabled.'
  },

  anatomy: {
    description: 'A row with an optional leading icon, a text area with primary and optional secondary text, an optional trailing badge, and a chevron on expandable items. Expanded content sits below the row on a subtle background.',
    diagram: `
┌──────────────────────────────────────────────────────┐
│ ┌────┐  ┌──────────────────────┐  ┌───────┐  ┌───┐  │
│ │Icon│  │ Primary text         │  │ Badge │  │ ▼ │  │
│ │    │  │ Secondary text       │  │       │  └───┘  │
│ └────┘  └──────────────────────┘  └───────┘ Chevron │
│ ┌──────────────────────────────────────────────────┐ │
│ │ Expanded content (when expanded)                 │ │
│ └──────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────┘
`,
    parts: [
      {
        name: 'Icon Container',
        description: 'Optional 24x24px container for the leading icon, with a right margin'
      },
      {
        name: 'Text Content',
        description: 'Primary text (body) and optional secondary text (small, subdued)'
      },
      {
        name: 'Badge',
        description: 'Optional right-aligned slot for a Chip, Badge or other status indicator'
      },
      {
        name: 'Chevron Icon',
        description: 'Decorative caret shown on expandable items. It rotates 180° when expanded over semantic.motion.duration.fast (decelerate), the same as the Dropdown chevron, and flips instantly with prefers-reduced-motion. aria-hidden="true".'
      },
      {
        name: 'Expanded Content',
        description: 'Revealed when expanded. Height, padding and opacity animate over semantic.motion.duration.moderate (decelerate); with prefers-reduced-motion it fades without the height change. Collapsed content is hidden from keyboard and screen readers.'
      }
    ]
  }
}
