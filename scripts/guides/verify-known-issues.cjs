#!/usr/bin/env node
'use strict'

/**
 * npm run verify:known-issues: fails when docs/guides/known-issues.md lists an issue that's closed or
 * doesn't exist, or a row with no issue (#493). It asks GitHub, so CI runs it and `npm run check`
 * doesn't. On a pull request it also fails when merging would close a listed issue, so that the row
 * goes with the fix, and main and other pull requests don't fail afterwards. When GitHub can't be reached it says so and passes: that says nothing about the guide.
 */
const { execFileSync } = require('child_process')
const fs = require('fs')
const path = require('path')

const GUIDE = 'docs/guides/known-issues.md'
const REPO = 'common-origin/common-origin-design-system'

/** The issue each row of the guide's tables links to, or null for a row with none */
function listedIssues(text) {
  const rows = text.split('\n').filter((line) => line.startsWith('|'))
  // A table's first two lines are its header and the line under it
  const isBody = (row, i) => !/^\|[\s:|-]+\|$/.test(row) && !/^\|[\s:|-]+\|$/.test(rows[i + 1] ?? '')
  return rows.filter(isBody).map((row) => ({
    row,
    issue: Number(row.match(new RegExp(`github\\.com/${REPO}/issues/(\\d+)`))?.[1]) || null,
  }))
}

/** The issues that GitHub closes when a pull request with this description and these commits merges */
function closedByMerging(description, commits = '') {
  // GitHub ignores a keyword in a comment or in code
  const visible = description.replace(/<!--[\s\S]*?-->|```[\s\S]*?```|`[^`\n]*`/g, '')
  const keyword = new RegExp(`\\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?):?\\s+(?:(?:${REPO})?#|https://github\\.com/${REPO}/issues/)(\\d+)`, 'gi')
  return new Set([...`${visible}\n${commits}`.matchAll(keyword)].map(([, issue]) => Number(issue)))
}

/**
 * What's wrong with the guide. `stateOf` gives an issue's state, or 'missing'. `closing` is the
 * issues this pull request closes.
 */
async function findProblems(text, stateOf, closing = new Set()) {
  const checked = await Promise.all(
    listedIssues(text).map(async ({ row, issue }) => {
      if (!issue) return `A row links to no issue: ${row}`
      if (closing.has(issue)) return `Merging this pull request closes #${issue}. Take its row out of ${GUIDE} here.`
      const state = await stateOf(issue)
      if (state === 'open') return null
      return `#${issue} is ${state === 'missing' ? "not an issue in this repository" : state}. Take its row out of ${GUIDE}, or link the issue that's still open.`
    })
  )
  return checked.filter(Boolean)
}

async function stateOnGitHub(issue) {
  const response = await fetch(`https://api.github.com/repos/${REPO}/issues/${issue}`, {
    headers: {
      accept: 'application/vnd.github+json',
      ...(process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
    },
    signal: AbortSignal.timeout(15000),
  })
  if (response.status === 404 || response.status === 410) return 'missing'
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`)
  return (await response.json()).state
}

/** From the event that started CI; none outside a pull request */
function closedByThisPullRequest() {
  if (!process.env.GITHUB_EVENT_PATH) return new Set()
  const { pull_request: pr } = JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'))
  if (!pr) return new Set()
  const commits = execFileSync('git', ['log', '--format=%B', `${pr.base.sha}..${pr.head.sha}`], { encoding: 'utf8' })
  return closedByMerging(pr.body ?? '', commits)
}

async function main() {
  const text = fs.readFileSync(path.resolve(__dirname, '../..', GUIDE), 'utf8')
  const closing = closedByThisPullRequest()
  let problems
  try {
    problems = await findProblems(text, stateOnGitHub, closing)
  } catch (error) {
    console.warn(`Couldn't check the known issues: ${error.message}`)
    return
  }
  if (problems.length) {
    console.error(problems.join('\n'))
    process.exitCode = 1
    return
  }
  console.log(`Known issues OK (${listedIssues(text).length} open)`)
}

module.exports = { closedByMerging, findProblems, listedIssues }
if (require.main === module) main()
