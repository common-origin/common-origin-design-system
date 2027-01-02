#!/usr/bin/env node
/**
 * Fails if a hand-written doc names a token, CSS variable or icon that doesn't exist, or a colour
 * no token has (#491). `verify-docs.cjs` checks files and scripts; this checks the system's facts.
 *
 * In Markdown it checks inline code and code blocks for:
 * - CSS variables (`--co-…`), full token paths (`semantic.color.text.muted`) and type paths
 *   (`Tokens['semantic']['color']`)
 * - short token names in inline code (`fill.muted`, `surface.base`, `gray.1200`), which are paths
 *   below `semantic`, `semantic.color`, `base` or `base.color`
 * - icon names in `iconName="…"` and `<Icon name="…">`
 * - hex colours
 * In `.docs.tsx` files and the docs site's guides it checks the same, with the short names found in
 * their plain prose (`text.accent on fill.accent-muted`). The compiler checks their props.
 *
 * A single word, such as `muted` after `color.text`, is too ambiguous to check, so write the
 * short name in full where you can.
 *
 * A Markdown line ending in `<!-- verify-names-ignore: reason -->` is skipped, for a name that's
 * deliberately not a token, such as one that could be added.
 */
const fs = require('fs')
const path = require('path')
const { execFileSync } = require('child_process')

const root = path.resolve(__dirname, '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')

const tokens = JSON.parse(read('src/styles/tokens.json'))
const variables = new Set([...read('src/styles/tokens.css').matchAll(/(--co-[\w-]+):/g)].map(match => match[1]))
const icons = new Set(Object.keys(JSON.parse(read('src/styles/iconDrawings.json'))))

// Files these checks don't read, each with the reason
const SKIP = [
  [/^CHANGELOG\.md$|^MIGRATION-V\d+\.md$|^docs\/release-notes\//, 'history: it names what was true then'],
  [/^docs\/foundation\/decisions\//, 'history: a decision and its line in the index name what was true when it was made'],
  [/^(TOKENS|COMPONENTS)\.md$|^(tokens|components)\//, 'generated, and its own tests keep it current'],
  [/^\.github\//, 'older guidance, being retired in #495; the foundation wins over it'],
  [/^evals\//, 'prompts and fixtures for the agent evals, not docs'],
]

const WHERE_SHORT_NAMES_START = [tokens.semantic, tokens.semantic.color, tokens.semantic.motion, tokens.base, tokens.base.color]
// Groups that no longer exist but that older text still names, so a stale one isn't read as a word
const RETIRED_GROUPS = ['background', 'neutral', 'interactive', 'zIndex', 'shadow', 'layout']
const RETIRED_KEYS = /(?<![\w.-])(?:interactive(?:-(?:subtle|hover|active|strong))+|(?:hover|active|inverse)-overlay)(?![\w-])/g
const shortNameGroups = new Set([...WHERE_SHORT_NAMES_START.flatMap(Object.keys), ...RETIRED_GROUPS])
// `base.md`, `tokens.json`: file names, unless the token exists (`radius.md` and `size.control.md`)
const FILE_NAME = /\.(md|mdx|json|css|tsx?|jsx?|[cm]js|hbs|sh|ya?ml|svg)$/

const resolve = (from, keys) => keys.reduce((node, key) => (node && typeof node === 'object' ? node[key] : undefined), from)
const allHex = new Set()
const collectHex = text => {
  for (const [hex] of text.matchAll(/#[0-9a-f]{3,8}\b/gi)) allHex.add(hex.toLowerCase())
}
for (const file of ['tokens.json', 'tokens.theme-dark.json', 'tokens.screen-phone.json']) collectHex(read(`src/styles/${file}`))
allHex.add('#000000') // the logo, the only pure black (docs/foundation/brand.md)

/** `space.inset.{xs…2xl}`, `color.category.*` and `size.{n}`: the keys before the first pattern */
const fixedKeys = name => {
  const keys = name.split('.')
  const pattern = keys.findIndex(key => /[{}*…<>]/.test(key))
  return pattern === -1 ? keys : keys.slice(0, pattern)
}

// The colour groups, and the groups that read as tokens in plain prose. `size` and `border` are
// also props and objects in code, so they aren't here
const PROSE_NAME = /(?<![\w.$/[{-])(?:color\.)?(?:text|fill|icon|surface|radius|background|interactive)\.[a-z0-9]+(?:-[a-z0-9]+)*(?![\w(.-]*[(=])/g

/** The names in one line that don't exist. `inlineCode` and `prose` say where short names are */
function checkLine(line, { inlineCode, prose }) {
  const wrong = []
  for (const [name] of line.matchAll(/--co-[a-z0-9]+(?:-[a-z0-9]+)*(?:-?[*{<…])?/g)) {
    const clean = name.replace(/-?[*{<…]$/, '')
    const exists = clean === name ? variables.has(name) : [...variables].some(variable => variable.startsWith(`${clean}-`))
    if (!exists) wrong.push(`CSS variable ${name}`)
  }
  for (const [, name] of line.matchAll(/(?<![\w/@.-])(?:tokens\.)?((?:base|semantic|component)(?:\.[\w-]+|\[(?:\d+|'[\w-]+'|"[\w-]+")\])+)/g)) {
    const keys = name.replace(/\[['"]?([\w-]+)['"]?\]/g, '.$1').split('.')
    if (FILE_NAME.test(name) && keys.length < 3) continue
    if (resolve(tokens, keys) === undefined) wrong.push(`token ${name}`)
  }
  for (const [, tier, rest] of line.matchAll(/\[['"](base|semantic|component)['"]\]((?:\[['"][\w-]+['"]\])+)/g)) {
    const keys = [tier, ...[...rest.matchAll(/['"]([\w-]+)['"]/g)].map(match => match[1])]
    if (resolve(tokens, keys) === undefined) wrong.push(`token ${keys.join('.')}`)
  }
  for (const match of line.matchAll(/(?:iconName=|<Icon\s[^>]*?\bname=)"([^"]+)"/g)) {
    if (/^\w+$/.test(match[1]) && !icons.has(match[1])) wrong.push(`icon "${match[1]}"`)
  }
  for (const [, before, hex] of line.replace(/\]\([^)]*\)/g, ']').matchAll(/(.{0,7})(?<![\w&/])(#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4}))(?![\w-])/gi)) {
    // #123 is an issue, unless it's written as a value: '#666', or 1px solid #666
    if (/^#\d{3,4}$/.test(hex) && !/(['"]|solid |dashed |color: )$/.test(before)) continue
    if (!allHex.has(hex.toLowerCase())) wrong.push(`colour ${hex}, which no token has`)
  }
  for (const [name] of line.matchAll(RETIRED_KEYS)) wrong.push(`token ${name}`)
  const shortNames = [
    ...(inlineCode ? [...line.matchAll(/`([^`\s]+)`/g)].map(match => match[1]) : []),
    ...(prose ? [...line.matchAll(PROSE_NAME)].map(match => match[0]) : []),
  ]
  for (const name of shortNames) {
    if (!/^[a-z][\w-]*(\.[\w{}*…<>,-]+)+$/i.test(name)) continue
    const keys = fixedKeys(name)
    if (!shortNameGroups.has(keys[0]) || (keys.length === 1 && !RETIRED_GROUPS.includes(keys[0]))) continue
    if (WHERE_SHORT_NAMES_START.some(from => resolve(from, keys) !== undefined)) continue
    if (FILE_NAME.test(name)) continue
    wrong.push(`token ${name}`)
  }
  return wrong
}

/** @returns {{ line: number, problem: string }[]} */
function checkText(file, text) {
  const markdown = file.endsWith('.md')
  let inFence = false
  return text.split('\n').flatMap((line, i) => {
    if (markdown && line.trimStart().startsWith('```')) inFence = !inFence
    if (line.includes('<!-- verify-names-ignore')) return []
    return [...new Set(checkLine(line, { inlineCode: markdown && !inFence, prose: !markdown }))].map(problem => ({ line: i + 1, problem }))
  })
}

const isChecked = file =>
  (file.endsWith('.md') || file.endsWith('.docs.tsx') || /^pages\/guides\/.*\.tsx$/.test(file)) &&
  !SKIP.some(([pattern]) => pattern.test(file))

function main() {
  const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: root, encoding: 'utf8' })
    .split('\n')
    .filter(file => isChecked(file) && fs.existsSync(path.join(root, file)))
  const problems = files.flatMap(file => checkText(file, read(file)).map(({ line, problem }) => `${file}:${line}: ${problem}`))
  if (problems.length) {
    console.error(`Docs name ${problems.length} thing(s) that don't exist:\n`)
    for (const problem of problems) console.error(`  ${problem}`)
    process.exit(1)
  }
  console.log(`Docs names OK (${files.length} files)`)
}

module.exports = { checkText, isChecked }
if (require.main === module) main()
