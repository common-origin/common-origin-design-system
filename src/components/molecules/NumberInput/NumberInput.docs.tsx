import type { ComponentDocumentation } from '@/lib/docgen/types'
import { NumberInput } from './NumberInput'

export const numberInputDocs: ComponentDocumentation = {
  id: 'number-input',
  name: 'NumberInput',
  description: 'A numeric input field with stepper buttons for incrementing and decrementing values, with full WCAG 2.2 AA compliance.',
  category: 'Inputs',
  tier: 'Molecule',
  whenToUse: "for a number the user types or steps up and down, with optional min, max and step.",
  whenNotToUse: "for a value picked along a range (use Slider) or for free text (use TextField).",
  related: ["TextField", "Slider"],
  layout: {
    margin: 'none',
    width: 'fills',
  },
  
  props: [
    {
      name: 'label',
      type: 'string',
      required: false,
      default: undefined,
      description: 'Label text displayed above the input field',
    },
    {
      name: 'value',
      type: 'number | ""',
      required: false,
      default: undefined,
      description: 'Current value for controlled component. Can be a number or empty string.',
    },
    {
      name: 'defaultValue',
      type: 'number | ""',
      required: false,
      default: undefined,
      description: 'Default value for uncontrolled component',
    },
    {
      name: 'onChange',
      type: '(value: number | "", event: ChangeEvent<HTMLInputElement>) => void',
      required: false,
      default: undefined,
      description: "Called on every change with the number, or '' for an empty field or a lone minus sign. Typing accepts digits, one decimal point and a leading minus, and refuses other characters. A typed value isn't clamped to min and max or rounded to step, so check the range yourself.",
    },
    {
      name: 'min',
      type: 'number',
      required: false,
      default: undefined,
      description: 'Lowest value. The decrement button stops here, but a typed value below it still reaches onChange.',
    },
    {
      name: 'max',
      type: 'number',
      required: false,
      default: undefined,
      description: 'Highest value. The increment button stops here, but a typed value above it still reaches onChange.',
    },
    {
      name: 'step',
      type: 'number',
      required: false,
      default: '1',
      description: 'How much the buttons add or take away. Decimals work (0.1, 0.5). Typed values aren\'t rounded to it.',
    },
    {
      name: 'helperText',
      type: 'string',
      required: false,
      default: undefined,
      description: 'Helper text displayed below the input to provide additional guidance',
    },
    {
      name: 'error',
      type: 'string',
      required: false,
      default: undefined,
      description: 'Error message to display. Overrides helper text when present.',
    },
    {
      name: 'required',
      type: 'boolean',
      required: false,
      default: 'false',
      description: 'Whether the field is required. Adds visual indicator and ARIA attributes.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      required: false,
      default: 'false',
      description: 'Whether the input is disabled. Prevents all interaction.',
    },
    {
      name: 'placeholder',
      type: 'string',
      required: false,
      default: undefined,
      description: 'Placeholder text shown when the input is empty',
    },
    {
      name: 'id',
      type: 'string',
      required: false,
      default: 'auto-generated',
      description: 'Unique identifier for the input. Auto-generated if not provided.',
    },
    {
      name: 'aria-label',
      type: 'string',
      required: false,
      default: undefined,
      description: 'Accessible label for screen readers. Falls back to label prop.',
    },
    {
      name: 'data-testid',
      type: 'string',
      required: false,
      default: undefined,
      description: 'Test identifier for automated testing',
    },
  ],
  
  tokens: [
    'semantic.space.200',
    'component.field.label.typography',
    'component.field.label.color',
    'component.field.label.colorDisabled',
    'semantic.space.100',
    'component.field.requiredIndicator.color',
    'component.field.helperText.typography',
    'component.field.helperText.color',
    'component.field.helperText.colorError',
    // InputBase tokens
    'component.input.default.font',
    'component.input.default.textColor',
    'component.input.default.backgroundColor',
    'component.input.default.borderColor',
    'component.input.default.borderWidth',
    'component.input.default.borderRadius',
    'semantic.radius.sm',
    'semantic.space.inset.lg',
    'semantic.size.control.lg', // Minimum height (decision 0034)
    'component.input.placeholder.textColor',
    'component.input.focus.borderColor',
    'component.input.focus.outline',
    'semantic.border.focusOffset',
    'component.input.hover.borderColor',
    'component.input.error.borderColor',
    'component.input.error.focus.borderColor',
    'component.input.error.hover.borderColor',
    'component.input.disabled.textColor',
    'component.input.disabled.backgroundColor',
    'component.input.disabled.borderColor',
    
    // Typography & spacing
    'semantic.typography.labelMedium',
    'semantic.color.text.default',
    'semantic.color.text.muted',
    'semantic.color.text.danger',
    'semantic.color.text.disabled',
    'semantic.space.1000',
    'semantic.fontWeight.bold',
    // Motion
    'semantic.motion.duration.moderate',
    'semantic.motion.easing.standard',
  ],
  
  examples: [
    {
      name: 'Basic Usage',
      description: 'A simple number input with label',
      code: `<NumberInput label="Quantity" />`,
      renderComponent: () => (
        <NumberInput label="Quantity" />
      ),
    },
    {
      name: 'With Min and Max',
      description: 'Number input constrained between minimum and maximum values',
      code: `<NumberInput 
  label="Age" 
  min={0} 
  max={120}
  helperText="Enter your age (0-120)"
/>`,
      renderComponent: () => (
        <NumberInput 
          label="Age" 
          min={0} 
          max={120}
          helperText="Enter your age (0-120)"
        />
      ),
    },
    {
      name: 'With Custom Step',
      description: 'Number input with custom increment/decrement step value',
      code: `<NumberInput 
  label="Price" 
  step={0.01} 
  min={0}
  placeholder="0.00"
  helperText="Step by $0.01"
/>`,
      renderComponent: () => (
        <NumberInput 
          label="Price" 
          step={0.01} 
          min={0}
          placeholder="0.00"
          helperText="Step by $0.01"
        />
      ),
    },
    {
      name: 'With Default Value',
      description: 'Number input with an initial default value',
      code: `<NumberInput 
  label="Quantity" 
  defaultValue={10}
  min={1}
  max={100}
/>`,
      renderComponent: () => (
        <NumberInput 
          label="Quantity" 
          defaultValue={10}
          min={1}
          max={100}
        />
      ),
    },
    {
      name: 'Error State',
      description: 'Number input showing validation error',
      code: `<NumberInput 
  label="Items" 
  error="Quantity must be between 1 and 10"
  required
/>`,
      renderComponent: () => (
        <NumberInput 
          label="Items" 
          error="Quantity must be between 1 and 10"
          required
        />
      ),
    },
    {
      name: 'Disabled State',
      description: 'Number input in disabled state',
      code: `<NumberInput 
  label="Locked Value" 
  defaultValue={42}
  disabled
/>`,
      renderComponent: () => (
        <NumberInput 
          label="Locked Value" 
          defaultValue={42}
          disabled
        />
      ),
    },
    {
      name: 'Large Step Increments',
      description: 'Number input with larger step values for quick adjustments',
      code: `<NumberInput 
  label="Budget" 
  step={100}
  min={0}
  max={10000}
  helperText="Adjust in $100 increments"
/>`,
      renderComponent: () => (
        <NumberInput 
          label="Budget" 
          step={100}
          min={0}
          max={10000}
          helperText="Adjust in $100 increments"
        />
      ),
    },
  ],
  
  accessibility: {
    notes: [
      'Uses semantic HTML with role="spinbutton" for proper screen reader identification',
      'All interactive elements meet WCAG 2.2 AA contrast requirements (4.5:1 minimum)',
      'Stepper buttons are minimum 24px height for adequate touch targets',
      'Full keyboard navigation support with Arrow Up/Down keys',
      'Error messages are announced to screen readers via role="alert" and aria-live="polite"',
      'Proper ARIA attributes: aria-valuemin, aria-valuemax, aria-valuenow, aria-invalid, aria-describedby',
      'Helper text and errors are programmatically associated with input via aria-describedby',
      'Required fields marked with aria-required and visual indicator',
      'Label properly associated with input via htmlFor/id relationship',
      'Stepper buttons have tabIndex={-1} to prevent tab order disruption',
      'Focus outline visible and meets 2px minimum thickness requirement',
    ],
    keyboardNavigation: 'Tab to focus input, Arrow Up to increment, Arrow Down to decrement, click stepper buttons for mouse/touch input. Stepper buttons are excluded from tab order.',
    screenReader: 'Announces label, current value, min/max constraints, required status, error messages, and helper text. Value changes are announced as user types or uses steppers.',
  },
  
  anatomy: {
    description: 'A number input consists of a label, text input field, stepper buttons, and optional helper text or error message',
    diagram: `
┌─────────────────────────────────────┐
│ Label (optional) *                  │
├─────────────────────────────────────┤
│ Input Container                     │
│ ┌───────────────────────┬─────────┐ │
│ │ Text Input            │ ┌─────┐ │ │
│ │                       │ │  ↑  │ │ │ Increment Button
│ │                       │ ├─────┤ │ │
│ │                       │ │  ↓  │ │ │ Decrement Button
│ │                       │ └─────┘ │ │
│ └───────────────────────┴─────────┘ │
├─────────────────────────────────────┤
│ Helper Text / Error (optional)      │
└─────────────────────────────────────┘
    `,
    parts: [
      {
        name: 'Label',
        description: 'Optional label text with required indicator if needed. Uses semantic typography token.',
        tokens: ['component.field.label.typography', 'component.field.label.color', 'component.field.label.colorDisabled', 'semantic.space.100', 'component.field.requiredIndicator.color'],
      },
      {
        name: 'Input Field',
        description: 'Text input using InputBase with type="text" and inputMode="decimal" for optimal mobile keyboard. Extra padding on right for stepper buttons.',
        tokens: [
          'component.input.default.font',
          'semantic.space.inset.lg',
          'semantic.size.control.lg', // Minimum height (decision 0034)
          'component.input.default.backgroundColor',
          'component.input.default.borderColor',
          'component.input.default.borderRadius',
          'semantic.radius.sm',
          'semantic.space.1000',
        ],
      },
      {
        name: 'Stepper Container',
        description: 'Absolute positioned container on right side of input holding increment/decrement buttons',
        tokens: ['semantic.space.200'],
      },
      {
        name: 'Stepper Buttons',
        description: 'IconButton components with arrowUp/arrowDown icons. Minimum 24px height each. Disabled when min/max constraints are reached.',
        tokens: [],
      },
      {
        name: 'Helper Text / Error',
        description: 'Optional helper text or error message below input. Error has role="alert" for screen reader announcements.',
        tokens: ['component.field.helperText.typography', 'component.field.helperText.color', 'component.field.helperText.colorError'],
      },
    ],
  },
}
