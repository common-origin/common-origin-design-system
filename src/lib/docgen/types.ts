import { ReactNode } from 'react'
import type { ComponentGroup } from '../componentGroups'

// Docs-site groups, by purpose (decision 0057), in sidebar order
export type { ComponentGroup }

export interface PropInfo {
  name: string
  type: string
  default?: string
  required: boolean
  description?: string
}

export interface ComponentExample {
  name: string
  description?: string
  code: string
  component?: ReactNode // to be removed later
  renderComponent?: () => ReactNode
}

export interface AccessibilityInfo {
  notes: string[]
  keyboardNavigation?: string
  screenReader?: string
  colorContrast?: string
  focusManagement?: string
}

export interface AnatomyPart {
  name: string
  description: string
  tokens?: string[]
}

export interface AnatomyInfo {
  description: string
  diagram?: string
  parts: AnatomyPart[]
}

/** The atomic tier: the component's folder in src/components (decision 0052) */
export type ComponentTier = 'Atom' | 'Molecule' | 'Organism' | 'Layout'

/** How a component sits in a layout (#453) */
export interface LayoutInfo {
  /**
   * Its outer margin. `none`: it has none, so space it with Stack's gap or its parent's padding.
   * `centred`: it centres itself with auto side margins. Otherwise, a sentence saying what it is.
   */
  margin: 'none' | 'centred' | (string & {})
  /**
   * Its width. `fills`: as wide as its container. `hugs`: as wide as its content. Otherwise, a
   * sentence: a fixed or capped width, or an overlay that isn't in the layout.
   */
  width: 'fills' | 'hugs' | (string & {})
  /** How it changes at the breakpoints, naming each one. Leave it out when it doesn't change */
  breakpoints?: string
}

export interface ComponentDocumentation {
  id: string
  name: string
  description: string
  /** The docs-site group: what the component is for (decision 0057) */
  category: ComponentGroup
  /** How the component is built, matching its folder in src/components */
  tier: ComponentTier
  parentId?: string
  /** The exported component whose props this page lists, when it isn't `name` (GridSystem lists Grid's) */
  component?: string

  // Agent guidance (decision 0066), in the component manifest and on the docs page
  /** One or two sentences: the job this component does, finishing "Use it…" (to show, for, when…) */
  whenToUse: string
  /** One or two sentences: where it's the wrong choice, naming the component to use instead */
  whenNotToUse: string
  /** Names of related components with docs pages: alternatives, parts and common companions */
  related: string[]
  /**
   * How it sits in a layout, so an agent needn't read the built code to find out (#453). The
   * component manifest test checks the keyword values against the rendered component.
   */
  layout: LayoutInfo
  
  // Written by hand; nothing is extracted from the source
  props?: PropInfo[]
  
  // Curated content
  tokens: string[]
  examples: ComponentExample[]
  
  // Optional extended documentation
  accessibility?: AccessibilityInfo
  anatomy?: AnatomyInfo
  notes?: string[]
  // Docs-site guides that cover this component alongside others, linked from its page
  guides?: { label: string; href: string }[]
  deprecatedProps?: string[]
  migrationGuide?: string
  
  // Meta information
  version?: string
  lastModified?: Date
  filePath?: string
}
