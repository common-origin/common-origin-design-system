#!/usr/bin/env node
/**
 * npm run build:components: writes components.json and COMPONENTS.md at the repository root,
 * from the component source and the docs site's documentation (decision 0066). Both ship in
 * the package. It also writes the docs site's slice of it, each page's props
 * (src/lib/componentProps.json). src/lib/componentManifest.test.ts fails when any is out of date.
 */
const fs = require('fs')
const path = require('path')
const { extractProps } = require('./extractProps.cjs')
const { loadDocs } = require('./loadDocs.cjs')
const { buildManifest, problems, renderMarkdown, propsById, PROPS_FILE } = require('./manifest.cjs')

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
fs.writeFileSync(path.join(root, PROPS_FILE), JSON.stringify(propsById(manifest), null, 2) + '\n')
console.log(`Wrote components.json, COMPONENTS.md and ${PROPS_FILE}: ${manifest.components.length} components`)
