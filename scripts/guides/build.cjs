#!/usr/bin/env node
/**
 * npm run build:guides: writes GUIDES.md and guides/ for agents from docs/guides/ (decision 0070).
 * The docs site renders the same sources itself. src/lib/guides.test.ts fails when these are out of
 * date, which a change to a token's value can cause too.
 */
const fs = require('fs')
const path = require('path')
const { AGENT_DIR, INDEX, agentFiles, loadGuides } = require('./guides.cjs')

const root = path.join(__dirname, '../..')
const guides = loadGuides(root)
// Start the folder afresh, so a renamed or removed guide leaves no file behind
fs.rmSync(path.join(root, AGENT_DIR), { recursive: true, force: true })
fs.mkdirSync(path.join(root, AGENT_DIR))
for (const [file, content] of Object.entries(agentFiles(guides))) fs.writeFileSync(path.join(root, file), content)
console.log(`Wrote ${INDEX} and ${AGENT_DIR}/: ${guides.length} guides`)
