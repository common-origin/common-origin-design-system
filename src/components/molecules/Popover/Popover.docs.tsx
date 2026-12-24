import type { ComponentDocumentation } from '@/lib/docgen/types'
import { Popover } from './Popover'
import { Button } from '../../atoms/Button'
import { IconButton } from '../../atoms/IconButton'
import { Stack } from '../../atoms/Stack'
import { Typography } from '../../atoms/Typography'

export const popoverDocs: ComponentDocumentation = {
  id: 'popover',
  name: 'Popover',
  description:
    'A panel of content that opens beside a button and stays until the user dismisses it: a non-modal disclosure (decision 0065). Focus moves into it, so it can hold links and buttons. Escape, a press outside or moving focus away closes it. It renders in the browser\'s top layer, so no scrolling container clips it. AILabel uses it for its explanation. For a list of actions, use Menu; for a short hint on hover, Tooltip; for a task that blocks the page, Modal.',
  category: 'Overlays',
  tier: 'Molecule',
  whenToUse: "to show a panel of content beside a button that stays open until dismissed, such as an explanation with a link.",
  whenNotToUse: "for a short label on hover (use Tooltip), for actions (use Menu), or for a task that needs the user's full attention (use Modal).",
  related: ["Tooltip", "Menu", "AILabel"],
  layout: {
    margin: 'none',
    width: 'It wraps its trigger without a box of its own, so the trigger sets its place and width. The panel floats over the page, outside the layout.',
  },

  props: [
    { name: 'trigger', type: 'ReactElement', required: true, description: 'The button that opens it. It gets aria-haspopup="dialog", aria-expanded and aria-controls, and names the popover unless label is set. It can be wrapped in a Tooltip.' },
    { name: 'children', type: 'ReactNode', required: true, description: 'The content: text, and links or buttons if it needs them' },
    { name: 'label', type: 'string', required: false, description: 'A name for the popover, when the trigger\'s own name doesn\'t describe it' },
    { name: 'open', type: 'boolean', required: false, description: 'Whether it is open (controlled). Use with onOpenChange.' },
    { name: 'defaultOpen', type: 'boolean', required: false, default: 'false', description: 'Whether it starts open (uncontrolled)' },
    { name: 'onOpenChange', type: '(open: boolean) => void', required: false, description: 'Called when it opens or closes' },
    { name: 'side', type: "'top' | 'right' | 'bottom' | 'left'", required: false, default: "'bottom'", description: 'The side of the trigger it opens on. It flips when there is no room.' },
    { name: 'align', type: "'start' | 'center' | 'end'", required: false, default: "'start'", description: 'Where it lines up along the trigger\'s edge' },
    { name: 'data-testid', type: 'string', required: false, description: 'Test identifier for the popover' },
  ],

  tokens: [
    'semantic.surface.overlay',
    'semantic.border.default',
    'semantic.radius.md',
    'semantic.elevation.floating',
    'semantic.size.overlay.sm',
    'semantic.space.100',
    'semantic.space.200',
    'semantic.space.inset.md',
    'semantic.typography.small',
    'semantic.color.text.default',
    'semantic.motion.duration.fast',
    'semantic.motion.easing.decelerate',
    'semantic.motion.distance.sm',
  ],

  examples: [
    {
      name: 'Explanation',
      description: 'Text that explains something on the page, opened from a button',
      code: `<Popover trigger={<Button variant="secondary" size="small">How is this calculated?</Button>}>
  Your balance is what you've saved this month, less anything already set aside for bills.
</Popover>`,
      renderComponent: () => (
        <Popover trigger={<Button variant="secondary" size="small">How is this calculated?</Button>}>
          Your balance is what you&apos;ve saved this month, less anything already set aside for bills.
        </Popover>
      ),
    },
    {
      name: 'With a link',
      description: 'Focus moves into the popover, so a link or button inside it is the next stop for Tab. Give it a label when the trigger\'s name, here an icon\'s, doesn\'t describe the content.',
      code: `<Popover
  label="About budgets"
  trigger={<IconButton variant="naked" iconName="info" aria-label="About budgets" />}
>
  <Stack direction="column" gap="xs">
    <Typography variant="small">A budget resets on the first of each month.</Typography>
    <a href="#budgets">Change when it resets</a>
  </Stack>
</Popover>`,
      renderComponent: () => (
        <Popover label="About budgets" trigger={<IconButton variant="naked" iconName="info" aria-label="About budgets" />}>
          <Stack direction="column" gap="xs">
            <Typography variant="small">A budget resets on the first of each month.</Typography>
            <a href="#budgets">Change when it resets</a>
          </Stack>
        </Popover>
      ),
    },
  ],

  accessibility: {
    notes: [
      'The trigger has aria-haspopup="dialog", aria-expanded and aria-controls',
      'The panel is a non-modal dialog (role="dialog", no aria-modal), named by its trigger or by label',
      'It is in the DOM straight after its trigger, so Tab moves from the trigger into its content and on to the rest of the page',
      'Nothing a user needs to finish a task should be only in a popover, as with any disclosure: it is closed by default',
      'Don\'t put a trigger inside a paragraph: the panel is a div, which a paragraph can\'t contain',
    ],
    keyboardNavigation:
      'Enter or Space on the trigger opens it and moves focus to the panel. Tab moves through its content; past the end, it closes and focus moves on. Shift+Tab from the panel goes back to the trigger and keeps it open. Escape closes it and returns focus to the trigger.',
    screenReader: 'Announced as a dialog with its name when focus moves into it, then the content is read',
    focusManagement:
      'Opening from the trigger focuses the panel. Escape returns focus to the trigger. A press outside leaves focus where it went, or returns it to the trigger if it would otherwise be lost. Scrolling or resizing closes it, and focus inside it goes back to the trigger.',
  },

  anatomy: {
    description: 'A trigger and a panel of content in the top layer.',
    parts: [
      { name: 'Trigger', description: 'Any button. Wrapped without a box of its own, so it can also carry a Tooltip' },
      {
        name: 'Panel',
        description: 'Menu\'s floating panel: the raised surface, a decorative outline, floating elevation and a medium radius, with inset padding. It sizes to its content up to the small overlay width (400px), never wider or taller than the viewport; taller content scrolls inside it. It drops in over duration.fast and only fades under reduced motion.',
        tokens: ['semantic.surface.overlay', 'semantic.border.default', 'semantic.elevation.floating', 'semantic.size.overlay.sm', 'semantic.space.inset.md'],
      },
    ],
  },

  notes: [
    'For a list of actions or choices, use Menu. For a short hint that appears on hover and focus, Tooltip. For a task that must be finished or dismissed before the rest of the page, Modal.',
  ],
}
