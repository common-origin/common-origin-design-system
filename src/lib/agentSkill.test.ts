import fs from 'fs'
import path from 'path'
import tokens from '../styles/tokens.json'
import manifest from '../../components.json'
import pkg from '../../package.json'

// The skill shipped for products (decision 0066, #426) is hand-written, so it
// must not name anything that doesn't exist. Names go in backticks, and a
// component named outside them fails: every backticked component, token path
// (with or without `tokens.`), CSS variable, data-co attribute and value, file
// and package path is checked against the package.

const ROOT = path.resolve(__dirname, '../..')
const SKILL_DIR = path.join(ROOT, 'skills/common-origin')
const skill = fs.readFileSync(path.join(SKILL_DIR, 'SKILL.md'), 'utf8')
const css = fs.readFileSync(path.join(ROOT, 'src/styles/tokens.css'), 'utf8')

const spans = [...skill.matchAll(/`([^`]+)`/g)].map(m => m[1])
const prose = skill.replace(/`[^`]+`/g, '').replace(/\]\([^)]*\)/g, ']')
const PACKAGE = '@common-origin/design-system/'
const componentNames = new Set(manifest.components.map(c => c.name))
// Capitalised words in backticks that aren't components.
const NOT_COMPONENTS = new Set(['Inter'])

function resolve(tokenPath: string): unknown {
  return tokenPath.split('.').reduce<unknown>(
    (node, key) => (node !== null && typeof node === 'object' ? (node as Record<string, unknown>)[key] : undefined),
    tokens
  )
}

describe('the product skill', () => {
  it('has Agent Skills frontmatter naming its folder', () => {
    const front = skill.match(/^---\n([\s\S]*?)\n---\n/)
    expect(front).not.toBeNull()
    const fields = Object.fromEntries(
      front![1].split('\n').map(line => [line.slice(0, line.indexOf(':')), line.slice(line.indexOf(':') + 1).trim()])
    )
    expect(fields.name).toBe(path.basename(SKILL_DIR))
    expect(fields.description.length).toBeGreaterThan(50)
  })

  it('ships in the package', () => {
    expect(pkg.files).toContain('skills/')
  })

  it('names only components that exist, in backticks', () => {
    const named = spans.filter(s => /^[A-Z][A-Za-z]*$/.test(s) && !NOT_COMPONENTS.has(s))
    expect(named.length).toBeGreaterThan(0)
    expect(named.filter(name => !componentNames.has(name))).toEqual([])
    const unquoted = [...componentNames].filter(name => new RegExp(`\\b${name}\\b`).test(prose))
    expect(unquoted).toEqual([])
  })

  it('names only tokens that exist', () => {
    const categories = Object.keys(tokens.semantic)
    const named = spans
      .map(s => s.replace(/\.\*$/, ''))
      .flatMap(s => {
        if (s.startsWith('tokens.') && !/\.(css|json|md|ts)$/.test(s)) return [s.slice('tokens.'.length)]
        if (/^[a-zA-Z]+(\.[\w-]+)+$/.test(s) && categories.includes(s.split('.')[0])) return [`semantic.${s}`]
        return []
      })
    expect(named.length).toBeGreaterThan(0)
    expect(named.filter(p => resolve(p) === undefined)).toEqual([])
  })

  it('names only CSS variables and data-co attributes that exist', () => {
    const variables = spans.filter(s => s.startsWith('--co-'))
    // `data-co-density` must appear as a selector; `data-co-density="compact"` with that value.
    const attributes = spans.filter(s => s.startsWith('data-co-'))
    expect(variables.length + attributes.length).toBeGreaterThan(0)
    const missing = [
      ...variables.filter(v => (v.endsWith('*') ? !css.includes(v.slice(0, -1)) : !css.includes(`${v}:`))),
      ...attributes.filter(a => !css.includes(a.includes('=') ? `[${a}]` : `[${a}`)),
    ]
    expect(missing).toEqual([])
  })

  it('names only files and paths the package ships', () => {
    // npm ships package.json whatever `files` lists
    const shipped = (file: string) =>
      file === 'package.json' ||
      pkg.files.some(entry => (entry.endsWith('/') ? file.startsWith(entry) : file === entry)) &&
      fs.existsSync(path.join(ROOT, file))
    const exported = (subpath: string) => Object.keys(pkg.exports).includes(`./${subpath}`)

    const files = spans.filter(s => /^[\w.-]+\.(md|json|css)$/.test(s))
    const installed = spans.filter(s => s.startsWith(`node_modules/${PACKAGE}`)).map(s => s.slice(`node_modules/${PACKAGE}`.length))
    const imports = spans.filter(s => s.startsWith(PACKAGE)).map(s => s.slice(PACKAGE.length))
    expect(installed.length + imports.length).toBeGreaterThan(0)

    const missing = [
      ...files.filter(f => !shipped(f) && !exported(f)),
      ...installed.filter(f => !shipped(f)),
      ...imports.filter(sub => !exported(sub)),
    ]
    expect(missing).toEqual([])
  })
})
