#!/usr/bin/env node
/**
 * Agent evals (#428, decision 0066 stage 4): does an agent build a correct screen with the design
 * system, and do the agent-facing parts (manifests, skill, ESLint plugin) help?
 *
 * For each task and arm it copies the fixture app into a fresh folder outside this repository,
 * gives a headless Claude Code session the task's prompt, then scores what the session left.
 * Run it by hand; see evals/README.md.
 *
 *   node evals/run.mjs [--tasks pantry,settings,recipes] [--arms baseline,everything]
 *                      [--model <name>] [--skip-build] [--reference] [--keep]
 */
import { spawn, spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync, appendFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { census } from './lib/census.mjs'

const EVALS = dirname(fileURLToPath(import.meta.url))
const REPO = resolve(EVALS, '..')
const BIN = join(REPO, 'node_modules', '.bin')
const ARMS = ['baseline', 'everything']
const TASKS = readdirSync(join(EVALS, 'tasks'), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name)

/** What the baseline arm can't see: the package's agent-facing files */
const AGENT_FILES = ['COMPONENTS.md', 'components', 'TOKENS.md', 'tokens', 'components.json', 'skills']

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
    tasks: { type: 'string', default: TASKS.join(',') },
    arms: { type: 'string', default: ARMS.join(',') },
    model: { type: 'string' },
    'max-turns': { type: 'string', default: '80' },
    'timeout-minutes': { type: 'string', default: '30' },
    'skip-build': { type: 'boolean', default: false },
    reference: { type: 'boolean', default: false },
    keep: { type: 'boolean', default: false },
  },
})

const tasks = opts.tasks.split(',')
const arms = opts.arms.split(',')
for (const t of tasks) if (!TASKS.includes(t)) fail(`No task "${t}". Tasks: ${TASKS.join(', ')}`)
for (const a of arms) if (!ARMS.includes(a)) fail(`No arm "${a}". Arms: ${ARMS.join(', ')}`)
if (!opts.reference && sh('claude', ['--version'], { cwd: REPO, check: false }).status !== 0)
  fail('The Claude Code CLI (`claude`) is needed: see evals/README.md.')

const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
const work = join(tmpdir(), 'co-evals', stamp)
const out = join(EVALS, 'results', stamp + (opts.reference ? '-reference' : ''))
mkdirSync(work, { recursive: true })
mkdirSync(out, { recursive: true })
log(`Working in ${work}`)

// 1. Pack the package and the plugin as they stand in this checkout
if (!opts['skip-build']) step('Building the package', () => sh('npm', ['run', 'build:package'], { cwd: REPO }))
const packs = join(work, 'packs')
mkdirSync(packs)
const systemTarball = pack(REPO)
const pluginTarball = pack(join(REPO, 'packages', 'eslint-plugin'))

// 2. One installed template per arm, copied for each run
const templates = {}
for (const arm of arms) templates[arm] = step(`Installing the ${arm} template`, () => template(arm))

// 3. Run and score each task in each arm
const results = []
for (const task of tasks) {
  for (const arm of arms) {
    const name = `${task}-${arm}`
    const dir = join(work, 'runs', name)
    const saved = join(out, name)
    mkdirSync(saved, { recursive: true })
    cpSync(templates[arm], dir, { recursive: true, verbatimSymlinks: true })
    sh('git', ['init', '-q'], { cwd: dir })
    sh('git', ['add', '-A'], { cwd: dir })
    sh('git', ['-c', 'user.name=eval', '-c', 'user.email=eval@localhost', 'commit', '-qm', 'fixture'], { cwd: dir })

    const session = await step(`${name}: session`, () => (opts.reference ? reference(task, dir) : agent(task, dir, saved)))
    const score = await step(`${name}: scoring`, () => scoreRun(task, dir, saved))
    results.push({ task, arm, ...score, session })
    writeFileSync(join(saved, 'score.json'), JSON.stringify({ task, arm, ...score, session }, null, 2))
  }
}

// 4. Report
const table = render(results)
writeFileSync(join(out, 'results.json'), JSON.stringify({ stamp, model: opts.model ?? 'default', reference: opts.reference, results }, null, 2))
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
  if (arm === 'everything') {
    pkg.scripts.lint = 'eslint src'
    Object.assign(pkg.devDependencies, {
      '@common-origin/eslint-plugin': `file:${pluginTarball}`,
      eslint: '^9.39.5',
      'typescript-eslint': '^8.70.1',
    })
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
    // The agent instructions and the skill link that docs/foundation/usage.md tells a product to add
    appendFileSync(
      join(dir, 'CLAUDE.md'),
      [
        '',
        '## Building UI',
        '',
        'Build UI from @common-origin/design-system components, styled with its tokens only.',
        'Before choosing a component, read node_modules/@common-origin/design-system/COMPONENTS.md, then the entries for the components you use.',
        'Before choosing a token, read node_modules/@common-origin/design-system/TOKENS.md, then the entries for the categories you use.',
        'When building UI, follow node_modules/@common-origin/design-system/skills/common-origin/SKILL.md.',
        '',
        '- **Check:** `npx eslint src` must pass too.',
        '',
      ].join('\n'),
    )
    mkdirSync(join(dir, '.claude', 'skills'), { recursive: true })
    symlinkSync('../../node_modules/@common-origin/design-system/skills/common-origin', join(dir, '.claude', 'skills', 'common-origin'))
  }
  writeFileSync(join(dir, 'package.json'), JSON.stringify(pkg, null, 2) + '\n')
  sh('npm', ['install', '--no-audit', '--no-fund', '--loglevel=error'], { cwd: dir })
  if (arm === 'baseline') {
    const installed = join(dir, 'node_modules', '@common-origin', 'design-system')
    for (const file of AGENT_FILES) rmSync(join(installed, file), { recursive: true, force: true })
  }
  return dir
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

function agent(task, dir, saved) {
  const prompt = readFileSync(join(EVALS, 'tasks', task, 'prompt.md'), 'utf8')
  const args = [
    '-p', prompt,
    '--output-format', 'stream-json', '--verbose',
    '--permission-mode', 'acceptEdits',
    '--allowedTools', ALLOWED_TOOLS.join(','),
    '--max-turns', opts['max-turns'],
    // Only the run folder's own settings and instructions, and no MCP servers: the user's own
    // setup shouldn't change the result
    '--setting-sources', 'project,local',
    '--strict-mcp-config',
  ]
  if (opts.model) args.push('--model', opts.model)
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^CLAUDECODE$|^CLAUDE_CODE_/.test(key)))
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
      if (/Not logged in/.test(stdout)) fail('Claude Code isn\'t signed in: run `claude` in a terminal and sign in, then run this again.')
      resolve({ exitCode: code, minutes: +((Date.now() - started) / 60_000).toFixed(1), ...readTranscript(stdout) })
    })
  })
}

/** What the session did, from its stream-json transcript */
function readTranscript(text) {
  const lines = text.split('\n').filter(Boolean).flatMap(line => {
    try {
      return [JSON.parse(line)]
    } catch {
      return []
    }
  })
  const uses = lines.flatMap(l => (l.type === 'assistant' ? l.message?.content ?? [] : [])).filter(c => c.type === 'tool_use')
  const touched = file => uses.some(u => JSON.stringify(u.input ?? {}).includes(file))
  const result = lines.find(l => l.type === 'result') ?? {}
  return {
    turns: result.num_turns ?? null,
    costUsd: result.total_cost_usd ?? null,
    isError: result.is_error ?? null,
    read: {
      components: touched('COMPONENTS.md') || touched('design-system/components/') || touched('components.json'),
      tokens: touched('TOKENS.md') || touched('design-system/tokens/'),
      skill: touched('SKILL.md') || uses.some(u => u.name === 'Skill'),
      eslint: uses.some(u => u.name === 'Bash' && /eslint/.test(u.input?.command ?? '')),
    },
  }
}

async function scoreRun(task, dir, saved) {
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

  return { page, files, touchedData, tsc: { pass: tsc.status === 0, errors: tscErrors }, lint, census: built, css, built: build?.status === 0, browserError, accept, axe }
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

function render(rows) {
  const head = ['Task', 'Arm', 'Accept', 'tsc', 'Lint', 'System %', 'Styled', 'Inline style', 'Axe', 'Read', 'Turns', 'Cost', 'Min']
  const lines = rows.map(r => [
    r.task,
    r.arm,
    `${r.accept.passed}/${r.accept.total}`,
    r.tsc.pass ? 'pass' : `${r.tsc.errors} errors`,
    r.lint.findings ?? 'error',
    r.census.systemShare ?? '–',
    r.census.styled + (r.css?.rules ?? 0),
    r.census.inlineStyle,
    r.axe.violations == null ? '–' : r.axe.unmeasured ? `${r.axe.violations} (${r.axe.unmeasured} not run)` : r.axe.violations,
    r.session.read ? Object.entries(r.session.read).filter(([, v]) => v).map(([k]) => k).join(' ') || 'none' : '–',
    r.session.turns ?? '–',
    r.session.costUsd != null ? `$${r.session.costUsd.toFixed(2)}` : '–',
    r.session.minutes ?? '–',
  ])
  return [head, head.map(() => '---'), ...lines].map(cells => `| ${cells.join(' | ')} |`).join('\n')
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
