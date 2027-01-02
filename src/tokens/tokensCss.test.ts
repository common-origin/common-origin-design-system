/**
 * @jest-environment node
 */
import { execFileSync } from 'child_process'
import { readFileSync } from 'fs'
import { join } from 'path'
import tokens from '@/styles/tokens.json'

// tokens.css is published as @common-origin/design-system/tokens.css (decision 0017 §4), with
// names that keep their tier (decision 0024) and var() references between variables
// The :root block; the mode blocks after it (decision 0032) are checked in modes.test.ts
const css = readFileSync(join(__dirname, '../styles/tokens.css'), 'utf8').split('/* Mode:')[0]
const declared = new Map(
  [...css.matchAll(/^\s*(--[a-z0-9-]+):\s*(.*?);(?:\s*\/\*\*.*\*\/)?\s*$/gm)].map((match) => [match[1], match[2]])
)

const kebab = (key: string) => key.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
const leaves: [string, string][] = []
;(function walk(node: Record<string, unknown>, path: string[]) {
  for (const [key, value] of Object.entries(node)) {
    if (value && typeof value === 'object') walk(value as Record<string, unknown>, [...path, key])
    else leaves.push([`--co-${[...path, key].map(kebab).join('-')}`, String(value)])
  }
})(tokens, [])

// Replace each var() with the variable's own value until none are left
function resolve(value: string, seen: string[] = []): string {
  return value.replace(/var\((--[a-z0-9-]+)\)/g, (_, name: string) => {
    if (seen.includes(name)) throw new Error(`circular reference: ${[...seen, name].join(' -> ')}`)
    const target = declared.get(name)
    if (target === undefined) throw new Error(`undefined variable ${name}`)
    return resolve(target, [...seen, name])
  })
}

describe('tokens.css', () => {
  it('declares one variable per token, named --co-<tier>-<path>', () => {
    expect([...declared.keys()].sort()).toEqual(leaves.map(([name]) => name).sort())
    expect([...declared.keys()].filter((name) => !/^--co-(base|semantic|component)-/.test(name))).toEqual([])
  })

  it('references only declared variables', () => {
    const missing = [...declared.values()]
      .flatMap((value) => [...value.matchAll(/var\((--[a-z0-9-]+)\)/g)].map((match) => match[1]))
      .filter((name) => !declared.has(name))
    expect(missing).toEqual([])
  })

  it('resolves every variable to its value in tokens.json', () => {
    const problems = leaves
      .filter(([name, value]) => resolve(declared.get(name) ?? '') !== value)
      .map(([name, value]) => `${name}: ${resolve(declared.get(name) ?? '')} (tokens.json: ${value})`)
    expect(problems).toEqual([])
  })

  // The docs site's global styles (styles/index.css) use these variables too. A renamed variable
  // fails silently in CSS, so check every use in the repository's code and CSS against the file.
  // The ESLint plugin's tests are left out: they name token families, such as every surface variable,
  // and check the variables the plugin names against this file themselves.
  // So are the docs check's tests, which name variables that don't exist on purpose (#491).
  it('declares every token variable the repository uses, under its current name', () => {
    let used = ''
    try {
      used = execFileSync('git', ['grep', '-hoE', 'var\\(--(co|base|semantic|component)-[a-z0-9-]+', '--', '*.css', '*.ts', '*.tsx', '*.js', '*.mjs', ':!src/styles/tokens.css', ':!dist', ':!packages/eslint-plugin/plugin.test.ts', ':!scripts/verify-doc-names.test.ts'], { encoding: 'utf8' })
    } catch (error) {
      // git grep exits 1 when nothing matches; anything else is a real failure
      if ((error as { status?: number }).status !== 1) throw error
    }
    const names = [...new Set(used.trim().split('\n').filter(Boolean).map((match) => match.slice(4)))]
    expect(names.filter((name) => !declared.has(name))).toEqual([])
  })

  it('keeps references, so semantic variables point at base variables', () => {
    expect(declared.get('--co-semantic-color-text-default')).toBe('var(--co-base-color-gray-1200)')
  })
})
