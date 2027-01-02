/**
 * @jest-environment node
 */
// Guides (decision 0070): one Markdown source for the docs site and for agents, and a check that
// flags code that changed without the guide describing it.
import fs from 'fs'
import path from 'path'
import { guideExamples } from '../page-components/guideExamples'
import { componentDocs } from './componentsData'
import { darkModeGuide } from './docgen/darkModeGuide'

/* eslint-disable @typescript-eslint/no-require-imports -- the guide scripts are CommonJS run by Node */
const { agentFiles, buildGuide, examplesIn, loadGuides, loadSystem } = require('../../scripts/guides/guides.cjs')
const { findProblems } = require('../../scripts/guides/verify-guides.cjs')
/* eslint-enable @typescript-eslint/no-require-imports */

const root = path.join(__dirname, '../..')
const guides = loadGuides(root)
const system = loadSystem(root)
const build = (body: string, front = 'title: Test\ndescription: A test.\ncovers:\n  - package.json') =>
  buildGuide(system, 'test', `---\n${front}\n---\n\n${body}\n`)

describe('the guides', () => {
  it('are up to date for agents: run npm run build:guides and commit GUIDES.md and guides/', () => {
    const files: Record<string, string> = agentFiles(guides)
    for (const [file, content] of Object.entries(files)) {
      expect([file, fs.existsSync(path.join(root, file)) && fs.readFileSync(path.join(root, file), 'utf8')]).toEqual([file, content])
    }
    const written = fs.readdirSync(path.join(root, 'guides')).filter((f) => f.endsWith('.md')).map((f) => `guides/${f}`)
    expect(written.sort()).toEqual(Object.keys(files).filter((f) => f !== 'GUIDES.md').sort())
  })

  it('show only live examples that exist, and every one that does', () => {
    const shown = new Set(guides.flatMap((g: { blocks: unknown[] }) => examplesIn(g.blocks)))
    expect([...shown].sort()).toEqual(Object.keys(guideExamples).sort())
  })

  it('are the ones the component docs and the tokens page link to', () => {
    const links = [darkModeGuide, ...componentDocs.flatMap((doc) => doc.guides ?? [])].map((g) => g.href)
    const pages = guides.map((g: { name: string }) => `/guides/${g.name}`)
    expect(links.filter((href) => !pages.includes(href))).toEqual([])
  })
})

describe('building a guide', () => {
  it("fills in a token's value, at its default and in a mode", () => {
    const { markdown } = build('{{size.control.sm}}, {{size.control.sm compact}}, {{base.breakpoint.md}}, {{surface.base}}, {{surface.base dark}}')
    const [small, compact, breakpoint, light, dark] = markdown.split(', ')
    expect([small, compact, breakpoint]).toEqual(['32px', '24px', '768px'])
    expect(light).toBe(system.tokens.semantic.surface.base)
    const darkTokens = JSON.parse(fs.readFileSync(path.join(root, 'src/styles/tokens.theme-dark.json'), 'utf8'))
    expect(dark).toBe(darkTokens.semantic.surface.base)
  })

  it('gives each audience its own links and examples', () => {
    const guide = build('See [density](density.md), [Badge](../../components/Badge.md) and [0070](../foundation/decisions/0070-guides-have-one-source.md).\n\n{{example density: Two sizes}}')
    expect(guide.markdown).toContain('[density](density.md), [Badge](../components/Badge.md) and [0070](https://github.com/')
    expect(guide.markdown).toContain('/guides/test): Two sizes.')
    const [paragraph, example] = guide.blocks
    expect(paragraph.children.filter((n: { type: string }) => n.type === 'link').map((n: { href: string }) => n.href)).toEqual([
      '/guides/density',
      '/components?component=badge',
      expect.stringMatching(/^https:\/\/github\.com\/.*0070-guides-have-one-source\.md$/),
    ])
    expect(example).toEqual({ type: 'example', id: 'density', text: 'Two sizes', block: true })
  })

  it('shows text as written, and leaves code alone', () => {
    const { blocks, markdown } = build('It\'s "A & B" <!-- a note -->, `a < b` and `[x](missing.md)`.')
    const text = blocks[0].children.map((n: { text: string }) => n.text).join('')
    expect(text).toBe('It\'s "A & B" , a < b and [x](missing.md).')
    expect(markdown).toContain('`[x](missing.md)`')
  })

  it('gives both audiences the same code, with only token markers filled in', () => {
    const { blocks, markdown } = build('```tsx\n<!-- kept -->\n<Box style={{ gap: 4 }} data-size="{{size.control.sm}}" />\n{{example chip: Design}}\n```\n\n<!-- dropped, with `code` in it -->\n\nText, `style={{ gap }}`.')
    const code = '<!-- kept -->\n<Box style={{ gap: 4 }} data-size="32px" />\n{{example chip: Design}}'
    expect(blocks[0]).toEqual({ type: 'code', text: code })
    expect(markdown).toContain(code)
    expect(markdown).not.toContain('dropped')
    expect(markdown).toContain('`style={{ gap }}`')
    expect(() => build('```tsx\n{{size.control.huge}}\n```')).toThrow(/token that doesn't exist/)
  })

  it.each([
    ['a token that does not exist', '{{size.control.huge}}', /token that doesn't exist: size\.control\.huge/],
    ['a mode that does not exist', '{{size.control.sm cosy}}', /mode that doesn't exist: cosy/],
    ['a marker it cannot read', '{{example density}}', /marker it can't read/],
    ['a value typed by hand', 'Buttons are 40px tall.', /types the value 40px/],
    ['a data-co value that does not exist', 'Set `data-co-density="comfortable"`.', /tokens\.css doesn't have/],
    ['a broken link', '[x](missing.md)', /file that doesn't exist: missing\.md/],
    ['a second title', '# Title', /level 1 heading/],
    ['HTML the site would not show', '<b>bold</b>', /can't show/],
    ['an example in the middle of a sentence', 'Like {{example chip: Design}} here.', /example inside a paragraph/],
    ['a nested list', '- a\n  - b', /list inside a list/],
  ])('fails on %s, naming the guide', (_, body, message) => {
    expect(() => build(body)).toThrow(message)
    expect(() => build(body)).toThrow(/^docs\/guides\/test\.md /)
  })

  it.each([
    ['no description', 'title: Test\ncovers:\n  - package.json', /has no description/],
    ['no covered files', 'title: Test\ndescription: A test.', /covers no files/],
    ['a covered file that does not exist', 'title: Test\ndescription: A test.\ncovers:\n  - src/gone.ts', /covers a file that doesn't exist: src\/gone\.ts/],
  ])('fails on %s', (_, front, message) => {
    expect(() => build('Text.', front)).toThrow(message)
  })
})

describe('the check on code a guide describes', () => {
  const described = [
    { name: 'density', covers: ['compact.json'] },
    { name: 'labels', covers: ['Tag.tsx', 'Chip.tsx'] },
  ]
  const changed = (files: string[], message = 'feat: a change') => ({ message, files })
  const run = (commits: { message: string; files: string[] }[], uncommitted: string[] = []) =>
    findProblems({ guides: described, commits, uncommitted, changed: [...commits.flatMap((c) => c.files), ...uncommitted] })

  it('flags a change without its guide, naming both', () => {
    const problems = run([changed(['Tag.tsx', 'other.ts'])])
    expect(problems).toHaveLength(1)
    expect(problems[0]).toMatch(/^Tag\.tsx changed, and docs\/guides\/labels\.md describes it/)
    expect(run([], ['compact.json'])).toHaveLength(1)
  })

  it('passes when the guide changes too, or nothing it describes does', () => {
    expect(run([changed(['Tag.tsx']), changed(['docs/guides/labels.md'])])).toEqual([])
    expect(run([changed(['other.ts'])])).toEqual([])
  })

  it('passes when a commit gives the reason, with the change or after it', () => {
    const reason = 'refactor: tidy\n\nDocs-unchanged: labels - only a comment changed\n'
    expect(run([changed(['Tag.tsx'], reason)])).toEqual([])
    expect(run([changed(['Tag.tsx']), changed([], reason)])).toEqual([])
  })

  it("doesn't accept a reason from before the last change, for another guide, or left empty", () => {
    const reason = 'refactor: tidy\n\nDocs-unchanged: labels - only a comment changed'
    expect(run([changed(['Tag.tsx'], reason), changed(['Chip.tsx'])])).toHaveLength(1)
    expect(run([changed(['Tag.tsx'], reason)], ['Tag.tsx'])).toHaveLength(1)
    expect(run([changed(['compact.json'], reason)])).toHaveLength(1)
    expect(run([changed(['Tag.tsx'], 'x\n\nDocs-unchanged: labels')])).toHaveLength(1)
    expect(run([changed(['Tag.tsx'], 'x\n\nDocs-unchanged: labels - ')])).toHaveLength(1)
    // The line after it isn't its reason
    expect(run([changed(['Tag.tsx'], 'x\n\nDocs-unchanged: labels - \nCo-Authored-By: A Person')])).toHaveLength(1)
    expect(run([changed(['Tag.tsx'], 'x\n\nDocs-unchanged: labels:\nCo-Authored-By: A Person')])).toHaveLength(1)
  })

  it('names a guide that does not exist', () => {
    expect(run([changed([], 'x\n\nDocs-unchanged: lables - a typo')])[0]).toMatch(/no guide called lables/)
  })
})
