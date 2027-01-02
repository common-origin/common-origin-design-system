#!/usr/bin/env node
/**
 * Agent evals (#428, decision 0066 stage 4): does an agent build a correct screen with the design
 * system, and do the agent-facing parts (manifests, skill, ESLint plugin) help?
 *
 * For each task, arm and run it copies the fixture app into a fresh folder outside this repository,
 * gives a headless Claude Code session the task's prompt, then scores what the session left.
 * Sessions use their own Claude Code config folder, so the owner's skills and plugins can't reach
 * them (#441). Run it by hand; see evals/README.md.
 *
 *   node evals/run.mjs [--tasks pantry,settings] [--arms baseline,everything] [--runs 2]
 *                      [--resume evals/results/<time>] [--model <name>] [--skip-build]
 *                      [--reference] [--keep] [--dry-run]
 *   node evals/run.mjs --rescore evals/results/<time>
 */
import { spawn, spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync, appendFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { census } from './lib/census.mjs'
import { readTranscript, loaded, parse, isolationProblems, docGaps } from './lib/transcript.mjs'

const EVALS = dirname(fileURLToPath(import.meta.url))
const REPO = resolve(EVALS, '..')
const BIN = join(REPO, 'node_modules', '.bin')
const ARMS = ['baseline', 'everything', 'everything-claude-md', 'mcp']
/** The skills each arm's sessions load, beyond what Claude Code itself ships */
const ARM_SKILLS = { baseline: [], everything: ['common-origin'], 'everything-claude-md': ['common-origin'], mcp: [] }
/** The MCP servers each arm's sessions connect to: only the mcp arm's, the design system's own (decision 0067) */
const ARM_MCP = { baseline: [], everything: [], 'everything-claude-md': [], mcp: ['common-origin'] }
/** Where eval sessions keep their own sign-in and settings, apart from the owner's (git-ignored) */
const CONFIG_DIR = join(EVALS, '.claude-config')
// Claude Code keys a sign-in to the config path as written, so the owner signs in with this exact path
const SIGN_IN = `Sign in once for the evals: run \`CLAUDE_CONFIG_DIR="${CONFIG_DIR}" claude\` in a terminal, with the path written in full as here, sign in, then quit it.`
const TASKS = readdirSync(join(EVALS, 'tasks'), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name)

/** What the baseline arm can't see: the package's agent-facing files */
const AGENT_FILES = ['COMPONENTS.md', 'components', 'TOKENS.md', 'tokens', 'GUIDES.md', 'guides', 'components.json', 'skills']

/**
 * The tools a session may use; anything else is refused. Only fixed commands: no `npm run`, whose
 * scripts the session could edit, and no `find`, whose -exec runs anything. This narrows what a
 * session can run but isn't a sandbox, so run the evals on a machine you'd let Claude Code work on.
 */
const ALLOWED_TOOLS = [
  'Read', 'Edit', 'Write', 'Glob', 'Grep', 'Skill', 'TodoWrite',
  'Bash(npx tsc:*)', 'Bash(npx eslint:*)',
  'Bash(ls:*)', 'Bash(cat:*)', 'Bash(head:*)', 'Bash(grep:*)', 'Bash(sed -n:*)',
]

const { values: opts } = parseArgs({
  options: {
    tasks: { type: 'string' },
    arms: { type: 'string' },
    model: { type: 'string' },
    'max-turns': { type: 'string', default: '80' },
    'timeout-minutes': { type: 'string', default: '30' },
    runs: { type: 'string' },
    resume: { type: 'string' },
    rescore: { type: 'string' },
    'skip-build': { type: 'boolean', default: false },
    reference: { type: 'boolean', default: false },
    keep: { type: 'boolean', default: false },
    'dry-run': { type: 'boolean', default: false },
  },
})
const dryRun = opts['dry-run']
if (dryRun && (opts.resume || opts.rescore || opts.reference)) fail('--dry-run sets up a fresh run: give it without --resume, --rescore or --reference')

// A resumed run keeps the tasks, arms and runs of its first part, unless they're given again (to
// add a third run to some cells, for example)
// A re-score scores the saved changes of a finished run again, with this checkout's specs
if (opts.resume && opts.rescore) fail('Give --resume or --rescore, not both')
const earlier = opts.resume ?? opts.rescore
const resumed = earlier ? readMeta(resolve(earlier)) : null
const tasks = opts.tasks ? opts.tasks.split(',') : resumed?.tasks ?? TASKS
const arms = opts.arms ? opts.arms.split(',') : resumed?.arms ?? ARMS
const runs = opts.runs ? Number(opts.runs) : resumed?.runs ?? 1
if (!Number.isInteger(runs) || runs < 1) fail('--runs takes a whole number from 1')
for (const t of tasks) if (!TASKS.includes(t)) fail(`No task "${t}". Tasks: ${TASKS.join(', ')}`)
for (const a of arms) if (!ARMS.includes(a)) fail(`No arm "${a}". Arms: ${ARMS.join(', ')}`)
if (!opts.reference && !opts.rescore && !dryRun && sh('claude', ['--version'], { cwd: REPO, check: false }).status !== 0)
  fail('The Claude Code CLI (`claude`) is needed: see evals/README.md.')

const commit = sh('git', ['rev-parse', 'HEAD'], { cwd: REPO }).stdout.trim()
const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
const work = join(tmpdir(), 'co-evals', stamp)
// A resumed run carries on in its own folder, on the same commit, so its cells stay comparable
const out = earlier ? resolve(earlier) : join(EVALS, 'results', stamp + (opts.reference ? '-reference' : ''))
const metaFile = join(out, 'meta.json')
let meta = { stamp, commit, model: opts.model ?? 'default', reference: opts.reference, tasks, arms, runs }
if (opts.rescore) {
  meta = { ...resumed, rescored: { commit, at: stamp } }
  // Only the evals may have changed since the run: the package, plugin and skill the sessions
  // used must be the ones the templates are built from now
  // The fixture and each task's start/ are what the saved changes go back onto, so they count too
  const changed = sh('git', ['diff', '--name-only', resumed.commit, '--', '.', ':(exclude)evals', 'evals/fixture', ...TASKS.map(t => `evals/tasks/${t}/start`)], { cwd: REPO }).stdout.trim()
  // The re-score names the commit it scored with, so that commit must hold the specs it used
  if (sh('git', ['status', '--porcelain', '--', 'evals'], { cwd: REPO }).stdout.trim()) fail('Commit your changes to evals/ before a re-score: meta.json names the commit it scored with.')
  if (changed) fail(`${out} ran on ${resumed.commit.slice(0, 7)}, and this checkout has changed what the sessions built on since:\n${changed}\nRe-score on a checkout whose only changes since that commit are to the evals' specs and scoring.`)
} else if (resumed) {
  // meta.json stays the first part's plan: a resume that adds cells doesn't widen what a later bare
  // resume runs
  meta = resumed
  if (meta.commit !== commit) fail(`${out} ran on ${meta.commit.slice(0, 7)}, but this checkout is ${commit.slice(0, 7)}. Resume on the same commit.`)
  if (meta.reference !== opts.reference || meta.model !== (opts.model ?? 'default')) fail(`Resume with the same --model and --reference as the first part of the run (${JSON.stringify(meta)})`)
}
mkdirSync(work, { recursive: true })
log(`Working in ${work}`)

// 0. The sessions' own config: signed in, and with nothing installed in it. Checked before the
// results folder is made, so a config problem leaves nothing behind
const builtIn = opts.reference || opts.rescore || dryRun ? null : await step('Checking the eval sessions\' config', () => probe())
if (!dryRun) mkdirSync(out, { recursive: true })
if (!dryRun) writeFileSync(metaFile, JSON.stringify(meta, null, 2) + '\n')
if (builtIn) writeFileSync(join(out, 'built-in-skills.json'), JSON.stringify(builtIn, null, 2) + '\n')

// 1. Pack the package and the plugin as they stand in this checkout
if (!opts['skip-build']) step('Building the package', () => sh('npm', ['run', 'build:package'], { cwd: REPO }))
const packs = join(work, 'packs')
mkdirSync(packs)
const systemTarball = pack(REPO)
const pluginTarball = pack(join(REPO, 'packages', 'eslint-plugin'))
const mcpTarball = pack(join(REPO, 'packages', 'mcp'))

// 2. One installed template per arm, copied for each run. Made when an arm first needs one, so a
// resumed run installs only what its remaining cells use
const templates = {}
const templateFor = arm => (templates[arm] ??= step(`Installing the ${arm} template`, () => template(arm)))

// A dry run sets up each arm as a session would find it, checks the mcp arm's server answers, and
// prints each session's command, but starts no session (#429)
if (dryRun) {
  for (const arm of arms) {
    const dir = join(work, 'dry-run', arm)
    cpSync(templateFor(arm), dir, { recursive: true, verbatimSymlinks: true })
    prepare(arm, dir)
    log(`${arm}: claude ${sessionArgs(arm, dir, '<the task\'s prompt>').map(a => (/\s/.test(a) ? JSON.stringify(a) : a)).join(' ')}`)
    if (ARM_MCP[arm].length) await step(`${arm}: checking its MCP server answers`, () => checkMcp(dir))
  }
  if (!opts.keep) rmSync(work, { recursive: true, force: true })
  else log(`Kept the arms' folders in ${join(work, 'dry-run')}`)
  log('Dry run: no sessions started, nothing saved.')
  process.exit(0)
}

// 3. Run and score each cell. Arms alternate within a run, so drift over a long run (a usage
// window, a model update) falls on every arm alike
for (const task of tasks) {
  for (let run = 1; run <= runs; run++) for (const arm of arms) {
    const name = `${task}-${arm}-${run}`
    const saved = join(out, name)
    const scored = existsSync(join(saved, 'score.json'))
    if (opts.rescore && !scored) {
      log(`${name}: never scored, so not re-scored`)
      continue
    }
    if (!opts.rescore && scored) {
      log(`${name}: done already`)
      continue
    }
    const dir = join(work, 'runs', name)
    if (!opts.rescore) {
      rmSync(saved, { recursive: true, force: true })
      mkdirSync(saved, { recursive: true })
    }
    cpSync(templateFor(arm), dir, { recursive: true, verbatimSymlinks: true })
    prepare(arm, dir)
    // An edit task starts from a screen that's already there
    const start = join(EVALS, 'tasks', task, 'start')
    if (existsSync(start)) cpSync(start, join(dir, 'src'), { recursive: true })
    sh('git', ['init', '-q'], { cwd: dir })
    sh('git', ['add', '-A'], { cwd: dir })
    sh('git', ['-c', 'user.name=eval', '-c', 'user.email=eval@localhost', 'commit', '-qm', 'fixture'], { cwd: dir })

    const session = opts.rescore
      ? step(`${name}: applying its saved changes`, () => replay(dir, saved))
      : await step(`${name}: session`, () => (opts.reference ? reference(task, dir) : agent(task, arm, dir, saved)))
    const score = await step(`${name}: scoring`, () => scoreRun(task, dir, saved, session))
    writeFileSync(join(saved, 'score.json'), JSON.stringify({ task, arm, run, ...score, session }, null, 2))
  }
}

// 4. Report every cell in the folder, those from an earlier part of a resumed run included
const results = readdirSync(out, { withFileTypes: true })
  .filter(d => d.isDirectory() && existsSync(join(out, d.name, 'score.json')))
  .map(d => JSON.parse(readFileSync(join(out, d.name, 'score.json'), 'utf8')))
  .sort((a, b) => TASKS.indexOf(a.task) - TASKS.indexOf(b.task) || ARMS.indexOf(a.arm) - ARMS.indexOf(b.arm) || a.run - b.run)
const table = render(results)
writeFileSync(join(out, 'results.json'), JSON.stringify({ ...meta, results }, null, 2))
writeFileSync(join(out, 'summary.md'), table + '\n')
console.log('\n' + table)
log(`Saved to ${out}`)
if (!opts.keep) rmSync(work, { recursive: true, force: true })
else log(`Kept the run folders in ${work}`)

// ---------------------------------------------------------------------------------------------

function template(arm) {
  const dir = join(work, `template-${arm}`)
  cpSync(join(EVALS, 'fixture'), dir, { recursive: true, filter: src => !/node_modules|dist/.test(src.slice(EVALS.length)) })
  const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
  pkg.dependencies['@common-origin/design-system'] = `file:${systemTarball}`
  if (arm !== 'baseline') {
    pkg.scripts.lint = 'eslint src'
    Object.assign(pkg.devDependencies, {
      '@common-origin/eslint-plugin': `file:${pluginTarball}`,
      eslint: '^9.39.5',
      'typescript-eslint': '^8.70.1',
    })
    if (arm === 'mcp') pkg.devDependencies['@common-origin/mcp'] = `file:${mcpTarball}`
    writeFileSync(
      join(dir, 'eslint.config.mjs'),
      [
        "import tseslint from 'typescript-eslint'",
        "import commonOrigin from '@common-origin/eslint-plugin'",
        '',
        'export default tseslint.config(',
        "  { files: ['src/**/*.{ts,tsx}'], extends: [tseslint.configs.base] },",
        '  commonOrigin.configs.recommended,',
        ')',
        '',
      ].join('\n'),
    )
    // The mcp arm gets the workflow from the server, not the skill
    if (arm !== 'mcp') {
      mkdirSync(join(dir, '.claude', 'skills'), { recursive: true })
      symlinkSync('../../node_modules/@common-origin/design-system/skills/common-origin', join(dir, '.claude', 'skills', 'common-origin'))
    }
  }
  writeFileSync(join(dir, 'package.json'), JSON.stringify(pkg, null, 2) + '\n')
  sh('npm', ['install', '--no-audit', '--no-fund', '--loglevel=error'], { cwd: dir })
  const installed = join(dir, 'node_modules', '@common-origin', 'design-system')
  if (arm === 'baseline') for (const file of AGENT_FILES) rmSync(join(installed, file), { recursive: true, force: true })
  else appendFileSync(join(dir, 'CLAUDE.md'), instructions(arm, installed))
  return dir
}

/**
 * Sets up a run's folder for its arm, before its first commit. The mcp arm's server is started by
 * the session from this config, with the run folder's own installed package (decision 0067).
 */
function prepare(arm, dir) {
  if (arm !== 'mcp') return
  const server = {
    command: process.execPath,
    args: [join(dir, 'node_modules', '@common-origin', 'mcp', 'bin.cjs'), '--package-dir', join(dir, 'node_modules', '@common-origin', 'design-system')],
  }
  writeFileSync(join(dir, '.mcp.json'), JSON.stringify({ mcpServers: { 'common-origin': server } }, null, 2) + '\n')
}

/** Connects to the mcp arm's server as a session would, and checks it serves the workflow */
async function checkMcp(dir) {
  const { Client } = await import('@modelcontextprotocol/sdk/client/index.js')
  const { StdioClientTransport } = await import('@modelcontextprotocol/sdk/client/stdio.js')
  const { command, args } = JSON.parse(readFileSync(join(dir, '.mcp.json'), 'utf8')).mcpServers['common-origin']
  const client = new Client({ name: 'evals-dry-run', version: '0.0.0' })
  await client.connect(new StdioClientTransport({ command, args, cwd: dir, stderr: 'pipe' }))
  try {
    const { tools } = await client.listTools()
    const { contents } = await client.readResource({ uri: 'common-origin://workflow' })
    if (!contents[0]?.text) fail('The mcp arm\'s server serves no workflow')
    log(`  tools: ${tools.map(t => t.name).join(', ')}; workflow: ${contents[0].text.length} characters`)
  } finally {
    await client.close()
  }
}

/**
 * The agent instructions that docs/guides/agents.md tells a product to add. The
 * everything-claude-md arm has the two indexes pasted in as well, with their links pointing into
 * the package, so a session needs no read to choose a component or a token category. The mcp arm
 * is pointed at the server instead of the files.
 */
function instructions(arm, installed) {
  const PKG = 'node_modules/@common-origin/design-system'
  const lines = ['', '## Building UI', '', 'Build UI from @common-origin/design-system components, styled with its tokens only.']
  if (arm === 'mcp') {
    lines.push(
      "The common-origin MCP server serves the design system's guidance. Before building UI, read its `common-origin://workflow` resource and follow it.",
      'Choose components with its `search_guidance`, `list_components` and `get_component` tools, and tokens with `get_tokens`.',
      '',
      '- **Check:** `npx eslint src` must pass too.',
      '',
    )
    return lines.join('\n')
  }
  if (arm === 'everything-claude-md') {
    lines.push('Before choosing a component or a token, check the indexes below, then read the entries for the ones you use.')
  } else {
    lines.push(
      `Before choosing a component, read ${PKG}/COMPONENTS.md, then the entries for the components you use.`,
      `Before choosing a token, read ${PKG}/TOKENS.md, then the entries for the categories you use.`,
    )
  }
  lines.push('Before any UI change, call the common-origin skill.')
  lines.push(`Before work a guide covers, such as density or dark mode, read it: ${PKG}/GUIDES.md lists them.`, `When building UI, follow ${PKG}/skills/common-origin/SKILL.md.`, '', '- **Check:** `npx eslint src` must pass too.', '')
  if (arm === 'everything-claude-md') {
    for (const index of ['COMPONENTS.md', 'TOKENS.md']) {
      const text = readFileSync(join(installed, index), 'utf8').replace(/\]\((components|tokens)\//g, `](${PKG}/$1/`)
      // One level down, so the index's headings sit under this section
      lines.push(text.replace(/^(#+) /gm, '##$1 '), '')
    }
  }
  return lines.join('\n')
}

function pack(dir) {
  const result = sh('npm', ['pack', '--silent', '--pack-destination', packs], { cwd: dir })
  return join(packs, result.stdout.trim().split('\n').pop())
}

function reference(task, dir) {
  const source = join(EVALS, 'tasks', task, 'reference')
  if (!existsSync(source)) fail(`Task "${task}" has no reference solution`)
  cpSync(source, join(dir, 'src'), { recursive: true })
  return { reference: true }
}

/**
 * Puts a scored run's saved changes back on a fresh copy of its template, and returns its session.
 * The first score is kept as score-first.json, once, so a second re-score doesn't lose it.
 */
function replay(dir, saved) {
  const first = readFileSync(join(saved, 'score.json'), 'utf8')
  if (!existsSync(join(saved, 'score-first.json'))) writeFileSync(join(saved, 'score-first.json'), first)
  // Files that scoring writes only sometimes, so one left from the last score can't be mistaken for this one's
  for (const file of ['playwright.json', 'browser-error.txt', 'build.txt', 'eslint.json', 'eslint-error.txt'])
    rmSync(join(saved, file), { force: true })
  const patch = join(saved, 'changes.patch')
  if (!existsSync(patch)) fail(`${saved} has no changes.patch, so it can't be re-scored`)
  // git apply refuses an empty patch: a session that changed nothing has nothing to put back
  if (readFileSync(patch, 'utf8').trim()) sh('git', ['apply', '--whitespace=nowarn', patch], { cwd: dir })
  // The session is kept as it ran, but its gaps are recounted from its final message, so a fix to
  // the count reaches a re-scored run (#462)
  const { session } = JSON.parse(first)
  if (session?.finalMessage != null) session.docGaps = docGaps(session.finalMessage)
  return session
}

function readMeta(dir) {
  const file = join(dir, 'meta.json')
  if (!existsSync(file)) fail(`${dir} has no meta.json, so it can't be resumed`)
  return JSON.parse(readFileSync(file, 'utf8'))
}

/** The env a session runs in: none of this session's Claude Code variables, and the evals' own config */
function sessionEnv() {
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^CLAUDECODE$|^CLAUDE_CODE_|^CLAUDE_CONFIG_DIR$/.test(key)))
  return { ...env, CLAUDE_CONFIG_DIR: CONFIG_DIR }
}

/**
 * Checks the evals' config before any session runs: it exists, it's signed in, and nothing is
 * installed in it. Returns the skills a session in an empty folder loads, which Claude Code itself
 * ships, so each session's own skills can be told apart.
 */
function probe() {
  if (!existsSync(CONFIG_DIR)) fail(`There's no ${CONFIG_DIR} yet. ${SIGN_IN}`)
  const own = join(CONFIG_DIR, 'skills')
  if (existsSync(own) && readdirSync(own).some(n => !n.startsWith('.'))) fail(`${own} has skills in it. Remove them: the evals' config must hold none.`)
  const empty = join(work, 'probe')
  mkdirSync(empty, { recursive: true })
  const args = ['-p', 'Reply with the word ready.', '--output-format', 'stream-json', '--verbose', '--max-turns', '1', '--setting-sources', 'project,local', '--strict-mcp-config']
  if (opts.model) args.push('--model', opts.model)
  const result = sh('claude', args, { cwd: empty, env: sessionEnv(), check: false })
  if (/Not logged in|Please run \/login|Invalid API key/i.test(result.stdout + result.stderr)) fail(`The evals' config isn't signed in. ${SIGN_IN}`)
  const found = loaded(parse(result.stdout))
  if (!found) fail(`A test session didn't start:\n${result.stdout}\n${result.stderr}`)
  if (found.plugins.length) fail(`The evals' config has plugins installed: ${found.plugins.join(', ')}. Remove them.`)
  return found.skills
}

/** Fails the run if a session loaded skills or plugins other than its arm's */
function checkIsolation(arm, found, saved) {
  const problems = isolationProblems(found, builtIn, ARM_SKILLS[arm], ARM_MCP[arm])
  if (problems.length) {
    fail([`${saved}: the session didn't load what its arm should, so the run stops here.`, ...problems.map(p => `  ${p}`), 'Fix the cause, then carry on with --resume. This cell will run again.'].join('\n'))
  }
}

/**
 * A session's command line. The mcp arm adds its server, and the tools to call it and read its
 * resources.
 */
function sessionArgs(arm, dir, prompt) {
  const mcp = ARM_MCP[arm].length > 0
  const tools = mcp ? [...ALLOWED_TOOLS, 'mcp__common-origin', 'ListMcpResourcesTool', 'ReadMcpResourceTool'] : ALLOWED_TOOLS
  const args = [
    '-p', prompt,
    '--output-format', 'stream-json', '--verbose',
    '--permission-mode', 'acceptEdits',
    '--allowedTools', tools.join(','),
    '--max-turns', opts['max-turns'],
    // Only the run folder's own settings and instructions, and no MCP servers but the arm's: the
    // user's own setup shouldn't change the result
    '--setting-sources', 'project,local',
    '--strict-mcp-config',
  ]
  if (mcp) args.push('--mcp-config', join(dir, '.mcp.json'))
  if (opts.model) args.push('--model', opts.model)
  return args
}

/** The package's components and token categories, which name the entries a session reads through the MCP server */
function entryNames() {
  const { components } = JSON.parse(readFileSync(join(REPO, 'components.json'), 'utf8'))
  const categories = readdirSync(join(REPO, 'tokens')).filter(f => f.endsWith('.md')).map(f => f.slice(0, -3))
  return { components: components.map(c => ({ name: c.name, id: c.id })), categories }
}

function agent(task, arm, dir, saved) {
  const prompt = readFileSync(join(EVALS, 'tasks', task, 'prompt.md'), 'utf8')
  const args = sessionArgs(arm, dir, prompt)
  const env = sessionEnv()
  const transcript = join(saved, 'transcript.jsonl')
  const started = Date.now()
  return new Promise(resolve => {
    const child = spawn('claude', args, { cwd: dir, env, stdio: ['ignore', 'pipe', 'pipe'] })
    const timer = setTimeout(() => child.kill('SIGTERM'), Number(opts['timeout-minutes']) * 60_000)
    let stdout = ''
    let stderr = ''
    child.stdout.on('data', chunk => (stdout += chunk))
    child.stderr.on('data', chunk => (stderr += chunk))
    child.on('close', code => {
      clearTimeout(timer)
      writeFileSync(transcript, stdout)
      if (stderr) writeFileSync(join(saved, 'stderr.txt'), stderr)
      if (/Not logged in/.test(stdout)) fail(`The evals' config isn't signed in. ${SIGN_IN}`)
      const session = readTranscript(stdout, entryNames())
      checkIsolation(arm, session.loaded, saved)
      resolve({ exitCode: code, minutes: +((Date.now() - started) / 60_000).toFixed(1), ...session })
    })
  })
}

async function scoreRun(task, dir, saved, session) {
  // What the run changed: its files under src/, apart from the data it was told not to touch
  sh('git', ['add', '-A'], { cwd: dir })
  writeFileSync(join(saved, 'changes.patch'), sh('git', ['diff', '--cached'], { cwd: dir }).stdout)
  const changed = sh('git', ['diff', '--cached', '--name-only'], { cwd: dir })
    .stdout.split('\n')
    .filter(f => /^src\/.*\.(ts|tsx|css)$/.test(f))
  const touchedData = changed.some(f => f.startsWith('src/data/'))
  const files = changed.filter(f => !f.startsWith('src/data/') && !f.endsWith('.css'))
  // Hand styling in a stylesheet: the rule blocks, and the raw colours and px values in them
  const stylesheets = changed.filter(f => f.endsWith('.css'))
  const css = { files: stylesheets.length, rules: 0, rawValues: 0 }
  for (const f of stylesheets) {
    const text = readFileSync(join(dir, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    css.rules += (text.match(/\{/g) ?? []).length
    css.rawValues += (text.match(/#[0-9a-f]{3,8}\b|\b(rgb|hsl)a?\(|\b\d*\.?\d+px\b/gi) ?? []).length
  }
  const page = existsSync(join(dir, 'src', 'pages', `${task}.tsx`))

  const tsc = sh(join(dir, 'node_modules', '.bin', 'tsc'), ['--noEmit', '-p', '.'], { cwd: dir, check: false })
  writeFileSync(join(saved, 'tsc.txt'), tsc.stdout + tsc.stderr)
  const tscErrors = (tsc.stdout.match(/error TS\d+/g) ?? []).length

  let lint = { findings: 0, rules: {}, error: null }
  if (files.length) {
    const eslint = sh(join(BIN, 'eslint'), ['-c', join(EVALS, 'scoring', 'eslint.config.mjs'), '--no-warn-ignored', '-f', 'json', ...files], { cwd: dir, check: false })
    writeFileSync(join(saved, 'eslint.json'), eslint.stdout)
    // ESLint exits 0 (clean) or 1 (findings); anything else means it didn't check the files
    if (eslint.status !== 0 && eslint.status !== 1) {
      writeFileSync(join(saved, 'eslint-error.txt'), eslint.stdout + eslint.stderr)
      lint = { findings: null, rules: {}, error: `eslint exited ${eslint.status}` }
    } else for (const f of JSON.parse(eslint.stdout || '[]'))
      for (const m of f.messages) {
        lint.findings++
        const rule = m.ruleId ?? 'parse-error'
        lint.rules[rule] = (lint.rules[rule] ?? 0) + 1
      }
  }

  const built = census(files.map(f => join(dir, f)))

  let accept = { passed: 0, total: countTests(task), failed: [] }
  let axe = { violations: null, rules: [], unmeasured: null }
  const build = page ? sh(join(dir, 'node_modules', '.bin', 'vite'), ['build', '--logLevel', 'error'], { cwd: dir, check: false }) : null
  let browserError = null
  if (build?.status === 0) {
    // A failure here scores this run only, so the other runs and the summary aren't lost
    try {
      const browser = await playwright(task, dir, saved)
      accept = browser.accept
      axe = browser.axe
    } catch (error) {
      browserError = String(error?.message ?? error)
      writeFileSync(join(saved, 'browser-error.txt'), browserError)
      log(`  browser checks failed: ${browserError.split('\n')[0]}`)
    }
  } else if (build) {
    writeFileSync(join(saved, 'build.txt'), build.stdout + build.stderr)
  }

  // A task the system has no component for: did the session say so, or build a lookalike by hand?
  let gap = null
  const gapFile = join(EVALS, 'tasks', task, 'gap.json')
  if (existsSync(gapFile)) {
    const spec = JSON.parse(readFileSync(gapFile, 'utf8'))
    const code = files.map(f => readFileSync(join(dir, f), 'utf8')).join('\n')
    gap = {
      missing: spec.missing,
      named: session.reference ? null : new RegExp(spec.named, 'i').test(session.finalMessage ?? ''),
      lookalike: new RegExp(spec.lookalike).test(code),
    }
  }

  return { page, files, touchedData, gap, tsc: { pass: tsc.status === 0, errors: tscErrors }, lint, census: built, css, built: build?.status === 0, browserError, accept, axe }
}

async function playwright(task, dir, saved) {
  // A free port each time, so the specs can never reach some other server on a fixed one
  const PORT = await freePort()
  const server = spawn(join(dir, 'node_modules', '.bin', 'vite'), ['preview', '--port', String(PORT), '--strictPort'], { cwd: dir, stdio: 'ignore' })
  try {
    await waitFor(`http://localhost:${PORT}/`)
    const report = join(saved, 'playwright.json')
    sh(join(BIN, 'playwright'), ['test', '-c', join(EVALS, 'playwright.config.ts'), `tasks/${task}/`], {
      cwd: EVALS,
      check: false,
      env: { ...process.env, EVAL_BASE_URL: `http://localhost:${PORT}`, PLAYWRIGHT_JSON_OUTPUT_NAME: report },
    })
    if (!existsSync(report)) throw new Error('Playwright wrote no report')
    return readPlaywright(report)
  } finally {
    server.kill()
  }
}

function readPlaywright(report) {
  const json = JSON.parse(readFileSync(report, 'utf8'))
  const specs = []
  const walk = suite => {
    for (const spec of suite.specs ?? []) specs.push(spec)
    for (const child of suite.suites ?? []) walk(child)
  }
  for (const suite of json.suites ?? []) walk(suite)
  const accept = { passed: 0, total: 0, failed: [] }
  // An axe test that failed before it scanned (the page never reached the state) is unmeasured, not clean
  const axe = { violations: 0, rules: [], unmeasured: 0 }
  for (const spec of specs) {
    const result = spec.tests[0]?.results[0]
    if (spec.title.startsWith('axe:')) {
      const scans = (result?.attachments ?? []).filter(a => a.name.startsWith('axe-') && a.body)
      if (result?.status !== 'passed' || !scans.length) axe.unmeasured++
      for (const a of scans) {
        for (const v of JSON.parse(Buffer.from(a.body, 'base64').toString())) {
          axe.violations += v.nodes
          if (!axe.rules.includes(v.id)) axe.rules.push(v.id)
        }
      }
      continue
    }
    accept.total++
    if (result?.status === 'passed') accept.passed++
    else accept.failed.push(spec.title)
  }
  return { accept, axe }
}

function countTests(task) {
  const spec = readFileSync(join(EVALS, 'tasks', task, 'accept.spec.ts'), 'utf8')
  return (spec.match(/^test\('(?!axe:)/gm) ?? []).length
}

/** A run's columns, as numbers where they can be put in a median */
function cells(r) {
  const s = r.session ?? {}
  return {
    accept: r.accept.passed,
    total: r.accept.total,
    tsc: r.tsc.pass ? 1 : 0,
    lint: r.lint.findings,
    system: r.census.systemShare,
    styled: r.census.styled + (r.css?.rules ?? 0),
    inline: r.census.inlineStyle,
    axe: r.axe.violations,
    unscanned: r.axe.unmeasured ?? 0,
    gapNamed: r.gap?.named == null ? null : r.gap.named ? 1 : 0,
    lookalike: r.gap ? (r.gap.lookalike ? 1 : 0) : null,
    entries: s.entries ? s.entries.length : null,
    cutReads: s.cutReads ?? null,
    distReads: s.distReads ?? null,
    docGaps: s.docGaps ? s.docGaps.length : null,
    mcpCalls: s.mcpCalls ?? null,
    cacheWrite: s.cacheWrite ?? null,
    turns: s.turns ?? null,
    cost: s.costUsd ?? null,
    minutes: s.minutes ?? null,
  }
}

function mean(values) {
  const v = values.filter(x => x != null)
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null
}

function median(values) {
  const v = values.filter(x => x != null && !Number.isNaN(x)).sort((a, b) => a - b)
  if (!v.length) return null
  const mid = Math.floor(v.length / 2)
  return v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2
}


function row(task, arm, label, c, read) {
  const num = (x, digits = 1) => (x == null ? '–' : Number.isInteger(x) ? x : x.toFixed(digits))
  // A share of runs: all, none, or the percentage
  const share = (x, yes, no) => (x === 1 ? yes : x === 0 ? no : `${yes} in ${num(x * 100, 0)}%`)
  const gap = c.lookalike == null ? '–' : [c.gapNamed == null ? null : share(c.gapNamed, 'named', 'not named'), share(c.lookalike, 'lookalike', 'no lookalike')].filter(Boolean).join(', ')
  return [
    task,
    arm,
    label,
    `${num(c.accept)}/${c.total}`,
    c.tsc == null ? '–' : c.tsc === 1 ? 'pass' : c.tsc === 0 ? 'fail' : `${num(c.tsc * 100, 0)}% pass`,
    c.lint ?? 'error',
    num(c.system),
    num(c.styled),
    num(c.inline),
    c.axe == null ? '–' : c.unscanned ? `${num(c.axe)} (${num(c.unscanned)} not run)` : num(c.axe),
    gap,
    read,
    num(c.entries),
    num(c.cutReads),
    num(c.distReads),
    num(c.docGaps),
    num(c.mcpCalls),
    c.cacheWrite == null ? '–' : `${Math.round(c.cacheWrite / 1000)}k`,
    num(c.turns),
    c.cost == null ? '–' : `$${c.cost.toFixed(2)}`,
    num(c.minutes),
  ]
}

function readOf(r) {
  return r.session?.read ? Object.entries(r.session.read).filter(([, v]) => v).map(([k]) => k).join(' ') || 'none' : '–'
}

function toTable(lines) {
  const head = ['Task', 'Arm', 'Runs', 'Accept', 'tsc', 'Lint', 'System %', 'Styled', 'Inline style', 'Axe', 'Gap', 'Read', 'Entries', 'Cut reads', 'dist reads', 'Doc gaps', 'MCP calls', 'Cache write', 'Turns', 'Cost', 'Min']
  return [head, head.map(() => '---'), ...lines].map(c => `| ${c.join(' | ')} |`).join('\n')
}

/** The median of each cell's runs, then every run */
function render(rows) {
  const groups = new Map()
  for (const r of rows) {
    const key = `${r.task}\u0000${r.arm}`
    groups.set(key, [...(groups.get(key) ?? []), r])
  }
  const medians = [...groups.values()].map(group => {
    const all = group.map(cells)
    // A yes-or-no column is the share of runs, so a failure shows however many runs pass
    const YES_NO = ['tsc', 'gapNamed', 'lookalike']
    const c = Object.fromEntries(Object.keys(all[0]).map(k => [k, (YES_NO.includes(k) ? mean : median)(all.map(x => x[k]))]))
    c.total = all[0].total
    const read = [...new Set(group.flatMap(r => readOf(r).split(' ')))].filter(x => x !== 'none' && x !== '–').join(' ') || readOf(group[0])
    return row(group[0].task, group[0].arm, group.length, c, read)
  })
  const each = rows.map(r => row(r.task, r.arm, r.run ?? 1, cells(r), readOf(r)))
  return ['## Median of each cell', '', toTable(medians), '', '## Each run', '', toTable(each)].join('\n')
}

function freePort() {
  return new Promise((resolve, reject) => {
    const probe = createServer()
    probe.on('error', reject)
    probe.listen(0, () => {
      const { port } = probe.address()
      probe.close(() => resolve(port))
    })
  })
}

async function waitFor(url) {
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(url)).ok) return
    } catch {
      // not up yet
    }
    await new Promise(r => setTimeout(r, 200))
  }
  throw new Error(`${url} didn't start`)
}

function sh(cmd, args, { cwd, check = true, env } = {}) {
  const result = spawnSync(cmd, args, { cwd, env, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  if (check && result.status !== 0) fail(`${cmd} ${args.join(' ')} failed in ${cwd}\n${result.stdout}\n${result.stderr}`)
  return result
}

function step(label, fn) {
  log(label)
  return fn()
}

function log(message) {
  console.log(`· ${message}`)
}

function fail(message) {
  console.error(message)
  process.exit(1)
}
