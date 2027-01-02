#!/usr/bin/env node
/**
 * npm run verify:guides: fails when this branch changes a file a guide describes (its `covers`) and
 * neither changes the guide nor says why it's still right (decision 0070). The reason goes in a line
 * of a commit message, in the commit that made the change or a later one:
 *
 *   Docs-unchanged: density - only a comment changed
 *
 * It compares with the merge base with origin/main, counting uncommitted changes, and CI runs it on
 * every pull request. A commit's reason doesn't cover changes made after it.
 */
const fs = require('fs')
const path = require('path')
const { execFileSync } = require('child_process')
const { SOURCE_DIR, parseFrontMatter } = require('./guides.cjs')

// Spaces and tabs, never a line break: the next line, such as a co-author, isn't a reason
const REASON = /^Docs-unchanged:[ \t]*([\w-]+?)[ \t]*(?:[ \t][-–—][ \t]|:[ \t])[ \t]*(\S.*)$/gim

/**
 * What's wrong with a branch.
 * @param {{ name: string, covers: string[] }[]} guides
 * @param {string[]} changed every file that differs from the base, committed or not
 * @param {{ message: string, files: string[] }[]} commits the branch's commits, oldest first
 * @param {string[]} uncommitted the files with changes that aren't in a commit
 */
function findProblems({ guides, changed, commits, uncommitted = [] }) {
  const reasons = commits.flatMap(({ message }, at) => [...message.matchAll(REASON)].map(([, name]) => ({ name, at })))
  const problems = [...new Set(reasons.map((r) => r.name))]
    .filter((name) => !guides.some((g) => g.name === name))
    .map((name) => `A commit says "Docs-unchanged: ${name}", but there's no guide called ${name}. The guides: ${guides.map((g) => g.name).join(', ')}.`)
  for (const { name, covers } of guides) {
    const source = `${SOURCE_DIR}/${name}.md`
    const files = covers.filter((file) => changed.includes(file))
    if (!files.length || changed.includes(source)) continue
    // The last change to what it describes: a reason has to come with it or after it
    const last = files.some((file) => uncommitted.includes(file))
      ? Infinity
      : commits.reduce((found, commit, at) => (commit.files.some((file) => files.includes(file)) ? at : found), -1)
    if (reasons.some((r) => r.name === name && r.at >= last)) continue
    problems.push(
      `${files.join(' and ')} changed, and ${source} describes ${files.length > 1 ? 'them' : 'it'}.\n` +
        `    Update the guide, or if it's still right, say why in a commit message: "Docs-unchanged: ${name} - <reason>"`
    )
  }
  return problems
}

function main() {
  const root = path.resolve(__dirname, '../..')
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 })
  const lines = (text) => text.split('\n').filter(Boolean)
  let base
  try {
    base = git('merge-base', 'HEAD', 'origin/main').trim()
  } catch {
    console.error("Can't compare with origin/main, so can't tell which guides this branch affects. Run: git fetch origin main")
    process.exit(1)
  }
  const guides = fs
    .readdirSync(path.join(root, SOURCE_DIR))
    .filter((file) => file.endsWith('.md') && file !== 'README.md')
    .map((file) => ({ name: file.slice(0, -3), covers: parseFrontMatter(fs.readFileSync(path.join(root, SOURCE_DIR, file), 'utf8')).covers }))
  const commits = git('log', '--reverse', '--topo-order', '--no-renames', '--name-only', '--format=%x01%B%x02', `${base}..HEAD`)
    .split('\x01')
    .slice(1)
    .map((entry) => {
      const [message, files] = entry.split('\x02')
      return { message, files: lines(files) }
    })
  const problems = findProblems({
    guides,
    changed: [...lines(git('diff', '--no-renames', '--name-only', base)), ...lines(git('ls-files', '--others', '--exclude-standard'))],
    commits,
    uncommitted: lines(git('diff', '--no-renames', '--name-only', 'HEAD')),
  })
  if (problems.length) {
    console.error(`${problems.length} guide(s) need a look:\n\n  ${problems.join('\n\n  ')}\n`)
    process.exit(1)
  }
  console.log(`Guides OK (${guides.length} guides, ${commits.length} commits)`)
}

module.exports = { findProblems }
if (require.main === module) main()
