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
import { typographyGuide } from './docgen/typographyGuide'

/* eslint-disable @typescript-eslint/no-require-imports -- the guide scripts are CommonJS run by Node */
const { agentFiles, buildGuide, examplesIn, loadGuides, loadSystem } = require('../../scripts/guides/guides.cjs')
const { findProblems } = require('../../scripts/guides/verify-guides.cjs')
const knownIssues = require('../../scripts/guides/verify-known-issues.cjs')
const { checkExamples } = require('../../scripts/verify-examples.cjs')
/* eslint-enable @typescript-eslint/no-require-imports */

const root = path.join(__dirname, '../..')
const guides = loadGuides(root)
const system = loadSystem(root)
const build = (body: string, front = 'title: Test\ndescription: A test.\nsection: Get started\ncovers:\n  - package.json') =>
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
    const links = [darkModeGuide, typographyGuide, ...componentDocs.flatMap((doc) => doc.guides ?? [])].map((g) => g.href)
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

  it("gives a text style's size and line height, and the ones it takes on phones", () => {
    const { markdown } = build('{{typography.h1}}, {{typography.h1 phone}}, {{typography.body}}, {{typography.body phone}}')
    expect(markdown.split(', ')).toEqual(['48 / 48px', '32 / 36px', '16 / 24px', '16 / 24px'])
  })

  it("puts the package's own version ranges in words", () => {
    const withRanges = { ...system, package: { engines: { node: '>=20.9.0' }, dependencies: { a: '^4.1.0', b: '~1.2.3' }, peerDependencies: { c: '^18.0.0 || ^19.0.0', d: '^6.0.0' } } }
    const words = (name: string) => buildGuide(withRanges, 'test', `---\ntitle: T\ndescription: T.\nsection: Get started\ncovers:\n  - package.json\n---\n\n{{version ${name}}}\n`).markdown
    expect(['node', 'a', 'c', 'd'].map(words)).toEqual(['20.9 or later', '4, from 4.1', '18 or 19', '6'])
    expect(() => words('b')).toThrow(/can't put the version range of b in words/)
    expect(() => words('gone')).toThrow(/dependency the package doesn't have: gone/)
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
    expect(blocks[0]).toEqual({ type: 'code', lang: 'tsx', text: code })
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
    ['no section', 'title: Test\ndescription: A test.\ncovers:\n  - package.json', /has no section/],
    ['a section that does not exist', 'title: Test\ndescription: A test.\nsection: Extras\ncovers:\n  - package.json', /section that doesn't exist: Extras/],
    ['no covered files', 'title: Test\ndescription: A test.\nsection: Get started', /covers no files/],
    ['a covered file that does not exist', 'title: Test\ndescription: A test.\nsection: Get started\ncovers:\n  - src/gone.ts', /covers a file that doesn't exist: src\/gone\.ts/],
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

describe('the check on known issues', () => {
  const link = (n: number) => `[#${n}](https://github.com/common-origin/common-origin-design-system/issues/${n})`
  const table = (...rows: string[]) => ['| Issue | What to do |', '|---|---|', ...rows.map((row) => `| ${row} | Wait |`)].join('\n')
  const states: Record<number, string> = { 1: 'open', 2: 'closed' }
  const problems = (text: string): Promise<string[]> => knownIssues.findProblems(text, async (n: number) => states[n] ?? 'missing')

  it('passes open issues, and names a closed one, a missing one and a row without a link', async () => {
    expect(await problems(table(`A ${link(1)}`))).toEqual([])
    expect(await problems(`${table(`A ${link(1)}`, `B ${link(2)}`)}\n\nText.\n\n${table(`C ${link(3)}`, 'D')}`)).toEqual([
      expect.stringMatching(/^#2 is closed/),
      expect.stringMatching(/^#3 is not an issue/),
      expect.stringMatching(/links to no issue: \| D/),
    ])
  })

  it('names an open issue that merging the pull request closes', async () => {
    const found = await knownIssues.findProblems(table(`A ${link(1)}`), async () => 'open', new Set([1]))
    expect(found).toEqual([expect.stringMatching(/^Merging this pull request closes #1\./)])
  })

  it('finds the issues a pull request closes as GitHub does', () => {
    const repo = 'common-origin/common-origin-design-system'
    const closed = (description: string, commits?: string) => [...knownIssues.closedByMerging(description, commits)]
    expect(closed(`Closes #1, fixes: #2\nresolved ${repo}#3\nFIX https://github.com/${repo}/issues/4`, 'fix: a\n\nCloses #5')).toEqual([1, 2, 3, 4, 5])
    expect(closed('Part of #1. See #2. Closes other/repo#3. `Closes #4` <!-- Closes #5 --> prefix #6')).toEqual([])
  })

  it('reads every row of the guide', () => {
    const text = fs.readFileSync(path.join(root, 'docs/guides/known-issues.md'), 'utf8')
    const listed = knownIssues.listedIssues(text)
    expect(listed.length).toBeGreaterThan(0)
    expect(listed.filter((row: { issue: number | null }) => !row.issue)).toEqual([])
  })
})

describe('the code in guides', () => {
  const example = (name: string, code: string) => ({ component: 'test', name, code, path: `test/${name}` })

  it('is checked as the file it names, which the other blocks can import', () => {
    const registry = example('app/registry.tsx', "// app/registry.tsx\n'use client'\n\nimport type { ReactNode } from 'react'\n\nexport default function Registry({ children }: { children: ReactNode }) {\n  return <>{children}</>\n}")
    const layout = (attribute: string) => example('app/layout.tsx', `// app/layout.tsx\nimport Registry from './registry'\n\nexport const Layout = () => <Registry${attribute}>Text</Registry>`)
    expect(checkExamples([registry, layout('')])).toEqual([])
    expect(checkExamples([registry, layout(' theme="dark"')])).toEqual([expect.objectContaining({ name: 'app/layout.tsx', line: 4 })])
  })
})
