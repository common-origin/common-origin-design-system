import type { ComponentDocumentation } from '@/lib/docgen/types'
import { Checkbox } from './Checkbox'
import { Box } from '../../atoms/Box'
import { Stack } from '../../atoms/Stack'
import { Typography } from '../../atoms/Typography'
import React from 'react'

function DietCheckboxes() {
  const [diet, setDiet] = React.useState({ Vegetarian: false, 'Gluten free': true, 'Nut free': false })
  return (
    <>
      {(Object.keys(diet) as (keyof typeof diet)[]).map((need) => (
        <Checkbox
          key={need}
          label={need}
          checked={diet[need]}
          onChange={(e) => setDiet((d) => ({ ...d, [need]: e.target.checked }))}
        />
      ))}
    </>
  )
}

export const checkboxDocs: ComponentDocumentation = {
  id: 'checkbox',
  name: 'Checkbox',
  description:
    'A binary selection input component with integrated label, helper text, and error messaging. Supports indeterminate state for "select all" scenarios.',
  category: 'Inputs',
  tier: 'Molecule',
  whenToUse: "for an on/off choice in a form, or to choose any number of options from a short list, each with a visible label.",
  whenNotToUse: "for one choice of several (use a Menu radio item or Dropdown), for an on/off setting that takes effect at once, with no submit (use Switch), or to filter content (use FilterChip).",
  related: ["Switch", "Dropdown", "FilterChip", "TextField"],
  layout: {
    margin: 'none',
    width: 'hugs',
  },

  props: [
    {
      name: 'label',
      type: 'string',
      required: true,
      description: 'The label text displayed next to the checkbox',
    },
    {
      name: 'checked',
      type: 'boolean',
      required: false,
      default: 'false',
      description: 'Whether the checkbox is checked (controlled component)',
    },
    {
      name: 'indeterminate',
      type: 'boolean',
      required: false,
      default: 'false',
      description:
        'Whether the checkbox is in an indeterminate state, useful for "select all" scenarios where some but not all items are selected',
    },
    {
      name: 'labelPosition',
      type: "'left' | 'right'",
      required: false,
      default: "'right'",
      description: 'Position of the label relative to the checkbox',
    },
    {
      name: 'helperText',
      type: 'string',
      required: false,
      description: 'Helper text displayed below the checkbox to provide additional context',
    },
    {
      name: 'error',
      type: 'string',
      required: false,
      description:
        'Error message to display. When provided, the checkbox enters an error state with red border and error text',
    },
    {
      name: 'disabled',
      type: 'boolean',
      required: false,
      default: 'false',
      description: 'Whether the checkbox is disabled and cannot be interacted with',
    },
    {
      name: 'onChange',
      type: '(event: React.ChangeEvent<HTMLInputElement>) => void',
      required: false,
      description: 'Callback function fired when the checkbox state changes',
    },
    {
      name: 'required',
      type: 'boolean',
      required: false,
      default: 'false',
      description: 'Whether the checkbox is required in a form',
    },
    {
      name: 'id',
      type: 'string',
      required: false,
      description: 'Custom ID for the checkbox input. Auto-generated if not provided',
    },
    {
      name: 'name',
      type: 'string',
      required: false,
      description: 'Name attribute for form submission',
    },
    {
      name: 'value',
      type: 'string',
      required: false,
      description: 'Value attribute for form submission',
    },
    {
      name: 'aria-describedby',
      type: 'string',
      required: false,
      description:
        'ID of element(s) that describe the checkbox. Automatically includes helper text and error IDs',
    },
    {
      name: 'ref',
      type: 'React.Ref<HTMLInputElement>',
      required: false,
      description: 'Ref forwarded to the underlying input element',
    },
    {
      name: 'data-testid',
      type: 'string',
      required: false,
      default: 'undefined',
      description: 'Test identifier for automated testing, applied to the input element (passed through with the other input attributes)'
    }
  ],

  examples: [
    {
      name: 'Basic Usage',
      description: 'Simple checkbox with label for binary selection',
      code: `<Checkbox
  label="I accept the terms and conditions"
/>`,
      renderComponent: () => (
        <Checkbox
          label="I accept the terms and conditions"
        />
      ),
    },
    {
      name: 'With Helper Text',
      description: 'Checkbox with additional context provided via helper text',
      code: `<Checkbox
  label="Subscribe to newsletter"
  helperText="Get weekly updates about new features and content"
/>`,
      renderComponent: () => (
        <Checkbox
          label="Subscribe to newsletter"
          helperText="Get weekly updates about new features and content"
        />
      ),
    },
    {
      name: 'Error State',
      description: 'Checkbox in error state with validation message',
      code: `<Checkbox
  label="I agree to the privacy policy"
  error="You must agree to continue"
  required
/>`,
      renderComponent: () => (
        <Checkbox
          label="I agree to the privacy policy"
          error="You must agree to continue"
          required
        />
      ),
    },
    {
      name: 'Disabled State',
      description: 'Disabled checkbox that cannot be interacted with',
      code: `<Checkbox
  label="This option is currently unavailable"
  disabled
  checked={false}
/>`,
      renderComponent: () => (
        <Checkbox label="This option is currently unavailable" disabled checked={false} />
      ),
    },
    {
      name: 'Indeterminate State',
      description:
        'Checkbox in indeterminate state, typically used for "select all" when some items are selected',
      code: `<Checkbox
  label="Select all items"
  indeterminate
/>`,
      renderComponent: () => (
        <Checkbox
          label="Select all items"
          indeterminate
        />
      ),
    },
    {
      name: 'A group with a label',
      description:
        'Several checkboxes that answer one question: wrap them in a fieldset, and give it a legend as the visible group label. Screen readers read the legend before each checkbox. Reset the fieldset\'s browser border, padding and margin, and render the legend with Typography\'s label variant.',
      code: `<fieldset style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
  <Typography as="legend" variant="label">Dietary needs</Typography>
  <Box mt="sm">
    <Stack direction="column" gap="sm">
      <Checkbox label="Vegetarian" checked={diet.vegetarian} onChange={(e) => setDiet({ ...diet, vegetarian: e.target.checked })} />
      <Checkbox label="Gluten free" checked={diet.glutenFree} onChange={(e) => setDiet({ ...diet, glutenFree: e.target.checked })} />
      <Checkbox label="Nut free" checked={diet.nutFree} onChange={(e) => setDiet({ ...diet, nutFree: e.target.checked })} />
    </Stack>
  </Box>
</fieldset>`,
      renderComponent: () => (
        <fieldset style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
          <Typography as="legend" variant="label">Dietary needs</Typography>
          <Box mt="sm">
            <Stack direction="column" gap="sm">
              <DietCheckboxes />
            </Stack>
          </Box>
        </fieldset>
      ),
    },
    {
      name: 'Label Positioning',
      description: 'Checkbox with label on the left side instead of default right',
      code: `<Checkbox
  label="Enable feature"
  labelPosition="left"
/>`,
      renderComponent: () => (
        <Checkbox
          label="Enable feature"
          labelPosition="left"
        />
      ),
    },
  ],

  tokens: [
    'component.checkbox.box.size',
    'semantic.size.control.sm',
    'component.field.helperText.typography',
    'component.field.helperText.color',
    'component.field.helperText.colorError',
    // Input tokens used
    'component.input.default.backgroundColor',
    'component.input.default.textColor',
    'component.input.default.borderColor',
    'component.checkbox.box.borderRadius',
    'component.input.default.borderWidth',
    'component.input.default.font',
    'component.input.placeholder.textColor',
    'component.input.hover.borderColor',
    'component.input.focus.borderColor',
    'component.input.focus.outline',
    'semantic.border.focusOffset',
    'component.input.error.borderColor',
    'component.input.error.focus.borderColor',
    'component.input.error.focus.outline',
    'component.input.error.hover.borderColor',
    'component.input.disabled.backgroundColor',
    'component.input.disabled.textColor',
    'component.input.disabled.borderColor',

    // Semantic tokens: the checked and indeterminate box
    'semantic.color.fill.inverse',
    'semantic.color.text.inverse',
    'semantic.color.text.danger',
    'semantic.color.text.muted',

    // Base tokens
    'semantic.space.100',
    'semantic.space.300',
    'semantic.space.900',
    // Motion
    'semantic.motion.duration.fast',
    'semantic.motion.easing.decelerate',
  ],

  accessibility: {
    notes: [
      'Uses native HTML checkbox input for full screen reader support',
      'Custom visual checkbox is aria-hidden, all interactions handled by native input',
      'Maintains WCAG 2.2 AA color contrast ratios in all states (4.5:1 minimum)',
      'Label is properly associated with input via htmlFor/id relationship',
      'Error messages use role="alert" and aria-live="polite" for screen reader announcements',
      'Helper text and error messages linked via aria-describedby for context',
      'Supports required attribute for form validation',
      'Indeterminate state properly set on input element for screen reader support',
      'Each row is at least the small control height: 32px at default and 24px in compact, the WCAG 2.2 AA target size (decision 0061)',
      'Focus outline visible and meets 2px minimum thickness requirement',
      'Several checkboxes that answer one question go in a fieldset with a legend, the group\'s visible label (see "A group with a label")',
    ],
    keyboardNavigation:
      'Tab to focus checkbox, Space to toggle checked state, Shift+Tab to focus previous element',
    screenReader:
      'Announces label, state (checked/unchecked/indeterminate), required status, and associated helper text or error messages. Changes announced via aria-live when error state updates.',
  },

  anatomy: {
    description:
      'A checkbox consists of a hidden native input, custom visual checkbox, label text, and optional helper/error text',
    diagram: `
┌────────────────────────────────────────────┐
│ Checkbox Container (size.control.sm)      │
│ ┌────────┐  ┌─────────────────────────┐   │
│ │        │  │ Label Text              │   │
│ │ [✓]    │  │                         │   │
│ │ 24×24  │  │                         │   │
│ │        │  │                         │   │
│ └────────┘  └─────────────────────────┘   │
└────────────────────────────────────────────┘
                ┌──────────────────────────┐
                │ Helper Text / Error      │
                │ (aligned with label)     │
                └──────────────────────────┘
    `,
    parts: [
      {
        name: 'Hidden Input',
        description:
          'Native checkbox input (visually hidden with pointer-events: none) that handles all accessibility and keyboard interaction',
        tokens: [],
      },
      {
        name: 'Custom Checkbox Visual',
        description:
          '24×24px custom styled checkbox with border, background color that changes when checked, and checkmark or indeterminate icon',
        tokens: [
          'component.input.default.backgroundColor',
          'component.input.default.borderColor',
          'component.checkbox.box.borderRadius',
          'component.input.default.borderWidth',
          'semantic.color.fill.inverse',
          'semantic.color.text.inverse',
        ],
      },
      {
        name: 'Label Container',
        description:
          'Container element that wraps checkbox and label, provides 48px touch target and handles label positioning',
        tokens: ['semantic.space.300'],
      },
      {
        name: 'Label Text',
        description: 'Text label with proper typography and disabled state styling',
        tokens: ['component.input.default.font', 'component.input.disabled.textColor'],
      },
      {
        name: 'Helper Text',
        description: 'Optional helper text displayed below checkbox to provide additional context',
        tokens: [
          'component.field.helperText.typography',
          'component.field.helperText.color',
          'semantic.space.900',
          'semantic.space.100',
        ],
      },
      {
        name: 'Error Message',
        description:
          'Error message with role="alert" and aria-live="polite", replaces helper text when present',
        tokens: [
          'component.field.helperText.typography',
          'component.field.helperText.colorError',
          'semantic.space.900',
          'semantic.space.100',
        ],
      },
    ],
  },
}
