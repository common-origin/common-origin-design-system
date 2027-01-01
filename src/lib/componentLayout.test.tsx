/**
 * Each component's `layout` in its docs (#453) is what agents read instead of the built code, so
 * it has to be true. This renders each component's first docs example and checks the keyword
 * values against the element it renders, and checks `breakpoints` against its source.
 */
import fs from 'fs'
import path from 'path'
import { render } from '@testing-library/react'
import { componentDocs } from './componentsData'
import type { ComponentDocumentation } from './docgen/types'

const docs = componentDocs as unknown as ComponentDocumentation[]
const exportOf = (doc: ComponentDocumentation) => doc.component || doc.name

// Overlays render nothing in the layout until they open, and their examples start closed
const NOT_IN_LAYOUT = new Set(['Modal', 'Sheet', 'ActionSheet'])
// Files that hold several components, so a breakpoint in the file needn't be in each of them
const SHARED_FILES = new Set(['GridSystem.tsx'])
// Typography changes with the screen through tokens.css, not a query of its own (decision 0069)
const CHANGES_IN_TOKENS = new Set(['Typography'])

beforeAll(() => {
  window.matchMedia =
    window.matchMedia ||
    ((query: string) =>
      ({ matches: false, media: query, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false }) as unknown as MediaQueryList)
  const w = window as unknown as Record<string, unknown>
  w.ResizeObserver = w.ResizeObserver || class { observe() {} unobserve() {} disconnect() {} }
})

type Fiber = { type: unknown; child: Fiber | null; sibling: Fiber | null; stateNode: unknown }
const nameOf = (type: unknown): string | undefined => {
  if (!type || typeof type === 'string') return undefined
  const t = type as { displayName?: string; name?: string; render?: { displayName?: string; name?: string }; type?: unknown }
  return t.displayName || t.name || t.render?.displayName || t.render?.name || nameOf(t.type)
}
function findFiber(fiber: Fiber | null, name: string): Fiber | null {
  for (let f = fiber; f; f = f.sibling) {
    if (nameOf(f.type) === name) return f
    const found = findFiber(f.child, name)
    if (found) return found
  }
  return null
}
// The first element the component renders
function rootElement(container: HTMLElement, name: string): HTMLElement | null {
  const key = Object.keys(container).find(k => k.startsWith('__reactContainer$'))
  const root = key && (container as unknown as Record<string, { stateNode: { current: Fiber } }>)[key]
  const fiber = root ? findFiber(root.stateNode.current.child, name) : null
  for (let f = fiber?.child ?? null; f; f = f.child) if (typeof f.type === 'string') return f.stateNode as HTMLElement
  return null
}

const sources = (() => {
  const files: string[] = []
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(file)
      else if (/\.tsx$/.test(entry.name) && !/\.(test|docs)\.tsx$/.test(entry.name)) files.push(file)
    }
  }
  walk(path.join(__dirname, '../components'))
  return files.map(file => ({ file, text: fs.readFileSync(file, 'utf8') }))
})()
const sourceOf = (name: string) => sources.find(s => new RegExp(`export (const|function) ${name}\\b`).test(s.text))
const WIDTH_QUERY = /\$\{media(\.|\[)|@media \((min|max)-width/

const inLayout = docs.filter(doc => !NOT_IN_LAYOUT.has(doc.name) && doc.examples.length)

describe('component layout docs', () => {
  it('every component has its layout', () => {
    expect(docs.filter(doc => !doc.layout?.margin || !doc.layout?.width).map(doc => doc.name)).toEqual([])
  })

  it.each(inLayout.map(doc => [doc.name, doc] as const))('%s renders the margin and width its docs give', (_, doc) => {
    const { margin, width } = doc.layout
    if (!['none', 'centred', 'fills', 'hugs'].includes(margin) && !['fills', 'hugs'].includes(width)) return
    const example = doc.examples[0]
    const { container } = render(<>{example.renderComponent ? example.renderComponent() : example.component}</>)
    const element = rootElement(container, exportOf(doc))
    if (!element) throw new Error(`${doc.name}: its first example doesn't render it`)
    const style = getComputedStyle(element)
    const zero = (value: string) => value === '' || value === '0' || value === '0px'

    if (margin === 'none') {
      expect([style.marginTop, style.marginRight, style.marginBottom, style.marginLeft].every(zero)).toBe(true)
    }
    if (margin === 'centred') {
      expect([style.marginLeft, style.marginRight]).toEqual(['auto', 'auto'])
      expect([style.marginTop, style.marginBottom].every(zero)).toBe(true)
    }
    // jsdom has no layout, so this reads what the CSS asks for: a 100% width, or a block-level
    // box with no width or maximum width of its own
    const inline = style.display.startsWith('inline') || (style.display === '' && ['SPAN', 'TIME', 'A'].includes(element.tagName))
    if (width === 'fills') {
      const blockLevel = !inline && style.display !== 'contents' && !style.width && !style.maxWidth
      expect(style.width === '100%' || blockLevel).toBe(true)
    }
    if (width === 'hugs') {
      expect(inline || style.width === 'fit-content').toBe(true)
    }
  })

  it.each(docs.map(doc => [doc.name, doc] as const))('%s names breakpoints only if its source has them', (_, doc) => {
    const source = sourceOf(exportOf(doc))
    if (!source) throw new Error(`${doc.name}: no source file exports ${exportOf(doc)}`)
    const has = WIDTH_QUERY.test(source.text) || CHANGES_IN_TOKENS.has(doc.name)
    if (doc.layout.breakpoints) expect(has).toBe(true)
    else if (!SHARED_FILES.has(path.basename(source.file))) expect(has).toBe(false)
  })
})
