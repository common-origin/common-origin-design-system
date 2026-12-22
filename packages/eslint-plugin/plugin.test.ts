/**
 * @jest-environment node
 */
// The product ESLint plugin (decision 0066, stage 3): each rule is caught in a fixture, and each
// message names the token to use instead
import fs from 'fs'
import path from 'path'
import { RuleTester } from 'eslint'
import tseslint from 'typescript-eslint'
import { ROLES as SYSTEM_ROLES } from '../../src/tokens/tokenRoles'

/* eslint-disable @typescript-eslint/no-require-imports -- the plugin is CommonJS, as it ships */
const plugin = require('./index.cjs')
const { ROLES } = require('./lib/roles.cjs')
const data = require('./lib/tokens.json')
const { buildData, OUT } = require('../../scripts/eslint-plugin-data.cjs')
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

describe('the plugin', () => {
  it('turns every rule on in its recommended config', () => {
    expect(Object.keys(plugin.configs.recommended.rules)).toEqual(Object.keys(plugin.rules).map((name) => `@common-origin/${name}`))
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
