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
