/**
 * @jest-environment node
 */
import path from 'path'
import ts from 'typescript'
import { projectConfig, ROOT } from './tokenReads'
import { roleProblems, type RoleProblem } from './tokenRoles'

// A colour token is used only on the CSS property its name gives it (decision 0031, #236). The
// check traces every token read through the type checker (#229), follows its value to the property
// it's written to, and compares that with the role map in tokenRoles.ts. A value it can't follow
// fails, unless it's allow-listed below with a reason.

const HEADER = `
  import styled from 'styled-components'
  import tokens from '@/styles/tokens.json'
  const { color, surface } = tokens.semantic
`

// Each misuse writes one token to a property its role doesn't allow
const MISUSES: Record<string, [source: string, token: string, property: string]> = {
  textOnBackground: ['export const A = styled.div`background-color: ${color.text.default};`', 'semantic.color.text.default', 'background-color'],
  iconOnBorder: ['export const A = styled.div`border: 1px solid ${color.icon.default};`', 'semantic.color.icon.default', 'border'],
  borderOnBackground: ['export const style = { backgroundColor: color.border.default }', 'semantic.color.border.default', 'background-color'],
  fillOnText: ['export const A = styled.div`&:hover { color: ${color.fill.muted}; }`', 'semantic.color.fill.muted', 'color'],
  surfaceOnBorder: ['export const A = styled.div`border-color: ${surface.raised};`', 'semantic.surface.raised', 'border-color'],
  categoryOnBorder: ['export const A = styled.div`border-color: ${color.category.olive};`', 'semantic.color.category.olive', 'border-color'],
  // A component token is checked through the semantic token it references
  componentToken: ['export const A = styled.div`color: ${tokens.component.button.primary.backgroundColor};`', 'semantic.color.fill.emphasis', 'color'],
  // Followed through a lookup table and a function, to the property it lands on
  throughTable: [
    `const fills = { calm: color.fill.muted, loud: color.text.default }
     const pick = (tone: 'calm' | 'loud') => fills[tone]
     export const A = styled.div<{ $tone: 'calm' | 'loud' }>\`color: \${({ $tone }) => pick($tone)};\``,
    'semantic.color.fill.muted',
    'color',
  ],
  // Followed through a styled component's prop
  throughProp: [
    `const B = styled.div<{ $c: string }>\`border-color: \${({ $c }) => $c};\`
     export const A = () => <B $c={color.text.muted} />`,
    'semantic.color.text.muted',
    'border-color',
  ],
  // Followed through a shorthand property, even beside a correct use of the same variable
  throughShorthand: [
    `const text = color.fill.muted
     const row = ({ text }: { text: string }) => \`color: \${text};\`
     export const A = styled.div\`background-color: \${text}; \${row({ text })}\``,
    'semantic.color.fill.muted',
    'color',
  ],
  // A rest element may take the token, so it can't be told where it goes
  throughRest: [
    `const row = ({ background, ...others }: { background: string; text: string }) => \`background-color: \${background}; \${others.text}\`
     export const A = styled.div\`\${row({ background: color.fill.muted, text: color.fill.muted })}\``,
    'semantic.color.fill.muted',
    '?',
  ],
  // Fails closed: nothing shows where an exported value goes
  unknownProperty: ['export const value = color.text.default', 'semantic.color.text.default', '?'],
}

// Correct uses, including every way the check follows a value
const CLEAN: Record<string, string> = {
  text: 'export const A = styled.div`color: ${color.text.default};`',
  icon: 'export const A = styled.svg`fill: ${color.icon.muted}; stroke: ${color.icon.muted}; color: ${color.icon.muted};`',
  border: 'export const A = styled.div`border: 1px solid ${color.border.default}; outline-color: ${color.border.focus};`',
  fill: 'export const A = styled.div`background-color: ${color.fill.muted}; background: ${color.fill.none};`',
  surface: 'export const A = styled.div`background-color: ${surface.raised};`',
  category: 'export const A = styled.div`color: ${color.category["olive-text"]}; background-color: ${color.category["olive-muted"]};`',
  styleObject: 'export const A = () => <div style={{ color: color.text.muted, backgroundColor: color.fill.muted }} />',
  conditional: 'export const A = styled.div<{ $on: boolean }>`color: ${({ $on }) => ($on ? color.text.accent : color.text.default)};`',
  cssString: `export const A = styled.div<{ $on: boolean }>\`
    \${({ $on }) => $on && \`
      background-color: \${color.fill.accent};
      color: \${color.text['on-fill']};
    \`}
  \``,
  variable: `export const A = styled.div<{ $on: boolean }>\`
    \${({ $on }) => {
      let background
      if ($on) background = color.fill.accent
      else background = color.fill.muted
      return \`background-color: \${background};\`
    }}
  \``,
  helper: `const row = ({ background, text }: { background: string; text?: string }) =>
      text ? \`background-color: \${background}; color: \${text};\` : \`background-color: \${background};\`
    export const A = styled.div\`\${row({ background: color.fill.muted, text: color.text.accent })}\``,
}

const FIXTURES = {
  ...Object.fromEntries(Object.entries(MISUSES).map(([name, [source]]) => [name, source])),
  ...Object.fromEntries(Object.entries(CLEAN).map(([name, source]) => [`clean_${name}`, source])),
}

const fileOf = (name: string) => path.join(ROOT, 'src/__tokenRolesFixtures__', `${name}.tsx`)

function fixtureProgram() {
  const config = projectConfig()
  const host = ts.createCompilerHost(config.options)
  const virtual = new Map(Object.entries(FIXTURES).map(([name, text]) => [fileOf(name), HEADER + text]))
  const { fileExists, readFile, getSourceFile } = host
  host.fileExists = (file) => virtual.has(file) || fileExists(file)
  host.readFile = (file) => virtual.get(file) ?? readFile(file)
  host.getSourceFile = (file, language, ...rest) => {
    const text = virtual.get(file)
    return text === undefined ? getSourceFile(file, language, ...rest) : ts.createSourceFile(file, text, language, true, ts.ScriptKind.TSX)
  }
  return ts.createProgram([...virtual.keys(), path.join(ROOT, 'src/types/tokens.ts')], config.options, host)
}

describe('token role check (decision 0031, #236)', () => {
  let found: Map<string, string[]>

  beforeAll(() => {
    const problems = roleProblems(fixtureProgram(), (source) => source.fileName.includes('__tokenRolesFixtures__'))
    found = new Map()
    for (const problem of problems) {
      const name = path.basename(problem.file, '.tsx')
      found.set(name, [...(found.get(name) ?? []), `${problem.semantic} on ${problem.property}`])
    }
  }, 120_000)

  it.each(Object.entries(MISUSES))('flags a token on a property its role does not allow: %s', (name, [, token, property]) => {
    expect(found.get(name)).toEqual([`${token} on ${property}`])
  })

  it.each(Object.keys(CLEAN))('passes a token on its own property: %s', (name) => {
    expect(found.get(`clean_${name}`)).toBeUndefined()
  })
})

// Reads the check can't follow, and departures from the role map, each with its reason. A
// departure needs the owner's approval (#236). Every entry must still match a problem, so a
// fixed read takes its entry with it.
type Allowed = { file: string; token?: RegExp; property?: RegExp; how?: RoleProblem['how']; reason: string }

const ALLOWED: Allowed[] = [
  // Whole-set reads: they hand the token set on as data, not as CSS
  { file: 'src/tokens.ts', how: 'escape', reason: 'Publishes the whole token set' },
  { file: 'src/lib/cssTokens.ts', how: 'escape', reason: 'Builds the CSS-variable mirror of the whole token set (decision 0041)' },
  { file: 'src/lib/tokenAliases.ts', reason: 'Maps the 2.x names to their 0031 replacements, as data' },
  { file: 'src/lib/docgen/tokenPaths.ts', how: 'escape', reason: 'Resolves token-path strings for the docs pages' },
  { file: 'pages/tokens.tsx', how: 'escape', reason: 'The tokens page lists every token in a group as a swatch' },
  {
    file: 'src/page-components/Meta.tsx',
    token: /^semantic\.surface\.base$/,
    property: /^\?$/,
    reason: "The theme-color meta tag gives the browser's chrome the page's surface (#360)",
  },

  // Departures, approved by the owner (#236)
  // An edge in the element's own fill colour, so the shape reads as one solid piece
  { file: 'src/components/atoms/Tag/Tag.tsx', token: /^semantic\.color\.fill\.emphasis$/, property: /^border$/, reason: "The emphasis tag's edge matches its fill" },
  {
    file: 'src/components/molecules/Checkbox/SelectableInputBase.tsx',
    token: /^semantic\.color\.fill\.inverse$/,
    property: /^border-color$/,
    reason: "A checked box's edge matches its fill, so the box reads as solid",
  },
  {
    file: 'src/components/molecules/Slider/Slider.tsx',
    token: /^semantic\.color\.(fill\.emphasis|icon\.disabled)$/,
    property: /^border$/,
    reason: "The thumb's ring matches the value track's fill, enabled and disabled",
  },
  // The disabled value track: no disabled fill is darker than the empty track
  {
    file: 'src/components/molecules/Slider/Slider.tsx',
    token: /^semantic\.color\.icon\.disabled$/,
    property: /^background-color$/,
    reason: 'The disabled value track takes the disabled icon colour, so it stays distinct from the empty track (fill.disabled)',
  },
  // Marks drawn with CSS boxes: the property draws a shape, not an edge or a fill
  {
    file: 'src/components/molecules/Checkbox/SelectableInputBase.tsx',
    token: /^semantic\.color\.text\.inverse$/,
    property: /^(border|background-color)$/,
    reason: 'The checkmark (two borders) and the indeterminate dash (a filled box) are marks in the text colour on the fill',
  },
  {
    file: 'src/components/molecules/Slider/Slider.tsx',
    token: /^semantic\.color\.fill\.emphasis$/,
    property: /^border-top$/,
    reason: "The value tooltip's arrow is a CSS triangle: its border draws the tooltip's fill",
  },
  // Scrollbar thumbs: a thin bar in the border colour
  ...['Modal/Modal', 'Sheet/Sheet', 'TabBar/TabBar'].map((name) => ({
    file: `src/components/molecules/${name}.tsx`,
    token: /^semantic\.color\.border\.default$/,
    property: /^background$/,
    reason: 'The scrollbar thumb is a thin bar in the border colour, drawn as a background',
  })),
  // A ring in the page colour, cutting the badge out from what it overlaps
  { file: 'src/components/atoms/Badge/Badge.tsx', token: /^semantic\.surface\.base$/, property: /^box-shadow$/, reason: 'The ring cuts the badge out from what it overlaps in the page colour' },
  // The primary button's state layer mixes its text colour into the fill (Button's tokens)
  ...['Button/Button', 'IconButton/IconButton'].map((name) => ({
    file: `src/components/atoms/${name}.tsx`,
    token: /^component\.button\.(hover|active)\.backgroundColor$/,
    property: /^background-color$/,
    reason: "Hover and pressed mix the button's text colour into its fill at the state opacity",
  })),
  // Category colours aren't split by property until #196 decides the data palette
  {
    file: 'src/components/atoms/CategoryLabel/CategoryLabel.tsx',
    token: /^semantic\.color\.category\.[a-z]+$/,
    property: /^border-color$/,
    reason: "An outlined label's edge takes its hue's base step",
  },
  // Docs site
  {
    file: 'src/page-components/Footer/Footer.tsx',
    token: /^semantic\.color\.text\.inverse$/,
    property: /^outline$/,
    reason: "The logo link's focus ring on the dark footer takes the footer's text colour; no border token is light on a dark fill",
  },
]

describe('colour tokens are used on the property their role allows', () => {
  let problems: RoleProblem[]

  beforeAll(() => {
    const config = projectConfig()
    problems = roleProblems(ts.createProgram(config.fileNames, config.options), (source) => {
      const file = path.relative(ROOT, source.fileName)
      return /^(src|pages)\//.test(file) && !/^src\/(tokens|styles)\//.test(file) && !/\.test\.tsx?$/.test(file)
    })
  }, 300_000)

  const allowedBy = (problem: RoleProblem) =>
    ALLOWED.find(
      (entry) =>
        entry.file === problem.file &&
        (!entry.how || entry.how === problem.how) &&
        (!entry.token || entry.token.test(problem.token) || entry.token.test(problem.semantic)) &&
        (!entry.property || entry.property.test(problem.property))
    )

  it('in components, the docs site and their helpers', () => {
    const unexpected = problems
      .filter((problem) => !allowedBy(problem))
      .map(({ file, line, token, semantic, property, how }) => {
        const through = token === semantic ? '' : ` (through ${token})`
        return `${file}:${line} ${semantic}${through} on ${property === '?' ? 'a property that cannot be told' : property}${how === 'exact' ? '' : ` [${how}]`}`
      })
    expect([...new Set(unexpected)]).toEqual([])
  })

  it('keeps the allow-list current: every entry still matches a problem', () => {
    const used = new Set(problems.map(allowedBy))
    expect(ALLOWED.filter((entry) => !used.has(entry)).map((entry) => `${entry.file} ${entry.token ?? ''}`)).toEqual([])
  })
})
