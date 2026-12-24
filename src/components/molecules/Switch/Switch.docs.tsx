import type { ComponentDocumentation } from '@/lib/docgen/types'
import React, { useState } from 'react'
import { Switch } from './Switch'
import { List } from '../List/List'
import { ListItem } from '../List/ListItem'
import { Stack } from '../../atoms/Stack'

function UseSoonExample() {
  const [on, setOn] = useState(false)
  return <Switch label="Use soon" checked={on} onChange={(e) => setOn(e.target.checked)} />
}

function Controlled(props: Omit<React.ComponentProps<typeof Switch>, 'checked' | 'onChange'> & { initial?: boolean }) {
  const { initial = false, ...rest } = props
  const [on, setOn] = useState(initial)
  return <Switch {...rest} checked={on} onChange={(e) => setOn(e.target.checked)} />
}

function PantryRowsExample() {
  const [soon, setSoon] = useState<Record<string, boolean>>({ Rice: false, Spinach: true })
  return (
    <List>
      {Object.keys(soon).map((item) => (
        <ListItem
          key={item}
          primary={item}
          badge={
            <Switch
              label="Use soon"
              aria-label={`Use soon: ${item}`}
              checked={soon[item]}
              onChange={(e) => setSoon((s) => ({ ...s, [item]: e.target.checked }))}
            />
          }
        />
      ))}
    </List>
  )
}

export const switchDocs: ComponentDocumentation = {
  id: 'switch',
  name: 'Switch',
  description:
    'Turns a setting on or off, taking effect at once: a native checkbox with role="switch", a visible label and optional helper text.',
  category: 'Inputs',
  tier: 'Molecule',
  whenToUse:
    'for an on/off setting that takes effect as soon as it changes, with no save or submit: a preference, or a flag on a row such as "Use soon".',
  whenNotToUse:
    'for a choice that is submitted with a form, or to choose several options from a list (use Checkbox), for one choice of several (use a Menu radio item or Dropdown), or to filter content (use FilterChip).',
  related: ['Checkbox', 'FilterChip', 'ListItem'],
  layout: {
    margin: 'none',
    width: 'hugs',
  },

  props: [
    {
      name: 'label',
      type: 'string',
      required: true,
      description: 'The visible label: the setting the switch turns on and off. It also names the switch for screen readers',
    },
    {
      name: 'checked',
      type: 'boolean',
      required: false,
      default: 'false',
      description: 'Whether the switch is on (controlled)',
    },
    {
      name: 'onChange',
      type: '(event: React.ChangeEvent<HTMLInputElement>) => void',
      required: false,
      description: 'Called when the switch is turned on or off. Read event.target.checked for the new state, and apply it at once',
    },
    {
      name: 'labelPosition',
      type: "'left' | 'right'",
      required: false,
      default: "'right'",
      description: 'Position of the label relative to the switch',
    },
    {
      name: 'helperText',
      type: 'string',
      required: false,
      description: 'Text below the switch that says what turning it on does',
    },
    {
      name: 'disabled',
      type: 'boolean',
      required: false,
      default: 'false',
      description: 'Whether the switch is disabled and cannot be changed',
    },
    {
      name: 'id',
      type: 'string',
      required: false,
      description: 'ID of the input. Generated if not given',
    },
    {
      name: 'name',
      type: 'string',
      required: false,
      description: 'Name of the input',
    },
    {
      name: 'aria-describedby',
      type: 'string',
      required: false,
      description: 'IDs of more elements that describe the switch. The helper text is added to them',
    },
    {
      name: 'ref',
      type: 'React.Ref<HTMLInputElement>',
      required: false,
      description: 'Ref forwarded to the input',
    },
    {
      name: 'data-testid',
      type: 'string',
      required: false,
      default: 'undefined',
      description: 'Test identifier, applied to the input (passed through with the other input attributes)',
    },
  ],

  examples: [
    {
      name: 'Basic usage',
      description: 'A setting that applies as soon as it changes.',
      code: `const [on, setOn] = useState(false)

<Switch label="Use soon" checked={on} onChange={(e) => setOn(e.target.checked)} />`,
      renderComponent: () => <UseSoonExample />,
    },
    {
      name: 'With helper text',
      description: 'Helper text says what turning it on does.',
      code: `<Switch
  label="Email me a weekly summary"
  helperText="Sent every Monday morning"
  checked={weekly}
  onChange={(e) => setWeekly(e.target.checked)}
/>`,
      renderComponent: () => (
        <Controlled label="Email me a weekly summary" helperText="Sent every Monday morning" initial />
      ),
    },
    {
      name: 'In a list row',
      description:
        "A flag on each row, in ListItem's trailing slot. The row isn't interactive, so its content isn't a button. When every row's switch has the same label, give each an aria-label that starts with the label and adds the row's name, so a screen reader can tell them apart.",
      code: `<List>
  {items.map((item) => (
    <ListItem
      key={item.id}
      primary={item.name}
      badge={
        <Switch
          label="Use soon"
          aria-label={\`Use soon: \${item.name}\`}
          checked={item.useSoon}
          onChange={(e) => setUseSoon(item.id, e.target.checked)}
        />
      }
    />
  ))}
</List>`,
      renderComponent: () => <PantryRowsExample />,
    },
    {
      name: 'Disabled',
      description: 'A switch that cannot be changed, on and off.',
      code: `<Switch label="Sync with calendar" disabled />
<Switch label="Offline mode" checked disabled />`,
      renderComponent: () => (
        <Stack direction="column" gap="sm">
          <Controlled label="Sync with calendar" disabled />
          <Controlled label="Offline mode" initial disabled />
        </Stack>
      ),
    },
    {
      name: 'Label on the left',
      description: 'The label before the switch, for a settings list where the switches line up on the right.',
      code: `<Switch label="Dark mode" labelPosition="left" checked={dark} onChange={(e) => setDark(e.target.checked)} />`,
      renderComponent: () => <Controlled label="Dark mode" labelPosition="left" />,
    },
  ],

  tokens: [
    'semantic.size.800',
    'semantic.size.500',
    'semantic.size.400',
    'semantic.size.control.sm',
    'semantic.radius.full',
    'semantic.color.fill.default',
    'semantic.color.fill.default-hover',
    'semantic.color.fill.inverse',
    'semantic.color.fill.emphasis',
    'semantic.color.border.none',
    'semantic.surface.raised',
    'semantic.opacity.disabled',
    'component.input.default.borderWidth',
    'component.input.default.borderColor',
    'component.input.hover.borderColor',
    'component.input.default.font',
    'component.input.default.textColor',
    'component.input.disabled.textColor',
    'component.input.focus.outline',
    'semantic.border.focusOffset',
    'component.field.helperText.typography',
    'component.field.helperText.color',
    'semantic.space.100',
    'semantic.space.300',
    'semantic.motion.duration.fast',
    'semantic.motion.easing.decelerate',
  ],

  accessibility: {
    notes: [
      'A native checkbox input with role="switch", so it works with forms, autofill and every screen reader, and is announced as a switch, on or off',
      'The visible label is the input\'s label, so clicking the label toggles it and the label names it',
      'The track and thumb are aria-hidden; all interaction goes through the input',
      'Each row is at least the small control height: 32px at default and 24px in compact, the WCAG 2.2 AA target size (decision 0061)',
      'Helper text is linked with aria-describedby',
      'Off, the track\'s edge is the input border, at least 3:1 (decision 0025), and the thumb is in the emphasis fill; on, the track takes the fill a checked Checkbox takes and the thumb the raised surface. In both, the thumb is well above 3:1 against the track',
      'Disabled dims the whole switch to the disabled opacity, as Slider does, so on and off still read',
      'In forced colours the track keeps its border, and an on switch takes the system Highlight colour (decision 0038)',
      'The thumb slides in 150ms and stops moving with reduced motion (P6, decision 0015)',
    ],
    keyboardNavigation: 'Tab to focus the switch, Space to turn it on or off.',
    screenReader: 'Announces the label, "switch", and "on" or "off", then the helper text.',
    focusManagement: 'Focus stays on the switch when it changes. The focus ring is drawn around the track.',
  },

  anatomy: {
    description: 'A hidden native input, the visible track and thumb, the label, and optional helper text below.',
    diagram: `
┌──────────────────────────────────────────┐
│ Row (size.control.sm)                    │
│  ┌──────────┐   ┌────────────────────┐   │
│  │ ◯───     │   │ Label              │   │
│  │ track    │   └────────────────────┘   │
│  └──────────┘                            │
└──────────────────────────────────────────┘
                  Helper text (aligned with label)
    `,
    parts: [
      {
        name: 'Hidden input',
        description: 'The native checkbox with role="switch", visually hidden, that handles focus, keyboard and state',
        tokens: [],
      },
      {
        name: 'Track',
        description: 'A 32 × 20 pill. Off: the neutral fill with the input edge. On: the inverse fill, with a clear edge',
        tokens: [
          'semantic.size.800',
          'semantic.size.500',
          'semantic.radius.full',
          'semantic.color.fill.default',
          'semantic.color.fill.default-hover',
          'component.input.default.borderColor',
          'component.input.hover.borderColor',
          'semantic.color.fill.inverse',
          'semantic.color.border.none',
          'semantic.opacity.disabled',
          'component.input.focus.outline',
          'semantic.border.focusOffset',
        ],
      },
      {
        name: 'Thumb',
        description: 'A 16px circle that slides to the right when on: the emphasis fill when off, the raised surface when on',
        tokens: [
          'semantic.size.400',
          'semantic.radius.full',
          'semantic.color.fill.emphasis',
          'semantic.surface.raised',
          'semantic.motion.duration.fast',
          'semantic.motion.easing.decelerate',
        ],
      },
      {
        name: 'Label',
        description: 'The visible label, beside the track',
        tokens: ['component.input.default.font', 'component.input.default.textColor', 'component.input.disabled.textColor', 'semantic.space.300'],
      },
      {
        name: 'Helper text',
        description: 'Optional text below, aligned with the label',
        tokens: ['component.field.helperText.typography', 'component.field.helperText.color', 'semantic.space.100'],
      },
    ],
  },
}
