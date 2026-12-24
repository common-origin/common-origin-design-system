import { ComponentDocumentation } from '../../../lib/docgen/types'
import { tokenPaths } from '../../../lib/docgen/tokenPaths'
import { Box } from './Box'
import { Typography } from '../Typography'
import { Stack } from '../Stack'

export const boxDocs: ComponentDocumentation = {
  id: 'box',
  name: 'Box',
  description: 'Comprehensive utility component providing low-level styling primitives. Supports flexbox layout, spacing, positioning, borders, and more using design tokens. WCAG 2.2 AA compliant with comprehensive accessibility testing.',
  category: 'Layout',
  tier: 'Atom',
  whenToUse: "as a low-level container when a layout needs a token-based property that Stack, Grid or Container don't offer, such as a border, background, position or individual margin.",
  whenNotToUse: "for a row or column of items with a gap (use Stack), a page width (use Container) or columns (use GridSystem); reach for those first.",
  related: ["Stack", "Container", "GridSystem"],
  layout: {
    margin: 'None by default. Its margin props (m, mx, my, mt, mr, mb, ml) add one.',
    width: 'As a block it fills its container; its display, width, minWidth and maxWidth props change that.',
  },
  
  // Props extracted with full type safety from BoxProps interface
  props: [
    // Display & Layout
    {
      name: 'display',
      type: "'block' | 'inline' | 'inline-block' | 'flex' | 'inline-flex' | 'none'",
      required: false,
      description: 'CSS display property'
    },
    {
      name: 'flexDirection',
      type: "'row' | 'column' | 'row-reverse' | 'column-reverse'",
      required: false,
      description: 'Flex direction when display is flex'
    },
    {
      name: 'justifyContent',
      type: "'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around' | 'space-evenly'",
      required: false,
      description: 'Main axis alignment for flex layouts'
    },
    {
      name: 'alignItems',
      type: "'flex-start' | 'flex-end' | 'center' | 'stretch' | 'baseline'",
      required: false,
      description: 'Cross axis alignment for flex layouts'
    },
    {
      name: 'flexWrap',
      type: "'nowrap' | 'wrap' | 'wrap-reverse'",
      required: false,
      description: 'Flex wrap behavior'
    },
    {
      name: 'gap',
      type: "BoxSpace: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' … '11xl' | 'auto'",
      required: false,
      description: 'Gap between flex/grid children using layout tokens'
    },
    
    // Margin spacing
    {
      name: 'm',
      type: "BoxSpace: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' … '11xl' | 'auto'",
      required: false,
      description: 'Margin on all sides using layout spacing tokens'
    },
    {
      name: 'mt',
      type: "BoxSpace: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' … '11xl' | 'auto'",
      required: false,
      description: 'Margin top using layout spacing tokens'
    },
    {
      name: 'mr',
      type: "BoxSpace: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' … '11xl' | 'auto'",
      required: false,
      description: 'Margin right using layout spacing tokens'
    },
    {
      name: 'mb',
      type: "BoxSpace: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' … '11xl' | 'auto'",
      required: false,
      description: 'Margin bottom using layout spacing tokens'
    },
    {
      name: 'ml',
      type: "BoxSpace: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' … '11xl' | 'auto'",
      required: false,
      description: 'Margin left using layout spacing tokens'
    },
    {
      name: 'mx',
      type: "BoxSpace: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' … '11xl' | 'auto'",
      required: false,
      description: 'Margin horizontal (left & right) using layout spacing tokens'
    },
    {
      name: 'my',
      type: "BoxSpace: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' … '11xl' | 'auto'",
      required: false,
      description: 'Margin vertical (top & bottom) using layout spacing tokens'
    },
    
    // Padding spacing
    {
      name: 'p',
      type: "BoxSpace: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' … '11xl' | 'auto'",
      required: false,
      description: 'Padding on all sides using layout spacing tokens'
    },
    {
      name: 'pt',
      type: "BoxSpace: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' … '11xl' | 'auto'",
      required: false,
      description: 'Padding top using layout spacing tokens'
    },
    {
      name: 'pr',
      type: "BoxSpace: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' … '11xl' | 'auto'",
      required: false,
      description: 'Padding right using layout spacing tokens'
    },
    {
      name: 'pb',
      type: "BoxSpace: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' … '11xl' | 'auto'",
      required: false,
      description: 'Padding bottom using layout spacing tokens'
    },
    {
      name: 'pl',
      type: "BoxSpace: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' … '11xl' | 'auto'",
      required: false,
      description: 'Padding left using layout spacing tokens'
    },
    {
      name: 'px',
      type: "BoxSpace: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' … '11xl' | 'auto'",
      required: false,
      description: 'Padding horizontal (left & right) using layout spacing tokens'
    },
    {
      name: 'py',
      type: "BoxSpace: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' … '11xl' | 'auto'",
      required: false,
      description: 'Padding vertical (top & bottom) using layout spacing tokens'
    },
    
    // Size
    {
      name: 'width',
      type: 'string',
      required: false,
      description: 'CSS width property'
    },
    {
      name: 'height',
      type: 'string',
      required: false,
      description: 'CSS height property'
    },
    {
      name: 'maxWidth',
      type: 'string',
      required: false,
      description: 'CSS max-width property'
    },
    {
      name: 'maxHeight',
      type: 'string',
      required: false,
      description: 'CSS max-height property'
    },
    {
      name: 'minWidth',
      type: 'string',
      required: false,
      description: 'CSS min-width property'
    },
    {
      name: 'minHeight',
      type: 'string',
      required: false,
      description: 'CSS min-height property'
    },
    
    // Position
    {
      name: 'position',
      type: "'static' | 'relative' | 'absolute' | 'fixed' | 'sticky'",
      required: false,
      description: 'CSS position property'
    },
    {
      name: 'top',
      type: 'string',
      required: false,
      description: 'CSS top property for positioned elements'
    },
    {
      name: 'right',
      type: 'string',
      required: false,
      description: 'CSS right property for positioned elements'
    },
    {
      name: 'bottom',
      type: 'string',
      required: false,
      description: 'CSS bottom property for positioned elements'
    },
    {
      name: 'left',
      type: 'string',
      required: false,
      description: 'CSS left property for positioned elements'
    },
    
    // Borders
    {
      name: 'borderRadius',
      type: "BoxRadius: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | 'circle'",
      required: false,
      description: 'Border radius using design tokens'
    },
    {
      name: 'border',
      type: 'keyof typeof tokens.semantic.color.border',
      required: false,
      description: 'Border using semantic border color tokens'
    },
    {
      name: 'borderTop',
      type: 'keyof typeof tokens.semantic.color.border',
      required: false,
      description: 'Top border using semantic border color tokens'
    },
    {
      name: 'borderRight',
      type: 'keyof typeof tokens.semantic.color.border',
      required: false,
      description: 'Right border using semantic border color tokens'
    },
    {
      name: 'borderBottom',
      type: 'keyof typeof tokens.semantic.color.border',
      required: false,
      description: 'Bottom border using semantic border color tokens'
    },
    {
      name: 'borderLeft',
      type: 'keyof typeof tokens.semantic.color.border',
      required: false,
      description: 'Left border using semantic border color tokens'
    },
    
    // Background & Color
    {
      name: 'bg',
      type: 'BoxBackground',
      required: false,
      description: 'Background colour as a semantic token path: surface.base (the page), surface.raised (cards), surface.overlay (floating layers such as menus and dialogs), surface.scrim, or a color.fill.* fill such as color.fill.muted. The old keys (default, subtle, surface and the rest of semantic.color.background) were removed in 3.0.'
    },
    {
      name: 'color',
      type: 'keyof typeof tokens.semantic.color.text',
      required: false,
      description: 'Text color using semantic text color tokens'
    },
    
    // Elevation, cursor and motion
    {
      name: 'shadow',
      type: 'keyof typeof tokens.semantic.elevation',
      required: false,
      description: 'Box shadow using a semantic elevation token: none, raised, floating, overlay, sticky or inset'
    },
    {
      name: 'hoverShadow',
      type: 'keyof typeof tokens.semantic.elevation',
      required: false,
      description: 'Elevation token applied on hover: none, raised, floating, overlay, sticky or inset'
    },
    {
      name: 'hoverTransform',
      type: 'string',
      required: false,
      description: 'CSS transform applied on hover. Keep movement subtle and pair it with transition (P6)'
    },
    {
      name: 'transition',
      type: 'string',
      required: false,
      description: 'CSS transition. Build it from semantic.motion duration and easing tokens rather than literal values'
    },
    {
      name: 'cursor',
      type: "'auto' | 'default' | 'pointer' | 'wait' | 'text' | 'move' | 'help' | 'not-allowed'",
      required: false,
      description: 'CSS cursor property'
    },
    
    // Overflow
    {
      name: 'overflow',
      type: "'visible' | 'hidden' | 'scroll' | 'auto'",
      required: false,
      description: 'CSS overflow property'
    },
    {
      name: 'overflowX',
      type: "'visible' | 'hidden' | 'scroll' | 'auto'",
      required: false,
      description: 'CSS overflow-x property'
    },
    {
      name: 'overflowY',
      type: "'visible' | 'hidden' | 'scroll' | 'auto'",
      required: false,
      description: 'CSS overflow-y property'
    },
    
    // Polymorphic & Standard
    {
      name: 'as',
      type: 'React.ElementType',
      required: false,
      description: 'HTML element to render as (polymorphic component)'
    },
    {
      name: 'children',
      type: 'React.ReactNode',
      required: false,
      description: 'Content to render inside the box'
    },
    {
      name: 'id',
      type: 'string',
      required: false,
      description: 'HTML id attribute'
    },
    {
      name: 'style',
      type: 'React.CSSProperties',
      required: false,
      description: 'Inline CSS styles object'
    },
    {
      name: 'data-testid',
      type: 'string',
      required: false,
      description: 'Data test id for testing'
    },
    
    // Interaction (only when Box is made interactive)
    {
      name: 'onClick',
      type: '(event: React.MouseEvent) => void',
      required: false,
      description: 'Click handler. Prefer a Button or Link; if Box must be clickable, render it as a native interactive element with as, or also set role, tabIndex and onKeyDown'
    },
    {
      name: 'onKeyDown',
      type: '(event: React.KeyboardEvent) => void',
      required: false,
      description: 'Key handler, needed for keyboard support when onClick is set on a non-interactive element'
    },
    {
      name: 'tabIndex',
      type: 'number',
      required: false,
      description: 'Tab order. Use 0 to make an interactive Box focusable'
    },
    {
      name: 'role',
      type: 'string',
      required: false,
      description: 'ARIA role, for example "button" when Box is made interactive'
    },
    {
      name: 'aria-label',
      type: 'string',
      required: false,
      description: 'Accessible name. Only use it with a role that supports naming'
    }
  ],

  tokens: [
    'semantic.border.focusOffset',
    'semantic.border.width.thick',
    'semantic.border.width.thin',
    // Box's spacing and radius names map to space and radius steps; its colour props accept any
    // token in these groups
    ...tokenPaths('semantic.space').filter((path) => !path.startsWith('semantic.space.inset.')),
    'semantic.spacing.layout.auto',
    ...tokenPaths('semantic.surface'),
    ...tokenPaths('semantic.color.fill'),
    ...tokenPaths('semantic.color.text'),
    ...tokenPaths('semantic.color.border'),
    ...tokenPaths('semantic.radius'),
    'semantic.elevation.none',
    'semantic.elevation.raised',
    'semantic.elevation.floating',
    'semantic.elevation.overlay',
    'semantic.elevation.sticky',
    'semantic.elevation.inset'
  ],

  examples: [
    {
      name: 'Flexbox Layout',
      description: 'Using Box for flexible layouts with gap and alignment',
      code: `<Box display="flex" flexDirection="column" gap="md" p="lg" bg="surface.raised">
  <Typography variant="h3">Flex Column Layout</Typography>
  <Box display="flex" justifyContent="space-between" alignItems="center" p="sm" bg="surface.base" borderRadius="sm">
    <Typography>Left content</Typography>
    <Typography>Right content</Typography>
  </Box>
  <Box display="flex" gap="sm">
    <Box p="sm" bg="color.fill.emphasis" color="inverse" borderRadius="xs" flex="1">Box 1</Box>
    <Box p="sm" bg="color.fill.emphasis" color="inverse" borderRadius="xs" flex="1">Box 2</Box>
  </Box>
</Box>`,
      renderComponent: () => (
        <Box display="flex" flexDirection="column" gap="md" p="lg" bg="color.fill.muted" border="default" borderRadius="sm">
          <Typography variant="h3">Flex Column Layout</Typography>
          <Box display="flex" justifyContent="space-between" alignItems="center" bg="color.fill.muted" border="default" p="md" borderRadius="sm">
            <Typography>Left content</Typography>
            <Typography>Right content</Typography>
          </Box>
          <Box display="flex" gap="sm" bg="color.fill.muted" border="default" p="md" borderRadius="sm">
            <Box p="sm" bg="surface.base" border="default" borderRadius="sm" style={{flex: 1}}><Typography>Box 1</Typography></Box>
            <Box p="sm" bg="surface.base" border="default" borderRadius="sm" style={{flex: 1}}><Typography>Box 2</Typography></Box>
          </Box>
        </Box>
      )
    },
    {
      name: 'Spacing System',
      description: 'Demonstrating margin and padding using design tokens',
      code: `<Box>
  <Box mb="lg" p="md" bg="surface.raised" borderRadius="sm">
    <Typography>Medium padding, large bottom margin</Typography>
  </Box>
  <Box mx="auto" px="xl" py="sm" bg="surface.base" borderRadius="md" maxWidth="400px">
    <Typography>Centered with horizontal auto margin, custom padding</Typography>
  </Box>
</Box>`,
      renderComponent: () => (
        <Box>
          <Box mb="lg" p="md" bg="surface.raised" borderRadius="sm" border="default">
            <Typography>Medium padding, large bottom margin</Typography>
          </Box>
          <Box mx="auto" px="xl" py="sm" bg="surface.base" borderRadius="md" border="default" maxWidth="400px">
            <Typography>Centered with horizontal auto margin, custom padding</Typography>
          </Box>
        </Box>
      )
    },
    {
      name: 'Borders and Colors',
      description: 'Using border and background color tokens',
      code: `<Stack direction="row" gap="md">
  <Box p="md" border="default" borderRadius="sm" bg="surface.base">
    <Typography>Default border</Typography>
  </Box>
  <Box p="md" border="default" borderRadius="md" bg="surface.raised">
    <Typography>Strong border</Typography>
  </Box>
  <Box p="md" borderTop="default" borderRadius="xs" bg="color.fill.emphasis" color="inverse">
    <Typography>Top border only</Typography>
  </Box>
</Stack>`,
      renderComponent: () => (
        <Stack direction="row" gap="md">
          <Box p="md" border="default" borderRadius="sm" bg="surface.base">
            <Typography>Default border</Typography>
          </Box>
          <Box p="md" border="default" borderRadius="md" bg="surface.raised">
            <Typography>Strong border</Typography>
          </Box>
          <Box p="md" borderTop="default" borderRadius="xs" bg="surface.base">
            <Typography>Top border only</Typography>
          </Box>
          <Box p="md" borderRadius="sm" bg="color.fill.accent">
            <Typography color="inverse">Info background</Typography>
          </Box>
          <Box p="md" borderRadius="sm" bg="color.fill.accent-muted">
            <Typography>Info surface background</Typography>
          </Box>
          <Box p="md" borderRadius="sm" bg="color.fill.inverse">
            <Typography color="inverse">Inverse background</Typography>
          </Box>
        </Stack>
      )
    }
  ],

  accessibility: {
    notes: [
      'Semantic HTML element based on "as" prop (default div)',
      'Does not interfere with content accessibility',
      'Color combinations maintain sufficient contrast when using semantic tokens',
      'Focus behavior inherited from child content',
      'Supports polymorphic rendering for semantic elements',
      'WCAG 2.2 AA compliant with comprehensive accessibility testing',
      'Layout component that enhances rather than hinders accessibility',
      'Automated jest-axe testing ensures ongoing accessibility compliance'
    ],
    keyboardNavigation: 'Inherited from child components',
    screenReader: 'Transparent to screen readers unless semantic element used',
    focusManagement: 'Does not trap or manage focus'
  },

  notes: [
    'Primary utility component for layout and styling primitives',
    'All spacing props use design tokens for system consistency',
    'Flexbox props work together for complete layout control',
    'Color and border props integrate with semantic token system',
    'Use "as" prop for semantic HTML elements when appropriate',
    'Combine with other layout components for complex designs',
    'Prefer higher-level components (Stack, Container) when possible'
  ]
}
