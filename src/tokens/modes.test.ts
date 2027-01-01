/**
 * @jest-environment node
 */
import { existsSync, readFileSync } from 'fs'
import { join } from 'path'
import resolver from './resolver.json'
import { contrastRatio } from '../test-utils/contrast'
import { cssVariableName } from '../lib/cssVariables'

// Token modes (decision 0032): src/tokens/resolver.json describes them as DTCG Resolver modifiers,
// and the token build writes a [data-co-<mode>="<context>"] block into tokens.css for each context.

const css = readFileSync(join(__dirname, '../styles/tokens.css'), 'utf8')
const declarations = (text: string) =>
  new Map([...text.matchAll(/^\s*(--[a-z0-9-]+):\s*(.*?);(?:\s*\/\*\*.*\*\/)?\s*$/gm)].map((m) => [m[1], m[2]]))
const root = declarations(css.split('/* Mode:')[0])
// A mode that only follows its media query has no attribute block: read the query's :root instead
const mediaBlock = (mode: string) => {
  const match = css.split(`/* Mode: ${mode} `)[1]?.match(/@media [^{]+\{\n {2}:root \{([\s\S]*?)\n {2}\}\n\}/)
  if (!match) throw new Error(`no media query block for the ${mode} mode in tokens.css`)
  return declarations(match[1])
}
const block = (mode: string, context: string) => {
  if (mode === 'screen') return mediaBlock(mode)
  const match = css.match(new RegExp(`\\[data-co-${mode}="${context}"\\] \\{([\\s\\S]*?)\\n\\}`))
  if (!match) throw new Error(`no [data-co-${mode}="${context}"] block in tokens.css`)
  return declarations(match[1])
}

// A variable's value with every var() replaced, reading `overrides` before the :root block
function resolve(value: string, overrides = new Map<string, string>(), seen: string[] = []): string {
  return value.replace(/var\((--[a-z0-9-]+)\)/g, (_, name: string) => {
    if (seen.includes(name)) throw new Error(`circular reference: ${[...seen, name].join(' -> ')}`)
    const target = overrides.get(name) ?? root.get(name)
    if (target === undefined) throw new Error(`undefined variable ${name}`)
    return resolve(target, overrides, [...seen, name])
  })
}

const rem = (value: string) => Number(value.replace('rem', '')) * 16

// What each mode may change (0032's table, narrowed for density by #191 to controls, then rows by 0051)
const ALLOWED: Record<string, RegExp> = {
  // Semantic tokens only, never a component token (decision 0063)
  density: /^semantic\.(size\.control|space\.inset)\./,
  // Colour and shadow only (decision 0054): base colour values, plus semantic colour exceptions
  theme: /^base\.(color\.|shadow\.|opacity\.scrim$)/,
  // Distance only (#226): durations are shared with colour and opacity fades
  motion: /^semantic\.motion\.distance\./,
  // Display and headings only (decision 0069): body, labels and the rest keep one size
  screen: /^semantic\.typography\.(display|h[1-6])$/,
}

type Node = { [key: string]: unknown }
const overridden = (node: Node, at: string[] = []): string[] =>
  Object.entries(node).flatMap(([key, child]) => {
    if (key.startsWith('$') || !child || typeof child !== 'object') return []
    return '$value' in (child as Node) ? [[...at, key].join('.')] : overridden(child as Node, [...at, key])
  })

describe('the resolver document', () => {
  it('is DTCG Resolver 2025.10 and every $ref it names exists', () => {
    expect(resolver.version).toBe('2025.10')
    const refs = [
      ...Object.values(resolver.sets).flatMap((set) => set.sources),
      ...Object.values(resolver.modifiers).flatMap((modifier) => Object.values(modifier.contexts).flat()),
    ].map((source) => source.$ref)
    expect(refs.filter((ref) => !existsSync(join(__dirname, ref)))).toEqual([])
    for (const { $ref } of resolver.resolutionOrder) {
      const [, kind, name] = $ref.split('/')
      expect((resolver as unknown as Record<string, Record<string, unknown>>)[kind]?.[name]).toBeDefined()
    }
  })
})

// A mode a user setting turns on has no default block: nothing may switch it back off (#226)
const hasReset = (modifier: object) =>
  (modifier as { $extensions?: { 'studio.commonorigin'?: { reset?: boolean } } }).$extensions?.['studio.commonorigin']?.reset !== false

describe.each(Object.entries(resolver.modifiers))('the %s mode', (mode, modifier) => {
  const contexts = Object.entries(modifier.contexts as Record<string, { $ref: string }[]>)
  // The contexts that have a block in tokens.css
  const blocks = contexts.filter(([context]) => context !== modifier.default || hasReset(modifier))

  it('overrides only the groups it may change, and never the touch target', () => {
    const paths = contexts.flatMap(([, sources]) =>
      sources.flatMap(({ $ref }) => overridden(JSON.parse(readFileSync(join(__dirname, $ref), 'utf8'))))
    )
    expect(paths.length).toBeGreaterThan(0)
    expect(paths.filter((path) => !ALLOWED[mode].test(path) || path === 'semantic.size.touchTarget')).toEqual([])
  })

  it.each(blocks.map(([context]) => context))('has a block for %s that redeclares exactly what changes', (context) => {
    const overrides = block(mode, context)
    // Everything it redeclares is a real variable
    expect([...overrides.keys()].filter((name) => !root.has(name))).toEqual([])
    // Complete: any variable whose resolved value changes in this context is redeclared in the
    // block, or a region would keep the :root value of an alias (decision 0041)
    if (context !== modifier.default) {
      const stale = [...root.keys()].filter(
        (name) => !overrides.has(name) && resolve(root.get(name) as string, overrides) !== resolve(root.get(name) as string)
      )
      expect(stale).toEqual([])
    }
  })

  // A context nested inside another must override everything the outer one set, or it inherits
  // the outer context's value for tokens it leaves at the default
  it('declares the same variables in every context, so contexts nest', () => {
    const sets = blocks.map(([context]) => [...block(mode, context).keys()].sort().join(' '))
    expect(new Set(sets).size).toBe(1)
  })

  ;(hasReset(modifier) ? it : it.skip)('resets every redeclared variable to its :root value in the default block', () => {
    const reset = block(mode, modifier.default)
    const others = new Set(contexts.flatMap(([context]) => (context === modifier.default ? [] : [...block(mode, context).keys()])))
    expect([...others].filter((name) => !reset.has(name))).toEqual([])
    expect([...reset].filter(([name, value]) => value !== root.get(name)).map(([name]) => name)).toEqual([])
  })
})

describe('density (#191)', () => {
  const height = (group: string) => (context: string, step: string) => {
    const name = `--co-semantic-size-${group}-${step}`
    return rem(resolve(`var(${name})`, context === 'default' ? new Map() : block('density', context)))
  }
  const control = height('control')

  it('shifts control heights one 8px step per context (decision 0034)', () => {
    expect(['sm', 'md', 'lg'].map((step) => control('compact', step))).toEqual([24, 32, 40])
    expect(['sm', 'md', 'lg'].map((step) => control('default', step))).toEqual([32, 40, 48])
  })

  it('keeps every compact control at least 24px, the WCAG 2.5.8 minimum target', () => {
    expect(Math.min(...['sm', 'md', 'lg'].map((step) => control('compact', step)))).toBeGreaterThanOrEqual(24)
  })

  // Two contexts and one height scale: rows and controls share size.control (decision 0061)
  it('has only the compact and default contexts', () => {
    expect(css).not.toMatch(/data-co-density="comfortable"/)
    expect(css).not.toMatch(/--co-semantic-size-row-/)
  })
})

describe('theme (#358)', () => {
  const dark = block('theme', 'dark')
  const hex = (name: string) => resolve(`var(${name})`, dark)
  const isHex = (value: string) => /^#[0-9a-f]{6}$/i.test(value)
  const luminance = (value: string) => {
    if (!isHex(value)) throw new Error(`not a resolved hex colour: ${value}`)
    const n = parseInt(value.slice(1), 16)
    const c = (v: number) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)
    return 0.2126 * c((n >> 16) & 255) + 0.7152 * c((n >> 8) & 255) + 0.0722 * c(n & 255)
  }
  // Throws on anything but two hex colours, so a value the test can't read never passes as NaN
  const contrast = (a: string, b: string) => {
    if (!isHex(a) || !isHex(b)) throw new Error(`not resolved hex colours: ${a}, ${b}`)
    return contrastRatio(a, b)
  }

  it('tells the browser the colour scheme in each context', () => {
    expect(css).toMatch(/\[data-co-theme="light"\] \{\n {2}color-scheme: light;/)
    expect(css).toMatch(/\[data-co-theme="dark"\] \{\n {2}color-scheme: dark;/)
  })

  it('never turns dark by itself: there is no prefers-color-scheme block', () => {
    expect(css).not.toMatch(/@media[^{]*prefers-color-scheme/)
  })

  it('puts primary and secondary text on the dark page and surfaces at 4.5:1 or more', () => {
    for (const surface of ['--co-semantic-surface-base', '--co-semantic-surface-raised']) {
      expect(contrast(hex('--co-semantic-color-text-default'), hex(surface))).toBeGreaterThanOrEqual(4.5)
      expect(contrast(hex('--co-semantic-color-text-muted'), hex(surface))).toBeGreaterThanOrEqual(4.5)
    }
  })

  // color-mix(in srgb, A, B calc(N * 100%)) with resolved hex values, as the state tokens use (0048)
  const mixed = (value: string) => {
    const m = value.match(/^color-mix\(in srgb, (#[0-9a-f]{6}), (#[0-9a-f]{6}) calc\(([\d.]+) \* 100%\)\)$/)
    if (!m) return value
    const [a, b, t] = [m[1], m[2], Number(m[3])]
    const channel = (hexValue: string, i: number) => parseInt(hexValue.slice(1 + i * 2, 3 + i * 2), 16)
    return `#${[0, 1, 2].map((i) => Math.round(channel(a, i) * (1 - t) + channel(b, i) * t).toString(16).padStart(2, '0')).join('')}`
  }

  it('keeps on-fill text at 4.5:1 or more on every coloured fill and its states (#355)', () => {
    const onFill = hex('--co-semantic-color-text-on-fill')
    const fills = ['accent', 'accent-hover', 'accent-pressed', 'danger', 'danger-hover', 'danger-pressed', 'success', 'warning', 'serious']
    const low = fills
      .map((fill) => [fill, contrast(onFill, mixed(hex(`--co-semantic-color-fill-${fill}`)))] as const)
      .filter(([, ratio]) => ratio < 4.5)
    expect(low).toEqual([])
  })

  // One set of rules for both themes (decision 0056): the theme supplies base values only, so
  // semantic and component tokens read the same paths in light and dark
  it('overrides base tokens only, never a semantic or component token', () => {
    const files = (resolver.modifiers.theme.contexts as Record<string, { $ref: string }[]>).dark
    const paths = files.flatMap(({ $ref }) => overridden(JSON.parse(readFileSync(join(__dirname, $ref), 'utf8'))))
    expect(paths.filter((path) => !path.startsWith('base.'))).toEqual([])
  })

  it('keeps inverse text at 4.5:1 or more on the emphasis fill', () => {
    expect(contrast(hex('--co-semantic-color-text-inverse'), hex('--co-semantic-color-fill-emphasis'))).toBeGreaterThanOrEqual(4.5)
  })

  it('layers the dark surfaces: page, then raised, then overlay (#356)', () => {
    const [page, raised, overlay] = ['base', 'raised', 'overlay'].map((s) => luminance(hex(`--co-semantic-surface-${s}`)))
    expect(raised).toBeGreaterThan(page)
    expect(overlay).toBeGreaterThan(raised)
  })

  // Translucent fills sit on whatever surface is below them (decision 0056), so text on them is
  // checked over every surface, in both themes, not only over white
  const over = (fill: string, surface: string) => {
    const m = fill.match(/^rgba\((\d+), (\d+), (\d+), ([\d.]+)\)$/)
    if (!m) return fill
    const a = Number(m[4])
    const s = [1, 3, 5].map((i) => parseInt(surface.slice(i, i + 2), 16))
    return `#${[1, 2, 3].map((i) => Math.round(a * Number(m[i]) + (1 - a) * s[i - 1]).toString(16).padStart(2, '0')).join('')}`
  }
  const textOnFills: [string, string][] = [
    ...['default', 'muted'].flatMap((text) =>
      ['default', 'default-hover', 'default-pressed', 'muted'].map((fill) => [text, fill] as [string, string])
    ),
    ...['accent', 'danger', 'success', 'warning', 'serious'].map((role) => [role, `${role}-muted`] as [string, string]),
  ]
  it.each(['light', 'dark'])('keeps text at 4.5:1 or more on every translucent fill over every %s surface', (theme) => {
    const value = (name: string) => (theme === 'dark' ? hex(name) : resolve(`var(${name})`))
    const low = ['base', 'raised', 'overlay'].flatMap((surface) => {
      const ground = value(`--co-semantic-surface-${surface}`)
      return textOnFills
        .map(([text, fill]) => {
          const ratio = contrast(value(`--co-semantic-color-text-${text}`), over(value(`--co-semantic-color-fill-${fill}`), ground))
          return [`text.${text} on fill.${fill} over surface.${surface}`, ratio] as const
        })
        .filter(([, ratio]) => ratio < 4.5)
    })
    expect(low).toEqual([])
  })

  it('makes raised surfaces lighter than the dark page (#356)', () => {
    expect(luminance(hex('--co-semantic-surface-raised'))).toBeGreaterThan(luminance(hex('--co-semantic-surface-base')))
  })

  // Density and theme change different groups, so a region can set both, in either order
  it('shares no variable with the density mode', () => {
    const density = new Set(block('density', 'compact').keys())
    expect([...dark.keys()].filter((name) => density.has(name))).toEqual([])
  })
})

describe('motion (#226)', () => {
  const reduced = block('motion', 'reduced')
  const mediaRoot = () => {
    const match = css.match(/@media \(prefers-reduced-motion: reduce\) \{\n {2}:root \{([\s\S]*?)\n {2}\}\n\}/)
    if (!match) throw new Error('no prefers-reduced-motion block in tokens.css')
    return declarations(match[1])
  }

  it('sets motion.distance to 0 under reduced, and keeps it at default', () => {
    expect(resolve('var(--co-semantic-motion-distance-sm)', reduced)).toBe('0')
    expect(rem(resolve('var(--co-semantic-motion-distance-sm)'))).toBeGreaterThan(0)
  })

  it('applies the reduced context to the whole page under prefers-reduced-motion', () => {
    expect([...mediaRoot()]).toEqual([...reduced])
  })

  it('leaves durations alone: they are shared with colour and opacity fades', () => {
    expect([...reduced.keys()].filter((name) => !name.startsWith('--co-semantic-motion-distance-'))).toEqual([])
  })

  // Accessibility wins (P2): a region can force reduced motion, never undo the user's setting
  it('has no standard block that could switch motion back on', () => {
    expect(css).not.toMatch(/\[data-co-motion="standard"\]\s*\{/)
  })
})

describe('screen (#484)', () => {
  const phone = block('screen', 'phone')
  const styles = ['display', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6']
  const parse = (style: string, overrides?: Map<string, string>) => {
    const [, weight, size, line] = resolve(`var(${cssVariableName(['semantic', 'typography', style])})`, overrides).match(/^(\d+) ([\d.]+rem)\/([\d.]+rem) /) ?? []
    return { weight, size: rem(size), line: rem(line) }
  }

  it('gives display and every heading its phone size and line height (decision 0069)', () => {
    expect(styles.map((style) => { const { size, line } = parse(style, phone); return [style, size, line] })).toEqual([
      ['display', 48, 48], ['h1', 32, 36], ['h2', 28, 36], ['h3', 24, 32], ['h4', 20, 28], ['h5', 18, 24], ['h6', 16, 24],
    ])
  })

  it('drops each one exactly one step on the type scale, and keeps its weight', () => {
    const scale = [...root.keys()].filter((name) => /^--co-base-font-size-\d+$/.test(name)).map((name) => rem(root.get(name) as string)).sort((a, b) => a - b)
    for (const style of styles) {
      const [from, to] = [parse(style), parse(style, phone)]
      expect([style, scale.indexOf(from.size) - scale.indexOf(to.size)]).toEqual([style, 1])
      expect([style, to.weight]).toEqual([style, from.weight])
    }
  })

  // The query's width is breakpoint.md, written as a value because a media query can't read a variable
  it('applies below breakpoint.md, on screens only, with no attribute', () => {
    const md = resolve('var(--co-semantic-breakpoint-md)')
    expect(css).toContain(`@media screen and (max-width: calc(${md} - 0.02px)) {`)
    expect(css).not.toMatch(/\[data-co-screen/)
  })

  // Agents read tokens/typography.md, not tokens.css, so it has to give the phone value too (#485)
  it('is listed for agents: each style gives its phone value, or says it has none', () => {
    const rows = readFileSync(join(__dirname, '../../tokens/typography.md'), 'utf8')
      .split('\n')
      .filter((line) => line.startsWith('| `typography.'))
      .map((line) => line.split('|').slice(1, -1).map((cell) => cell.trim().replace(/`/g, '')))
    expect(rows.length).toBeGreaterThan(styles.length)
    for (const [token, name, value, onPhones] of rows) {
      const resolved = resolve(`var(${name})`, phone)
      expect([token, onPhones]).toEqual([token, resolved === value ? 'No change' : resolved])
    }
    expect(rows.filter(([, , , onPhones]) => onPhones !== 'No change').map(([token]) => token.replace('typography.', ''))).toEqual(styles)
  })

  // WCAG 1.4.4: zooming a desktop page narrows it into the phone sizes, so text must still be able
  // to reach 200%. Browsers zoom to 500%, so no style may drop below 2/5 of its size.
  it('never drops a style so far that zoom cannot reach 200%', () => {
    expect(styles.filter((style) => parse(style, phone).size * 5 < parse(style).size * 2)).toEqual([])
  })
})
