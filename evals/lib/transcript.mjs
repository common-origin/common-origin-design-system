/**
 * What a headless session did, read from its stream-json transcript (#441): what it loaded, what
 * it read of the package, and what that cost.
 */

/** Reads of the package's built code, not its agent docs: a sign the docs didn't answer the question */
const DIST = /design-system\/dist\b|components\/(atoms|molecules|organisms|layout)\/\w+\/\w+\.mjs\b/

/** An entry of the component or token manifest: `components/Button`, `tokens/color` */
const ENTRY = /design-system\/(components|tokens)\/([\w-]+)\.md\b/g

/**
 * The questions a final message lists under "Not in the docs", which the skill asks for when its
 * entries don't answer one (#453): the items of the first list after that heading
 */
export function docGaps(message) {
  const lines = message.split('\n')
  // A heading: the phrase at the start of its line, after any #, list marker, number, ** or _
  // markup. A sentence that only mentions it ("nothing was not in the docs") isn't one (#462)
  const start = lines.findIndex(line => /^\s*(?:#+\s*)?(?:(?:[-*]|\d+[.)])\s+)?[*_]*not in the docs\b/i.test(line))
  if (start < 0) return []
  const rest = lines[start].replace(/^.*?not in the docs/i, '').replace(/^[\s*_:#-]+/, '').trim()
  // "Not in the docs: none", or one question on the heading's own line. A bracketed note or a
  // remainder ending in a colon ("(worth a look):") introduces the list below it
  const introducesList = !rest || rest.startsWith('(') || rest.endsWith(':')
  if (!introducesList) return /^(none|nothing)\b/i.test(rest) ? [] : [rest]
  const items = []
  for (const line of lines.slice(start + 1)) {
    const item = line.match(/^\s*(?:[-*]|\d+[.)])\s+(.*\S)/)
    if (item) items.push(item[1])
    // The list ends at its first other line; before it, only a heading ends the search
    else if (line.trim() && (items.length || /^\s*(#|\*\*)/.test(line))) break
  }
  return items
}

export function parse(text) {
  return text.split('\n').filter(Boolean).flatMap(line => {
    try {
      return [JSON.parse(line)]
    } catch {
      return []
    }
  })
}

/** The skills and non-built-in plugins the session loaded, from its init message */
export function loaded(lines) {
  const init = lines.find(l => l.type === 'system' && l.subtype === 'init')
  if (!init) return null
  return {
    skills: [...(init.skills ?? [])].sort(),
    plugins: (init.plugins ?? []).filter(p => p.path !== 'builtin').map(p => p.name).sort(),
  }
}

export function readTranscript(text) {
  const lines = parse(text)
  const uses = lines.flatMap(l => (l.type === 'assistant' ? l.message?.content ?? [] : [])).filter(c => c.type === 'tool_use')
  const inputs = uses.map(u => JSON.stringify(u.input ?? {}))
  const touched = pattern => inputs.some(input => input.includes(pattern))
  const result = lines.find(l => l.type === 'result') ?? {}
  const entries = new Set()
  for (const input of inputs) for (const [, kind, name] of input.matchAll(ENTRY)) entries.add(`${kind}/${name}`)
  return {
    turns: result.num_turns ?? null,
    costUsd: result.total_cost_usd ?? null,
    isError: result.is_error ?? null,
    // Tokens written to the prompt cache: what the session added to its context, read files included
    cacheWrite: result.usage?.cache_creation_input_tokens ?? null,
    // Reads the Read tool cut short at its token cap, so the session saw only part of the file
    cutReads: lines.filter(l => l.tool_use_result?.file?.truncatedByTokenCap).length,
    distReads: inputs.filter(input => DIST.test(input)).length,
    entries: [...entries].sort(),
    loaded: loaded(lines),
    finalMessage: typeof result.result === 'string' ? result.result : '',
    docGaps: docGaps(typeof result.result === 'string' ? result.result : ''),
    read: {
      components: touched('COMPONENTS.md') || touched('design-system/components/') || touched('components.json'),
      tokens: touched('TOKENS.md') || touched('design-system/tokens/'),
      skill: touched('SKILL.md') || uses.some(u => u.name === 'Skill'),
      eslint: uses.some(u => u.name === 'Bash' && /eslint/.test(u.input?.command ?? '')),
    },
  }
}

/**
 * What's wrong with what a session loaded, for its arm: a skill beyond Claude Code's own
 * (`builtIn`) and the arm's, an arm's skill it didn't load, or any plugin. Empty when it's right.
 */
export function isolationProblems(found, builtIn, armSkills) {
  if (!found) return ["The transcript has no init message, so what the session loaded can't be checked"]
  const extra = found.skills.filter(s => !builtIn.includes(s) && !armSkills.includes(s))
  const missing = armSkills.filter(s => !found.skills.includes(s))
  return [
    extra.length ? `Skills it shouldn't have: ${extra.join(', ')}` : null,
    missing.length ? `Skills it should have: ${missing.join(', ')}` : null,
    found.plugins.length ? `Plugins: ${found.plugins.join(', ')}` : null,
  ].filter(Boolean)
}
