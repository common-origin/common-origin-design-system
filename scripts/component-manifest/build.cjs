#!/usr/bin/env node
/**
 * npm run build:components: writes components.json and COMPONENTS.md at the repository root,
 * from the component source and the docs site's documentation (decision 0066). Both ship in
 * the package. src/lib/componentManifest.test.ts fails when they're out of date.
 */
const fs = require('fs')
const path = require('path')
const { extractProps } = require('./extractProps.cjs')
const { loadDocs } = require('./loadDocs.cjs')
const { buildManifest, problems, renderMarkdown } = require('./manifest.cjs')

const root = path.join(__dirname, '../..')
const sources = extractProps(root)
const docs = loadDocs(root)
const found = problems(docs, sources)
if (found.length) {
  console.error(`The component docs and source disagree in ${found.length} place(s):\n\n  ${found.join('\n  ')}\n`)
  process.exit(1)
}
const manifest = buildManifest(docs, sources)
fs.writeFileSync(path.join(root, 'components.json'), JSON.stringify(manifest, null, 2) + '\n')
fs.writeFileSync(path.join(root, 'COMPONENTS.md'), renderMarkdown(manifest))
console.log(`Wrote components.json and COMPONENTS.md: ${manifest.components.length} components`)
