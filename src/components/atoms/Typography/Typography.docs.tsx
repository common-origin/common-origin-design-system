import { ComponentDocumentation } from '../../../lib/docgen/types'
import tokens from '@/styles/tokens.json'
import phoneTokens from '@/styles/tokens.screen-phone.json'
import { typographyGuide } from '../../../lib/docgen/typographyGuide'
import { Stack } from '../Stack'
import { Typography, type TypographyProps } from './Typography'

// Each style's size and line height, and its phone ones where they differ (decision 0069), read
// from the built tokens so this page can't drift from them
const px = (font: string) => {
  const [, size, line] = font.match(/ ([\d.]+)rem\/([\d.]+)rem /) ?? []
  return `${Number(size) * 16} / ${Number(line) * 16}px`
}
const styles: { variant: NonNullable<TypographyProps['variant']>; label: string; token: keyof typeof tokens.semantic.typography }[] = [
  { variant: 'display', label: 'Display - Largest heading', token: 'display' },
  { variant: 'h1', label: 'Heading 1 - Main page title', token: 'h1' },
  { variant: 'h2', label: 'Heading 2 - Section title', token: 'h2' },
  { variant: 'h3', label: 'Heading 3 - Subsection title', token: 'h3' },
  { variant: 'h4', label: 'Heading 4 - Minor heading', token: 'h4' },
  { variant: 'h5', label: 'Heading 5 - Small heading', token: 'h5' },
  { variant: 'h6', label: 'Heading 6 - Smallest heading', token: 'h6' },
  { variant: 'subtitle', label: 'Subtitle - Supporting text', token: 'subtitle' },
  { variant: 'body', label: 'Body text - Main content', token: 'body' },
  { variant: 'small', label: 'Small text - Fine print', token: 'small' },
  { variant: 'overline', label: 'Overline - Section labels', token: 'overline' },
  { variant: 'label', label: 'Label text - Form labels', token: 'labelMedium' },
  { variant: 'caption', label: 'Caption text - Image captions', token: 'caption' },
]
const sizes = styles.map(({ variant, label, token }) => {
  const desktop = px(tokens.semantic.typography[token])
  const phone = px(phoneTokens.semantic.typography[token])
  return { variant, label, size: phone === desktop ? `${desktop} at every width` : `${desktop}, or ${phone} on phones` }
})

/**
 * Typography component documentation
 * Demonstrates semantic text rendering with design tokens
 */
export const typographyDocs: ComponentDocumentation = {
  id: 'typography',
  name: 'Typography',
  description: 'Semantic text component with predefined styles and color variants using design tokens. Provides consistent typography hierarchy across the design system. WCAG 2.2 AA compliant with comprehensive accessibility testing.',
  category: 'Content',
  tier: 'Atom',
  whenToUse: "for every piece of text, with a text style and colour from the system, so headings and body text stay consistent.",
  whenNotToUse: "for code samples (use CodeBlock) or amounts (use MoneyDisplay); never set text sizes or colours by hand.",
  related: ["CodeBlock", "MoneyDisplay", "DateFormatter"],
  guides: [typographyGuide],
  layout: {
    margin: 'none',
    width: 'Headings and paragraphs fill their container; the small, overline and caption variants are inline and hug their text.',
    breakpoints: 'Below md (768px), display and h1 to h6 each drop one step on the type scale, when tokens.css is loaded. Every other variant keeps its size. Never set a smaller size for phones yourself.',
  },
  
  // Props extracted with full type safety from TypographyProps interface
  props: [
    {
      name: 'variant',
      type: 'TypographyVariant',
      required: false,
      default: 'body',
      description: 'Typography variant defining the semantic meaning and style. Options: display, h1-h6, subtitle, body, small, overline, caption, button1-button3, label. label renders labelMedium, and button1-button3 render labelLarge, labelMedium and labelSmall (decision 0062)'
    },
    {
      name: 'color',
      type: 'TypographyColor', 
      required: false,
      default: 'default',
      description: 'Color variant for the text. Options: default, emphasis, subdued, inverse, disabled, interactive, error, success, warning'
    },
    {
      name: 'children',
      type: 'React.ReactNode',
      required: true,
      description: 'Content to render - text or other React nodes'
    },
    {
      name: 'as',
      type: 'React.ElementType',
      required: false,
      description: 'HTML element to render as (overrides default semantic element). Defaults vary by variant: h1-h6 for headings, p for body/subtitle, span for others'
    },
    {
      name: 'data-testid',
      type: 'string',
      required: false,
      description: 'Data test id for testing purposes'
    }
  ],

  tokens: [
    // Typography variant tokens
    'semantic.typography.display',
    'semantic.typography.h1',
    'semantic.typography.h2', 
    'semantic.typography.h3',
    'semantic.typography.h4',
    'semantic.typography.h5',
    'semantic.typography.h6',
    'semantic.typography.subtitle',
    'semantic.typography.body',
    'semantic.typography.small',
    'semantic.typography.overline',
    'semantic.typography.caption',
    'semantic.typography.labelLarge',
    'semantic.typography.labelMedium',
    'semantic.typography.labelSmall',
    'semantic.letterSpacing.tight',
    'semantic.letterSpacing.normal',
    'semantic.letterSpacing.wide',
    // Color variant tokens
    'semantic.color.text.default',
    'semantic.color.text.muted',
    'semantic.color.text.inverse',
    'semantic.color.text.disabled',
    'semantic.color.text.accent',
    'semantic.color.text.danger',
    'semantic.color.text.success',
    'semantic.color.text.warning',
    // Letter spacing tokens
    'semantic.letterSpacing.tight', // Display and H1-H6
    'semantic.letterSpacing.normal', // Every other variant but overline
    'semantic.letterSpacing.wide' // Overline
  ],
  
  examples: [
    {
      name: 'Typography Hierarchy',
      description: 'Every variant, with its size and line height. On screens narrower than 768px, display and h1 to h6 each drop one step on the type scale, and every other variant keeps its size. It happens by itself when tokens.css is loaded (decision 0069).',
      code: `<Stack direction="column" gap="md">
${sizes.map(({ variant, label, size }) => `  <Typography variant="${variant}">${label}</Typography> {/* ${size} */}`).join('\n')}
</Stack>`,
      renderComponent: () => (
        <Stack direction="column" gap="md">
          {sizes.map(({ variant, label, size }) => (
            <Stack key={variant} direction="column" gap="xs">
              <Typography variant={variant}>{label}</Typography>
              <Typography variant="caption" color="subdued">{size}</Typography>
            </Stack>
          ))}
        </Stack>
      )
    },
    {
      name: 'Color Variants',
      description: 'Semantic color variations for different contexts',
      code: `<Typography color="default">Default text</Typography>
<Typography color="emphasis">Emphasis text</Typography>
<Typography color="subdued">Subdued text</Typography>
<Typography color="disabled">Disabled text</Typography>
<Typography color="interactive">Interactive text</Typography>
<Typography color="error">Error text</Typography>
<Typography color="success">Success text</Typography>
<Typography color="warning">Warning text</Typography>
`,
      renderComponent: () => (
        <Stack direction="column" gap="sm">
          <Typography color="default">Default text</Typography>
          <Typography color="emphasis">Emphasis text</Typography>
          <Typography color="subdued">Subdued text</Typography>
          <Typography color="disabled">Disabled text</Typography>
          <Typography color="interactive">Interactive text</Typography>
          <Typography color="error">Error text</Typography>
          <Typography color="success">Success text</Typography>
          <Typography color="warning">Warning text</Typography>
        </Stack>
      )
    },
    {
      name: 'Button Typography Variants',
      description: 'Typography variants designed for button components',
      code: `<Stack direction="column" gap="sm">
  <Typography variant="button1">Button Primary Text</Typography>
  <Typography variant="button2">Button Secondary Text</Typography>
  <Typography variant="button3">Button Small Text</Typography>
</Stack>`,
      renderComponent: () => (
        <Stack direction="column" gap="sm">
          <Typography variant="button1">Button Primary Text</Typography>
          <Typography variant="button2">Button Secondary Text</Typography>
          <Typography variant="button3">Button Small Text</Typography>
        </Stack>
      )
    },
    {
      name: 'Polymorphic Rendering',
      description: 'Using the "as" prop to render different HTML elements while maintaining visual styling',
      code: `<Stack direction="column" gap="sm">
  <Typography variant="h3" as="h1">H3 Style as H1 Element (for SEO)</Typography>
  <Typography variant="body" as="div">Body style as div container</Typography>
  <Typography variant="label" as="span">Label as inline span</Typography>
  <Typography variant="caption" as="figcaption">Caption as figure caption</Typography>
</Stack>`,
      renderComponent: () => (
        <Stack direction="column" gap="sm">
          <Typography variant="h3" as="h1">H3 Style as H1 Element (for SEO)</Typography>
          <Typography variant="body" as="div">Body style as div container</Typography>
          <Typography variant="label" as="span">Label as inline span</Typography>
          <Typography variant="caption" as="figcaption">Caption as figure caption</Typography>
        </Stack>
      )
    },
    {
      name: 'Real-world Usage Examples',
      description: 'Common patterns showing proper semantic hierarchy and accessibility',
      code: `<Stack direction="column" gap="lg">
  {/* Article header */}
  <Stack direction="column" gap="sm">
    <Typography variant="overline" color="subdued">DESIGN SYSTEM</Typography>
    <Typography variant="h1">Typography Component Guide</Typography>
    <Typography variant="subtitle" color="subdued">Learn how to use typography effectively in your designs</Typography>
  </Stack>
  
  {/* Article content */}
  <Stack direction="column" gap="md">
    <Typography variant="h2">Getting Started</Typography>
    <Typography variant="body">
      The Typography component provides consistent text rendering across your application
      with semantic HTML elements and design token integration.
    </Typography>
    
    <Typography variant="h3">Best Practices</Typography>
    <Typography variant="body">
      Always use semantic variants for proper document structure and accessibility.
    </Typography>
    <Typography variant="small" color="subdued">
      Last updated: December 2024
    </Typography>
  </Stack>
</Stack>`,
      renderComponent: () => (
        <Stack direction="column" gap="lg">
          {/* Article header */}
          <Stack direction="column" gap="sm">
            <Typography variant="overline" color="subdued">DESIGN SYSTEM</Typography>
            <Typography variant="h1">Typography Component Guide</Typography>
            <Typography variant="subtitle" color="subdued">Learn how to use typography effectively in your designs</Typography>
          </Stack>
          
          {/* Article content */}
          <Stack direction="column" gap="md">
            <Typography variant="h2">Getting Started</Typography>
            <Typography variant="body">
              The Typography component provides consistent text rendering across your application
              with semantic HTML elements and design token integration.
            </Typography>
            
            <Typography variant="h3">Best Practices</Typography>
            <Typography variant="body">
              Always use semantic variants for proper document structure and accessibility.
            </Typography>
            <Typography variant="small" color="subdued">
              Last updated: December 2024
            </Typography>
          </Stack>
        </Stack>
      )
    }
  ],
  
  accessibility: {
    notes: [
      'Semantic HTML Elements: Uses proper heading hierarchy (h1-h6), paragraph tags for body text, and spans for inline content',
      'Heading Structure: Display and h1-h6 variants automatically map to semantic heading elements for proper document outline',
      'Polymorphic Support: "as" prop allows visual style separation from semantic meaning (e.g., h3 style as h1 element)',
      'Color Contrast: All 9 color variants (default, emphasis, subdued, inverse, disabled, interactive, error, success, warning) meet WCAG AA contrast ratios',
      'Screen Reader Support: Content announced with appropriate semantic context based on HTML element',
      'Document Outline: Proper heading hierarchy helps screen readers navigate page structure effectively',
      'Focus Management: Non-interactive component - no focus management required',
      'Text Scaling: Typography responds to browser text scaling up to 200% as required by WCAG 2.2',
      'High Contrast Mode: All text colors work with system high contrast modes',
      'Automated Testing: Comprehensive jest-axe testing ensures ongoing accessibility compliance across all variants'
    ],
    keyboardNavigation: 'Not interactive - no keyboard navigation required or supported',
    screenReader: 'Content announced with semantic context: headings as navigational landmarks, body text as readable content, spans as inline text',
    colorContrast: 'All color variants exceed WCAG AA requirements (4.5:1 for normal text, 3:1 for large text). Tested against both light and dark backgrounds.',
    focusManagement: 'Not applicable - Typography is a non-interactive presentation component'
  },
  
  notes: [
    'Semantic First: Always choose variants based on semantic meaning (h1 for main title, h2 for sections, body for content)',
    'Heading Hierarchy: Only use one h1 per page, follow logical heading order (h1 → h2 → h3, never skip levels)',
    'Polymorphic Usage: Use "as" prop when visual style needs to differ from semantic meaning (e.g., h3 style as h1 for SEO)',
    'Color Semantics: Color variants carry meaning - use "error" for error states, "success" for confirmations, "subdued" for secondary info',
    'Label Variants: label, button1, button2 and button3 render the label family (labelMedium, labelLarge, labelMedium, labelSmall), the medium-weight styles for short UI text (decision 0062)',
    'Design Tokens: All styles derive from semantic typography tokens ensuring consistency across the design system',
    'Default Elements: Component automatically selects appropriate HTML elements: h1-h6 for headings, p for body/subtitle, span for inline text',
    'Line Height: Each variant takes the line height in its typography token',
    'Tracking and Case: Each variant writes its style through textStyle(), which carries its tracking and case: headings share one tighter tracking, a share of the text size, overline is uppercase with wide tracking, and every other style, caption included, is in sentence case (decision 0062)',
    'Responsive Design: Below md (768px), display and h1 to h6 each drop one step on the type scale, through tokens.css; without it, they keep their desktop size. Sizes are in rem, so they follow the browser\'s text size too (decision 0069)'
  ]
  
}
