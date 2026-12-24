#!/usr/bin/env node
'use strict'

// Starts the Common Origin MCP server over stdio. Run it from a project that depends on
// @common-origin/design-system: npx -y @common-origin/mcp [--package-dir <folder>]

const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js')
const { createServer } = require('./server.cjs')
const { findPackageDir } = require('./lib/source.cjs')

function packageDirArg(argv) {
  const i = argv.indexOf('--package-dir')
  if (i === -1) return undefined
  if (!argv[i + 1]) throw new Error('--package-dir needs a folder.')
  return require('node:path').resolve(argv[i + 1])
}

async function main() {
  const packageDir = packageDirArg(process.argv.slice(2)) || findPackageDir(process.cwd())
  const server = createServer({ packageDir })
  await server.connect(new StdioServerTransport())
}

main().catch((error) => {
  // stdout carries the protocol, so errors go to stderr
  console.error(`common-origin-mcp: ${error.message}`)
  process.exit(1)
})
