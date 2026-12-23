import fs from 'fs'
import path from 'path'
import tokens from '../styles/tokens.json'
import manifest from '../../components.json'
import pkg from '../../package.json'

// The skill shipped for products (decision 0066, #426) is hand-written, so it
// must not name anything that doesn't exist. Names go in backticks: every
// backticked component, token path, CSS variable, data-co attribute and file
// is checked against the package.

const ROOT = path.resolve(__dirname, '../..')
const SKILL_DIR = path.join(ROOT, 'skills/common-origin')
const skill = fs.readFileSync(path.join(SKILL_DIR, 'SKILL.md'), 'utf8')
const css = fs.readFileSync(path.join(ROOT, 'src/styles/tokens.css'), 'utf8')

const spans = [...skill.matchAll(/`([^`]+)`/g)].map(m => m[1])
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

  it('names only components that exist', () => {
    const named = spans.filter(s => /^[A-Z][A-Za-z]*$/.test(s) && !NOT_COMPONENTS.has(s))
    expect(named.length).toBeGreaterThan(0)
    expect(named.filter(name => !componentNames.has(name))).toEqual([])
  })

  it('names only tokens that exist', () => {
    const named = spans.filter(s => s.startsWith('tokens.')).map(s => s.replace(/^tokens\./, '').replace(/\.\*$/, ''))
    expect(named.length).toBeGreaterThan(0)
    expect(named.filter(p => resolve(p) === undefined)).toEqual([])
  })

  it('names only CSS variables and data-co attributes that exist', () => {
    const variables = spans.filter(s => s.startsWith('--co-'))
    const attributes = spans.filter(s => s.startsWith('data-co-')).map(s => s.split('=')[0])
    expect(variables.length + attributes.length).toBeGreaterThan(0)
    const missing = [
      ...variables.filter(v => (v.endsWith('*') ? !css.includes(v.slice(0, -1)) : !css.includes(`${v}:`))),
      ...attributes.filter(a => !css.includes(`[${a}`)),
    ]
    expect(missing).toEqual([])
  })

  it('names only files the package ships', () => {
    const files = spans.filter(s => /^[\w.-]+\.(md|json|css)$/.test(s))
    expect(files.filter(f => !pkg.files.includes(f) && !/^tokens\.css$/.test(f))).toEqual([])
  })
})
