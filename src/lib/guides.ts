// The docs site's guides (decision 0070), read from docs/guides/ while the site is built. Call
// these only in getStaticProps: they read files, and the parser never reaches the browser.
import { loadGuides } from '../../scripts/guides/guides.cjs'

export type GuideInline =
  | { type: 'text' | 'code'; text: string }
  | { type: 'strong' | 'em'; children: GuideInline[] }
  | { type: 'link'; href: string; children: GuideInline[] }
  | { type: 'example'; id: string; text: string }

export type GuideBlock =
  | { type: 'heading'; depth: number; id: string; text: string }
  | { type: 'paragraph'; children: GuideInline[] }
  | { type: 'code'; text: string }
  | { type: 'list'; ordered: boolean; items: GuideInline[][] }
  | { type: 'table'; header: GuideInline[][]; rows: GuideInline[][][] }
  | { type: 'example'; id: string; text: string; block: true }

export interface GuideSummary {
  name: string
  title: string
  description: string
}

export interface Guide extends GuideSummary {
  blocks: GuideBlock[]
}

const all = () => loadGuides(process.cwd()) as Guide[]

export function getGuideList(): GuideSummary[] {
  return all().map(({ name, title, description }) => ({ name, title, description }))
}

export function getGuide(name: string): Guide | undefined {
  const guide = all().find((g) => g.name === name)
  return guide && { name, title: guide.title, description: guide.description, blocks: guide.blocks }
}
