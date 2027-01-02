/**
 * @jest-environment node
 */
// The files agents read (decision 0066, #439) stay small enough to read whole. An agent reads an
// index (COMPONENTS.md, TOKENS.md, GUIDES.md), then only the entries it needs, in the folder beside it.
// The limits follow Anthropic's guidance for skills and their reference files: under 500 lines,
// with a table of contents over 100. components.json is for tools, which parse it rather than read
// it into context, so it has no limit.
import fs from 'fs'
import path from 'path'

const root = path.join(__dirname, '../..')
const KB = 1024
const INDEX_LIMIT = 12 * KB
const FILE_LIMIT = 100 * KB
const LINE_LIMIT = 500
const CONTENTS_FROM = 100

const indexes = { 'COMPONENTS.md': 'components', 'TOKENS.md': 'tokens', 'GUIDES.md': 'guides' }
// Only the Markdown files: a Mac's Finder leaves a .DS_Store, which isn't an entry
const entries = Object.values(indexes).flatMap((dir) =>
  fs.readdirSync(path.join(root, dir)).filter((name) => name.endsWith('.md')).map((name) => `${dir}/${name}`)
)
const agentFiles = [...Object.keys(indexes), ...entries, 'skills/common-origin/SKILL.md']
const read = (file: string) => fs.readFileSync(path.join(root, file), 'utf8')
const lines = (file: string) => read(file).split('\n').length

describe('files agents read', () => {
  it.each(Object.keys(indexes))('%s, an index, is under 12 KB', (file) => {
    expect(Buffer.byteLength(read(file))).toBeLessThan(INDEX_LIMIT)
  })

  it('every file is under 100 KB', () => {
    const over = agentFiles.filter((file) => Buffer.byteLength(read(file)) >= FILE_LIMIT)
    expect(over).toEqual([])
  })

  it('every entry and the skill are under 500 lines', () => {
    const over = [...entries, 'skills/common-origin/SKILL.md'].filter((file) => lines(file) > LINE_LIMIT)
    expect(over).toEqual([])
  })

  it('every entry over 100 lines starts with its contents', () => {
    const missing = entries.filter((file) => lines(file) > CONTENTS_FROM && !/^## Contents$/m.test(read(file)))
    expect(missing).toEqual([])
  })

  it.each(Object.entries(indexes))('%s links every file in %s/, and only files that exist', (index, dir) => {
    const linked = [...read(index).matchAll(new RegExp(`\\]\\((${dir}/[^)]+\\.md)\\)`, 'g'))].map((m) => m[1])
    const files = entries.filter((file) => file.startsWith(`${dir}/`))
    expect([...new Set(linked)].sort()).toEqual(files.sort())
  })

  it('the package ships them', () => {
    const shipped = require('../../package.json').files as string[] // eslint-disable-line @typescript-eslint/no-require-imports
    for (const file of [...Object.keys(indexes), ...Object.values(indexes).map((dir) => `${dir}/`), 'skills/']) {
      expect(shipped).toContain(file)
    }
  })
})
