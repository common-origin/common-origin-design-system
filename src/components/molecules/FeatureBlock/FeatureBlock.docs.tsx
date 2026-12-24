
import { ComponentDocumentation } from '../../../lib/docgen/types'
import { FeatureBlock } from './FeatureBlock'

export const featureBlockDocs: ComponentDocumentation = {
  id: 'featureblock',
  name: 'FeatureBlock',
  description: 'Displays a feature block with title, excerpt, labels, and cover image.',
  category: 'Content',
  tier: 'Molecule',
  whenToUse: "for a large editorial block featuring one piece of content: a cover image, title, excerpt and labels.",
  whenNotToUse: "for a grid of items (use CardLarge or CardSmall in a ResponsiveGrid).",
  related: ["CardLarge", "CardSmall"],
  layout: {
    margin: 'none',
    width: 'fills',
    breakpoints: 'From md up, it lays out on a 12-column grid. From lg up, its two parts sit side by side with a wider gap, and its text gets more padding at xl.',
  },
  props: [
    {
      name: 'title',
      type: 'string',
      required: true,
      description: 'Title of the feature block'
    },
    {
      name: 'excerpt',
      type: 'string',
      required: true,
      description: 'Short description or excerpt of the feature'
    },
    {
      name: 'labels',
      type: 'string[]',
      required: true,
      description: 'Array of labels for categorization'
    },
    {
      name: 'coverImage',
      type: 'string',
      required: true,
      description: 'URL of the cover image for the feature block'
    },
    {
      name: 'date',
      type: 'string',
      required: true,
      description: 'Publication date of the feature'
    },
    {
      name: 'onReadMore',
      type: '() => void',
      required: false,
      description: 'Callback function when Read More button is clicked'
    },
    {
      name: 'readMoreHref',
      type: 'string',
      required: false,
      description: 'URL for Read More button when used as a link'
    },
    {
      name: 'readMoreText',
      type: 'string',
      required: false,
      description: 'Custom text for the Read More button (defaults to "Read more")'
    },
    {
      name: 'data-testid',
      type: 'string',
      required: false,
      default: 'undefined',
      description: 'Test identifier for automated testing, applied to the root element'
    }
  ],

  tokens: [
    'semantic.surface.raised',
    'semantic.border.default',
    'semantic.radius.2xl',
    'semantic.space.400',
    'semantic.space.600',
    'semantic.space.800',
    'semantic.space.1200',
    'semantic.space.2400',
    'semantic.breakpoint.md',
    'semantic.breakpoint.lg',
    'semantic.breakpoint.xl',
    'semantic.typography.h3', // Title
    'semantic.typography.small', // Excerpt
  ],

  examples: [
    {
      name: 'Basic Feature Block',
      description: 'Displays a feature block with title, excerpt, labels, and cover image.',
      code: `<FeatureBlock
title="Sample Feature"
excerpt="This is a sample feature excerpt."    
  labels={['UI', 'UX']}
  coverImage="/assets/art/art-1.jpg"
  date="2025-07-24"
  onReadMore={() => alert('Read more clicked!')}
/>`,
      renderComponent: () => (
        <FeatureBlock
          title="Sample Feature"
          excerpt="This is a sample feature excerpt."
          labels={['UI', 'UX']}
          coverImage="/assets/art/art-1.jpg"
          date="2025-07-24"
          onReadMore={() => alert('Read more clicked!')}
        />
      )
    },
    {
      name: 'Feature Block with Multiple Labels',
      description: 'Shows how to use multiple labels in the feature block.',
      code: `<FeatureBlock
  title="Advanced Feature"
  excerpt="An advanced feature example with multiple labels."
  labels={['Accessibility', 'Responsive', 'Modern']}
  coverImage="/assets/art/art-desire-path_1.jpg"
  date="2025-08-01"
  readMoreHref="/features/advanced-feature"
/>`,
      renderComponent: () => (
        <FeatureBlock
          title="Advanced Feature"
          excerpt="An advanced feature example with multiple labels."
          labels={['Accessibility', 'Responsive', 'Modern']}
          coverImage="/assets/art/art-desire-path_1.jpg"
          date="2025-08-01"
          readMoreHref="/features/advanced-feature"
        />
      )
    },
    {
      name: 'Feature Block with Custom Read More Text',
      description: 'Shows how to customize the Read More button text.',
      code: `<FeatureBlock
  title="Explore This Feature"
  excerpt="A feature that invites exploration with custom button text."
  labels={['Interactive', 'Experimental']}
  coverImage="/assets/art/art-fabric_2.jpg"
  date="2025-08-15"
  readMoreHref="/features/explore-feature"
  readMoreText="Explore Now"
/>`,
      renderComponent: () => (
        <FeatureBlock
          title="Explore This Feature"
          excerpt="A feature that invites exploration with custom button text."
          labels={['Interactive', 'Experimental']}
          coverImage="/assets/art/art-fabric_2.jpg"
          date="2025-08-15"
          readMoreHref="/features/explore-feature"
          readMoreText="Explore Now"
        />
      )
    }
  ]
}
