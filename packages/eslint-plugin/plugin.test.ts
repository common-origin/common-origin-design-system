/**
 * @jest-environment node
 */
// The product ESLint plugin (decision 0066, stage 3): each rule is caught in a fixture, and each
// message names the token to use instead
import { execFileSync } from 'child_process'
import fs from 'fs'
import path from 'path'
import { RuleTester } from 'eslint'
import tseslint from 'typescript-eslint'
import { ROLES as SYSTEM_ROLES } from '../../src/tokens/tokenRoles'

/* eslint-disable @typescript-eslint/no-require-imports -- the plugin is CommonJS, as it ships */
const plugin = require('./index.cjs')
const { ROLES } = require('./lib/roles.cjs')
const data = require('./lib/tokens.json')
const { buildData, OUT, buildComponents, COMPONENTS_OUT } = require('../../scripts/eslint-plugin-data.cjs')
const manifest = require('../../components.json')
/* eslint-enable @typescript-eslint/no-require-imports */

RuleTester.describe = describe
RuleTester.it = it
RuleTester.itOnly = it.only

const tester = new RuleTester({
  languageOptions: {
    parser: tseslint.parser,
    parserOptions: { ecmaFeatures: { jsx: true } },
  },
})

const IMPORT = "import { tokens } from '@common-origin/design-system'\n"
const rule = (name: string) => plugin.rules[name]

tester.run('no-raw-color', rule('no-raw-color'), {
  valid: [
    IMPORT + 'const A = styled.div`color: ${tokens.semantic.color.text.default};`',
    "const a = <a href='#top'>Top</a>",
    "const issue = { title: 'Fixed in #196' }",
    "const label = 'Fixed in #196'",
    'const A = styled.div`transition: opacity 200ms;`',
  ],
  invalid: [
    {
      code: "const style = { color: '#222' }",
      errors: [{ message: 'Hard-coded colour #222. Use tokens.semantic.color.text.default or tokens.semantic.color.icon.default, which is the same colour.' }],
    },
    {
      code: 'const A = styled.div`background-color: #FCFCFC;`',
      errors: [{ message: /^Hard-coded colour #FCFCFC\. Use tokens\.semantic\.(surface|color\.fill)\./ }],
    },
    {
      code: "const style = { border: '1px solid #123456' }",
      errors: [{ message: 'Hard-coded colour #123456. Use a border token: tokens.semantic.color.border.* (TOKENS.md lists them).' }],
    },
    {
      code: "const BRAND = 'rgb(1, 2, 3)'",
      errors: [{ message: /^Hard-coded colour rgb\(1, 2, 3\)\. Use a semantic colour token: tokens\.semantic\.color\.text\.\* for text/ }],
    },
    {
      code: "const A = styled.div<{ $on: boolean }>`color: ${({ $on }) => ($on ? '#ff0000' : 'inherit')};`",
      errors: [{ message: 'Hard-coded colour #ff0000. Use a color token: tokens.semantic.color.text.* or tokens.semantic.color.icon.* (TOKENS.md lists them).' }],
    },
    {
      code: 'const A = <div style={{ boxShadow: "0 1px 2px rgba(0,0,0,.2)" }} />',
      errors: [{ message: /^Hard-coded colour rgba\(0,0,0,\.2\)\. Use a semantic colour token/ }],
    },
  ],
})

tester.run('no-raw-spacing', rule('no-raw-spacing'), {
  valid: [
    IMPORT + 'const A = styled.div`padding: ${tokens.semantic.space.inset.md};`',
    "const style = { padding: 0, margin: '0 auto', gap: '50%' }",
    'const style = { width: 24 }',
    'const A = styled.div`width: 24px;`',
  ],
  invalid: [
    {
      code: "const style = { padding: '24px' }",
      errors: [{ message: "Hard-coded spacing 24px on padding. Use tokens.semantic.space.inset['2xl'] (24px) or tokens.semantic.space['600'] (24px)." }],
    },
    {
      code: 'const style = { gap: 16 }',
      errors: [{ message: "Hard-coded spacing 16 on gap. Use tokens.semantic.space['400'] (16px)." }],
    },
    {
      code: 'const A = styled.div`margin: 8px 1rem;`',
      errors: [
        { message: "Hard-coded spacing 8px on margin. Use tokens.semantic.space['200'] (8px)." },
        { message: "Hard-coded spacing 1rem on margin. Use tokens.semantic.space['400'] (16px)." },
      ],
    },
    {
      code: "const style = { marginTop: '10px' }",
      errors: [
        {
          message:
            "Hard-coded spacing 10px on margin-top. It's off the 4px grid: use the nearest token, tokens.semantic.space['200'] (8px) or tokens.semantic.space['300'] (12px).",
        },
      ],
    },
    {
      code: 'const style = { marginLeft: -8 }',
      errors: [{ message: "Hard-coded spacing -8 on margin-left. Use tokens.semantic.space['200'] (8px). Negate it with calc(-1 * token)." }],
    },
  ],
})

tester.run('no-raw-z-index', rule('no-raw-z-index'), {
  valid: [
    'const style = { zIndex: 1 }',
    'const style = { zIndex: -1 }',
    'const A = styled.div`z-index: 0;`',
    IMPORT + 'const style = { zIndex: tokens.semantic.layer.modal }',
  ],
  invalid: [
    {
      code: 'const style = { zIndex: 10 }',
      errors: [{ message: 'Hard-coded z-index 10. Use tokens.semantic.layer.sticky. Only -1, 0 and 1 may be literals, for stacking inside one component.' }],
    },
    {
      code: 'const A = styled.div`z-index: 2;`',
      errors: [{ message: /^Hard-coded z-index 2\. Use the layer it belongs to: tokens\.semantic\.layer\.sticky \(10\), / }],
    },
  ],
})

tester.run('no-base-tokens', rule('no-base-tokens'), {
  valid: [IMPORT + 'const a = tokens.semantic.space.inset.md'],
  invalid: [
    {
      code: IMPORT + "const a = tokens.base.border.radius['1']",
      errors: [
        {
          message:
            "tokens.base.border.radius['1'] is a base token, which only builds semantic tokens (P3). Use the semantic token built on it: tokens.semantic.radius.xs.",
        },
      ],
    },
    {
      code: IMPORT + 'const name = "white"\nconst a = tokens.base.color[name]',
      errors: [{ message: /^tokens\.base\.color\[…\] is a base token/ }],
    },
    {
      // Followed through destructuring
      code: IMPORT + 'const { base } = tokens\nconst a = base.dimension',
      errors: [{ message: 'tokens.base.dimension is a base token, which only builds semantic tokens (P3). Use the semantic token for the job (TOKENS.md lists them by role).' }],
    },
  ],
})

const withDeprecated = plugin.createPlugin({
  ...data,
  deprecated: { 'semantic.color.text.old': { reason: 'Renamed in 4.1.', replacedBy: 'semantic.color.text.default' } },
})

tester.run('no-deprecated-tokens', withDeprecated.rules['no-deprecated-tokens'], {
  valid: [IMPORT + 'const a = tokens.semantic.color.text.default'],
  invalid: [
    {
      code: "import tokens from '@common-origin/design-system/tokens'\nconst { color } = tokens.semantic\nconst a = color.text.old",
      errors: [{ message: 'tokens.semantic.color.text.old is deprecated: Renamed in 4.1. Use tokens.semantic.color.text.default.' }],
    },
  ],
})

tester.run('token-role', rule('token-role'), {
  valid: [
    IMPORT + 'const A = styled.div`color: ${tokens.semantic.color.text.default}; border: 1px solid ${tokens.semantic.color.border.default};`',
    IMPORT + 'const style = { backgroundColor: tokens.semantic.surface.raised }',
    // A lookup table is not a style
    IMPORT + 'const tones = { danger: tokens.semantic.color.text.danger }',
    // Not tokens from the package
    "import { tokens } from './theme'\nconst A = styled.div`background: ${tokens.semantic.color.text.default};`",
  ],
  invalid: [
    {
      code: IMPORT + 'const A = styled.div`background-color: ${tokens.semantic.color.text.default};`',
      errors: [
        {
          message:
            'tokens.semantic.color.text.default is a text colour, not for background-color (decision 0031). Use tokens.semantic.color.fill.* or tokens.semantic.surface.*.',
        },
      ],
    },
    {
      code: IMPORT + 'const { color } = tokens.semantic\nconst style = { borderColor: color.fill.muted }',
      errors: [{ message: /^tokens\.semantic\.color\.fill\.muted is a fill \(background\) colour, not for border-color/ }],
    },
    {
      code: IMPORT + 'const A = styled.div<{ $on: boolean }>`color: ${({ $on }) => ($on ? tokens.semantic.color.border.focus : "inherit")};`',
      errors: [{ message: /^tokens\.semantic\.color\.border\.focus is a border colour, not for color/ }],
    },
    {
      // A property after another interpolation in the same declaration
      code: IMPORT + 'const A = styled.div`border: ${(p) => p.w} solid ${tokens.semantic.color.text.default};`',
      errors: [{ message: /^tokens\.semantic\.color\.text\.default is a text colour, not for border/ }],
    },
    {
      // A computed key: judged by the part before it
      code: IMPORT + 'const style = (tone: string) => ({ backgroundColor: tokens.semantic.color.border[tone] })',
      errors: [{ message: /^tokens\.semantic\.color\.border\[…\] is a border colour, not for background-color/ }],
    },
    {
      // A divider drawn as a box: the message names the component
      code: IMPORT + "const a = <div style={{ height: '1px', backgroundColor: tokens.semantic.color.border.default }} />",
      errors: [
        {
          message:
            'tokens.semantic.color.border.default is a border colour, not for background-color (decision 0031). For a line, use the Divider component or a border. Use tokens.semantic.color.fill.* or tokens.semantic.surface.*.',
        },
      ],
    },
  ],
})

const component = (element: string, components: string) =>
  `${element} is built by hand: use ${components} from @common-origin/design-system. Read ${components.includes(' or ') ? 'their entries' : 'its entry'} in COMPONENTS.md first.`
const ALL_INPUTS = 'TextField, Button, Switch, Checkbox, SearchField, PasswordField, NumberInput or Slider'

tester.run('prefer-component', rule('prefer-component'), {
  valid: [
    "import { Button } from '@common-origin/design-system'\nconst a = <Button>Go</Button>",
    // Elements the system has no component for
    'const a = <div><span /><input type="date" /><input type="radio" /><textarea /></div>',
    'const A = styled.div`display: flex;`',
    'const A = styled(Button)`margin: 0;`',
    // Something else called styled
    "const a = theme.styled.button",
  ],
  invalid: [
    { code: 'const a = <button>Go</button>', errors: [{ message: component('<button>', 'Button or IconButton') }] },
    { code: 'const a = <input type="checkbox" />', errors: [{ message: component('<input type="checkbox">', 'Checkbox') }] },
    { code: 'const a = <input type="checkbox" role="switch" />', errors: [{ message: component('<input type="checkbox">', 'Switch') }] },
    { code: 'const a = <input />', errors: [{ message: component('<input>', 'TextField') }] },
    { code: 'const a = <input type="email" />', errors: [{ message: component('<input type="email">', 'TextField') }] },
    { code: "const a = <input type={'search'} />", errors: [{ message: component('<input type="search">', 'SearchField') }] },
    { code: 'const a = <input type="password" />', errors: [{ message: component('<input type="password">', 'PasswordField') }] },
    { code: 'const a = <input type="number" />', errors: [{ message: component('<input type="number">', 'NumberInput') }] },
    { code: 'const a = <input type="range" />', errors: [{ message: component('<input type="range">', 'Slider') }] },
    { code: 'const a = <input type="submit" />', errors: [{ message: component('<input type="submit">', 'Button') }] },
    { code: 'const a = <input type={kind} />', errors: [{ message: component('<input>', ALL_INPUTS) }] },
    { code: 'const a = <select />', errors: [{ message: component('<select>', 'Dropdown') }] },
    { code: 'const a = <hr />', errors: [{ message: component('<hr>', 'Divider') }] },
    { code: 'const a = <dialog open />', errors: [{ message: component('<dialog>', 'Modal') }] },
    { code: 'const a = <ul><li>a</li></ul>', errors: [{ message: component('<ul>', 'List') }] },
    { code: 'const a = <ol />', errors: [{ message: component('<ol>', 'List') }] },
    { code: 'const a = <table />', errors: [{ message: component('<table>', 'List') }] },
    { code: 'const A = styled.button`cursor: pointer;`', errors: [{ message: component('styled.button', 'Button or IconButton') }] },
    { code: 'const A = styled.table({ width: "100%" })', errors: [{ message: component('styled.table', 'List') }] },
    { code: "const A = styled.input.attrs({ type: 'checkbox' })``", errors: [{ message: component('styled.input', 'Checkbox') }] },
    { code: "const A = styled.input.attrs({ type: 'checkbox', role: 'switch' })``", errors: [{ message: component('styled.input', 'Switch') }] },
    { code: 'const A = styled.input``', errors: [{ message: component('styled.input', ALL_INPUTS) }] },
    { code: "const A = styled('hr')``", errors: [{ message: component("styled('hr')", 'Divider') }] },
  ],
})

// CSS files, through @eslint/css and the css config, as a product runs them. @eslint/css is an ES
// module, which Jest can't load here, so ESLint runs in Node
function lintCss(files: string[]) {
  const script = `
    const { ESLint } = require('eslint')
    const plugin = require(${JSON.stringify(path.join(__dirname, 'index.cjs'))})
    const files = ${JSON.stringify(files)}
    ;(async () => {
      const config = plugin.configs.css
      const eslint = new ESLint({ overrideConfigFile: true, overrideConfig: [config] })
      const results = []
      for (const text of files) results.push((await eslint.lintText(text, { filePath: 'a.css' }))[0].messages.map((m) => m.ruleId + ': ' + m.message))
      const { plugins, ...rest } = config
      console.log(JSON.stringify({ results, config: { ...rest, plugins: Object.keys(plugins) } }))
    })().catch((error) => { console.error(error); process.exit(1) })`
  const out = execFileSync(process.execPath, ['-e', script], { cwd: path.join(__dirname, '../..'), encoding: 'utf8' })
  return JSON.parse(out)
}

describe('the css config', () => {
  const cases: [string, string[]][] = [
    ['.a { color: var(--co-semantic-color-text-default); transition: opacity 200ms; width: 24px; margin: 0; z-index: 1; }', []],
    [
      '.a { color: #222; }',
      ['no-raw-color: Hard-coded colour #222. Use var(--co-semantic-color-text-default) or var(--co-semantic-color-icon-default), which is the same colour.'],
    ],
    ['.a { border: 1px solid #123456; }', ['no-raw-color: Hard-coded colour #123456. Use a border token: var(--co-semantic-color-border-*) (TOKENS.md lists them).']],
    [
      '.a { --brand: rgb(1, 2, 3); }',
      [
        'no-raw-color: Hard-coded colour rgb(1, 2, 3). Use a semantic colour token: var(--co-semantic-color-text-*) for text, var(--co-semantic-color-fill-*) or var(--co-semantic-surface-*) for backgrounds, var(--co-semantic-color-border-*) for borders, var(--co-semantic-color-icon-*) for icons.',
      ],
    ],
    [
      '.a { padding: 24px 7px; }',
      [
        'no-raw-spacing: Hard-coded spacing 24px on padding. Use var(--co-semantic-space-inset-2xl) (24px) or var(--co-semantic-space-600) (24px).',
        "no-raw-spacing: Hard-coded spacing 7px on padding. It's off the 4px grid: use the nearest token, var(--co-semantic-space-100) (4px) or var(--co-semantic-space-200) (8px).",
      ],
    ],
    ['.a { margin-top: -1rem; }', ['no-raw-spacing: Hard-coded spacing -1rem on margin-top. Use var(--co-semantic-space-400) (16px). Negate it with calc(-1 * var(…)).']],
    ['.a { z-index: 10; }', ['no-raw-z-index: Hard-coded z-index 10. Use var(--co-semantic-layer-sticky). Only -1, 0 and 1 may be literals, for stacking inside one component.']],
  ]
  let run: { results: string[][]; config: Record<string, unknown> }
  beforeAll(() => {
    run = lintCss(cases.map(([code]) => code))
  })

  it('checks .css files with the CSS language and the raw-value rules', () => {
    expect(run.config).toEqual({
      name: '@common-origin/css',
      files: ['**/*.css'],
      language: 'css/css',
      plugins: ['css', '@common-origin'],
      rules: { '@common-origin/no-raw-color': 'error', '@common-origin/no-raw-spacing': 'error', '@common-origin/no-raw-z-index': 'error' },
    })
  })

  it.each(cases.map(([code, messages], i) => [code, messages, i] as const))('%s', (_code, messages, i) => {
    expect(run.results[i]).toEqual(messages.map((m) => `@common-origin/${m}`))
  })
})

describe('the plugin', () => {
  it('turns every rule on in its recommended config: prefer-component as a warning, the rest as errors', () => {
    expect(plugin.configs.recommended.rules).toEqual(
      Object.fromEntries(Object.keys(plugin.rules).map((name) => [`@common-origin/${name}`, name === 'prefer-component' ? 'warn' : 'error']))
    )
  })

  it('names CSS variables that tokens.css defines', () => {
    const defined = new Set(fs.readFileSync(path.join(__dirname, '../../src/styles/tokens.css'), 'utf8').match(/--co-[\w-]+(?=:)/g))
    const tokens = [...Object.keys(data.colours), ...Object.keys(data.space), ...Object.keys(data.layer)]
    const missing = tokens.map((token) => `--co-${token.split('.').join('-')}`).filter((name) => !defined.has(name))
    expect(missing).toEqual([])
  })

  it("maps elements only to components in the manifest, and each to one in prefer-component's map", () => {
    const names = new Set(manifest.components.map((c: { name: string }) => c.name))
    const named = buildComponents().elements.flatMap((entry: { components: string[] }) => entry.components)
    expect(named.filter((name: string) => !names.has(name))).toEqual([])
  })

  it('declares @eslint/css as an optional peer, so a strict installer lets the css config load it', () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const pkg = require('./package.json')
    expect(pkg.peerDependencies['@eslint/css']).toBeDefined()
    expect(pkg.peerDependenciesMeta['@eslint/css']).toEqual({ optional: true })
  })

  // In Node, with Node's own loader made to fail as it would: Jest loads modules its own way
  it("says how to install @eslint/css only when it isn't installed, and passes on any other failure", () => {
    const messageWhen = (code: string, message: string) =>
      execFileSync(
        process.execPath,
        [
          '-e',
          `const Module = require('module')
          const load = Module._load
          Module._load = function (request, ...rest) {
            if (request === '@eslint/css') throw Object.assign(new Error(${JSON.stringify(message)}), { code: ${JSON.stringify(code)} })
            return load.call(this, request, ...rest)
          }
          try { require(${JSON.stringify(path.join(__dirname, 'index.cjs'))}).configs.css } catch (error) { console.log(error.message) }`,
        ],
        { encoding: 'utf8' }
      ).trim()
    expect(messageWhen('MODULE_NOT_FOUND', "Cannot find module '@eslint/css'")).toBe(
      '@common-origin/eslint-plugin: configs.css needs @eslint/css. Install it: npm install --save-dev @eslint/css'
    )
    expect(messageWhen('ERR_REQUIRE_ESM', 'require() of ES Module not supported')).toBe(
      "@common-origin/eslint-plugin: configs.css couldn't load @eslint/css (it needs Node 20.19 or later): require() of ES Module not supported"
    )
  })

  it('has an up-to-date element map: run npm run build:eslint-plugin and commit the result', () => {
    const committed = JSON.parse(fs.readFileSync(path.join(__dirname, '../..', COMPONENTS_OUT), 'utf8'))
    expect(committed).toEqual(buildComponents())
  })

  it("keeps the system's role map (src/tokens/tokenRoles.ts)", () => {
    const shape = (roles: { name: string; tokens: RegExp; properties: RegExp }[]) =>
      roles.map(({ name, tokens, properties }) => [name, tokens.source, properties.source])
    expect(shape(ROLES)).toEqual(shape(SYSTEM_ROLES))
  })

  it('has up-to-date token data: run npm run build:eslint-plugin and commit the result', () => {
    const committed = JSON.parse(fs.readFileSync(path.join(__dirname, '../..', OUT), 'utf8'))
    expect(committed).toEqual(buildData())
  })
})
