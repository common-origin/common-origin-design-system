'use strict'

// Reads what the server serves from the installed @common-origin/design-system: the files that
// package publishes for agents, generated from its source (decision 0066 point 2). The server holds
// no component, prop or token facts of its own (decision 0067).

const fs = require('node:fs')
const path = require('node:path')

const PACKAGE_NAME = '@common-origin/design-system'

// Every file the server reads, relative to the package's folder. Each is in the package's published
// `files`; a test holds this list to that.
const SOURCES = {
  manifest: 'components.json',
  componentIndex: 'COMPONENTS.md',
  componentDir: 'components',
  tokenIndex: 'TOKENS.md',
  tokenDir: 'tokens',
  skill: 'skills/common-origin/SKILL.md',
}

// Files that came after 4.0 (decision 0070): served where the installed package has them
const OPTIONAL_SOURCES = {
  guideIndex: 'GUIDES.md',
  guideDir: 'guides',
}

/**
 * Finds the folder of the @common-origin/design-system a project depends on: the one Node would
 * load from `from`, so the server serves the version the product uses.
 */
function findPackageDir(from = process.cwd()) {
  let entry
  try {
    entry = require.resolve(PACKAGE_NAME, { paths: [from] })
  } catch {
    throw new Error(
      `Couldn't find ${PACKAGE_NAME} from ${from}. Start the server in a project that depends on it, or pass --package-dir <folder>.`
    )
  }
  // The entry is in dist/: walk up to the folder whose package.json is the package's own
  let dir = path.dirname(entry)
  while (dir !== path.dirname(dir)) {
    const manifest = path.join(dir, 'package.json')
    if (fs.existsSync(manifest) && JSON.parse(fs.readFileSync(manifest, 'utf8')).name === PACKAGE_NAME) return dir
    dir = path.dirname(dir)
  }
  throw new Error(`Found ${PACKAGE_NAME}'s entry at ${entry}, but not its package.json.`)
}

function stripGeneratedComment(text) {
  return text.replace(/^<!--[\s\S]*?-->\s*/, '')
}

function stripFrontmatter(text) {
  return text.replace(/^---\n[\s\S]*?\n---\n\s*/, '')
}

// Words too common to say anything about what a component or token is for
const COMMON_WORDS = new Set(
  'a about after an and are as at be before by for from has in into is it its of on or such that the their this to use with when which while'.split(' ')
)

/** Splits a query into the lower-case words worth matching */
function words(query) {
  return String(query)
    .toLowerCase()
    .split(/[^a-z0-9-]+/)
    .filter((w) => w.length >= 2 && !COMMON_WORDS.has(w))
}

/** A word without its ending, so delete, deletes, deleted and deleting match */
function stem(word) {
  return word.length > 4 ? word.replace(/(ing|ed|es|s|e)$/, '') : word
}

/**
 * How many of `terms` appear as words in `text`, whatever their ending. A term of five letters or
 * more also matches a longer word it starts, so confirm finds confirmation.
 */
function matches(terms, text) {
  const have = words(text).map(stem)
  return terms.filter((t) => {
    const s = stem(t)
    return have.some((w) => w === s || (s.length >= 5 && w.startsWith(s)))
  }).length
}

/**
 * Loads the package's generated files once. Throws if any is missing: the package is older than
 * 4.0, the first release with an entry per component and per token category.
 */
function loadSource(packageDir) {
  const at = (relative) => path.join(packageDir, relative)
  const missing = Object.values(SOURCES).filter((relative) => !fs.existsSync(at(relative)))
  if (missing.length) {
    throw new Error(
      `${packageDir} has no ${missing.join(', ')}. The server needs ${PACKAGE_NAME} 4.0 or later.`
    )
  }
  const read = (relative) => fs.readFileSync(at(relative), 'utf8')
  const manifest = JSON.parse(read(SOURCES.manifest))
  const { version } = JSON.parse(read('package.json'))

  const components = manifest.components.map((c) => ({
    id: c.id,
    name: c.name,
    group: c.group,
    tier: c.tier,
    description: c.description,
    whenToUse: c.whenToUse,
    whenNotToUse: c.whenNotToUse,
  }))
  const entryFile = (name) => `${SOURCES.componentDir}/${name}.md`
  for (const c of components) {
    if (!fs.existsSync(at(entryFile(c.name)))) throw new Error(`${packageDir} has no ${entryFile(c.name)} for ${c.name}.`)
  }

  const categories = fs
    .readdirSync(at(SOURCES.tokenDir))
    .filter((f) => f.endsWith('.md'))
    .map((f) => f.slice(0, -3))
    .sort()

  // Each token is a table row: | `name` | `--css-variable` | `value` | use |
  const tokens = []
  for (const category of categories) {
    for (const line of read(`${SOURCES.tokenDir}/${category}.md`).split('\n')) {
      const cells = line.split('|').slice(1, -1).map((cell) => cell.trim())
      const name = cells[0] && cells[0].match(/^`([^`]+)`$/)
      // A colour's contrast table names it again: keep its first row, the one with its use
      if (!name || cells.length < 4 || tokens.some((t) => t.name === name[1])) continue
      tokens.push({
        category,
        name: name[1],
        cssVariable: cells[1].replace(/`/g, ''),
        value: cells[2].replace(/`/g, ''),
        use: cells[cells.length - 1],
      })
    }
  }

  // Each guide is a line of the index: - [Title](guides/name.md): when to read it
  const hasGuides = Object.values(OPTIONAL_SOURCES).every((relative) => fs.existsSync(at(relative)))
  const guides = hasGuides
    ? [...read(OPTIONAL_SOURCES.guideIndex).matchAll(/^- \[([^\]]+)\]\(guides\/([\w-]+)\.md\): (.+)$/gm)].map(([, title, name, description]) => ({ name, title, description }))
    : []

  const findComponent = (name) => {
    const key = String(name).trim().toLowerCase()
    return components.find((c) => c.name.toLowerCase() === key || c.id === key)
  }

  return {
    packageDir,
    version,
    groups: [...new Set(components.map((c) => c.group))],
    components,
    categories,
    tokens,
    guides,
    findComponent,
    componentIndex: () => stripGeneratedComment(read(SOURCES.componentIndex)),
    componentEntry: (component) => stripGeneratedComment(read(entryFile(component.name))),
    tokenIndex: () => stripGeneratedComment(read(SOURCES.tokenIndex)),
    tokenEntry: (category) => stripGeneratedComment(read(`${SOURCES.tokenDir}/${category}.md`)),
    guideIndex: () => stripGeneratedComment(read(OPTIONAL_SOURCES.guideIndex)),
    guideEntry: (name) => stripGeneratedComment(read(`${OPTIONAL_SOURCES.guideDir}/${name}.md`)),
    skill: () => stripFrontmatter(read(SOURCES.skill)),
    /**
     * Ranks components, tokens and guides by how many of the query's words their guidance has, as whole
     * words. A word in the name counts three times. A component's "don't use it" isn't counted,
     * because it says what the component isn't for.
     */
    search(query, limit = 8) {
      const terms = words(query)
      if (!terms.length) return { components: [], tokens: [], guides: [] }
      const nameWords = (name) => name.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[.]/g, ' ')
      const rank = (items, scoreOf) =>
        items
          .map((item) => ({ item, score: scoreOf(item) }))
          .filter((r) => r.score > 0)
          .sort((a, b) => b.score - a.score)
          .slice(0, limit)
          .map((r) => r.item)
      return {
        components: rank(components, (c) => 3 * matches(terms, nameWords(c.name)) + matches(terms, `${c.whenToUse} ${c.description}`)),
        tokens: rank(tokens, (t) => 3 * matches(terms, nameWords(t.name)) + matches(terms, t.use)),
        guides: rank(guides, (g) => 3 * matches(terms, g.title) + matches(terms, g.description)),
      }
    },
  }
}

module.exports = { PACKAGE_NAME, SOURCES, OPTIONAL_SOURCES, findPackageDir, loadSource }
