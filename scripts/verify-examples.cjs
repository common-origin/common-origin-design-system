#!/usr/bin/env node
/**
 * Type-checks the `code` of every example in the component docs against the package's source (#491),
 * and every `ts` and `tsx` block in the guides (#493).
 *
 * An example has two halves: `renderComponent`, which the docs site runs and `tsc` checks, and
 * `code`, the text that people copy and agents read in `components/`. Nothing compiled the text, so
 * it could show icons and props that don't exist. This wraps each one in a small module and checks
 * it in memory, so no build is needed.
 *
 * Examples are excerpts, so some things are filled in:
 * - components, hooks and types they use but don't import come from the package and React
 * - lowercase names they never declare, such as a `save` handler, count as `any`. A capitalised
 *   name that the package doesn't export is an error, unless it's listed in PRODUCT_NAMES
 */
const fs = require('fs')
const path = require('path')
const ts = require('typescript')
const { loadDocs } = require('./component-manifest/loadDocs.cjs')
const { SOURCE_DIR, loadGuides } = require('./guides/guides.cjs')

const root = path.resolve(__dirname, '..')
const PACKAGE = '@common-origin/design-system'
const OUT = path.join(root, 'src', '__examples__')

// Components an example takes from the product around it, not from the package
const PRODUCT_NAMES = new Set([
  'Link', // the router's link, for linkComponent
  'TransactionsTable', // the density guide's region
])

// Examples that can't compile on their own, as 'Component: example name', each with the reason.
// Keep this short: an entry here is an example nobody checks
const SKIP = {}

// Names an example may use as its own variable but that lib.dom also declares as a global
const DOM_GLOBALS = ['close', 'event', 'find', 'history', 'length', 'location', 'name', 'open', 'origin', 'parent', 'print', 'scroll', 'self', 'status', 'stop', 'top']

// 'Cannot find name', with and without a suggestion, and the shorthand-property and namespace forms
const CANNOT_FIND_NAME = new Set([2304, 2552, 18004, 2503])

/** The names a module declares at its top level, its imports included */
function topLevelNames(source) {
  const names = new Set()
  const add = name => (ts.isIdentifier(name) ? names.add(name.text) : name.elements.forEach(element => element.name && add(element.name)))
  for (const statement of ts.createSourceFile('example.tsx', source, ts.ScriptTarget.Latest, false, ts.ScriptKind.TSX).statements) {
    if (ts.isVariableStatement(statement)) statement.declarationList.declarations.forEach(({ name }) => add(name))
    else if (ts.isImportDeclaration(statement)) {
      const { name, namedBindings } = statement.importClause ?? {}
      for (const binding of [name, namedBindings?.name, ...(namedBindings?.elements ?? []).map(element => element.name)]) if (binding) add(binding)
    } else if (statement.name) add(statement.name)
  }
  return names
}

/** Where the JSX starts, when an example declares things and then shows bare JSX */
const firstBareJsx = lines => lines.findIndex(line => /^(<|\{\/\*)/.test(line))

/** The example as the body of a module, and how many lines that adds above it */
function wrap(code) {
  const source = code.replace(/\s+$/, '')
  if (/^\s*((\/\/.*|['"]use client['"];?)\n\s*)*import\s/.test(source)) return { before: '', body: source, after: '' }
  const lines = source.split('\n')
  const indent = Math.min(...lines.filter(line => line.trim()).map(line => line.match(/^\s*/)[0].length))
  const flat = lines.map(line => line.slice(indent))
  const jsx = firstBareJsx(flat)
  if (jsx === 0) return { before: 'export const Example = () => (<>\n', body: flat.join('\n'), after: '\n</>)' }
  if (jsx > 0 && !flat.some(line => /^return\b/.test(line))) {
    // Declarations, then the JSX that uses them. The return shares a line, so line numbers hold
    flat[jsx] = `return (<>${flat[jsx]}`
    return { before: 'export function Example() {\n', body: flat.join('\n'), after: '\n</>)\n}' }
  }
  return { before: 'export function Example() {\n', body: flat.join('\n'), after: '\n}' }
}

function compilerOptions() {
  const config = ts.readConfigFile(path.join(root, 'tsconfig.json'), ts.sys.readFile).config
  const { options } = ts.parseJsonConfigFileContent({ compilerOptions: config.compilerOptions, files: [] }, ts.sys, root)
  return {
    ...options,
    allowUmdGlobalAccess: true, // `React.useState` without an import
    incremental: false,
    isolatedModules: false,
    noImplicitAny: false,
    plugins: undefined,
    paths: { ...options.paths, [PACKAGE]: ['./src/index.ts'], [`${PACKAGE}/tokens`]: ['./src/tokens.ts'] },
  }
}

/**
 * @param {{ component: string, name: string, code: string, file?: string, path?: string }[]} examples
 *   `path` is where the code says it goes, so that examples can import each other
 * @returns {{ component: string, name: string, file?: string, line: number, message: string }[]}
 */
function checkExamples(examples) {
  const options = compilerOptions()
  const sources = new Map()
  const host = ts.createCompilerHost(options, true)
  const { fileExists, readFile, getSourceFile } = host
  // An example's folder isn't on disk, and a file in it can import the one beside it
  host.directoryExists = undefined
  const parsed = new Map()
  host.fileExists = file => sources.has(file) || fileExists(file)
  host.readFile = file => sources.get(file) ?? readFile(file)
  host.getSourceFile = (file, version, ...rest) => {
    if (sources.has(file)) return ts.createSourceFile(file, sources.get(file), version, true)
    if (!parsed.has(file)) parsed.set(file, getSourceFile(file, version, ...rest))
    return parsed.get(file)
  }

  const entries = examples.map((example, i) => {
    const wrapped = wrap(example.code)
    // An example that's a module of its own can declare these names beside the filled-in ones
    const own = topLevelNames(wrapped.before + wrapped.body + wrapped.after)
    return {
      ...example,
      wrapped,
      path: path.join(OUT, example.path ?? `example${i}.tsx`),
      package: new Set(),
      react: new Set(),
      unknown: new Set(DOM_GLOBALS.filter(name => !own.has(name))),
    }
  })
  const write = entry => {
    const filledIn = [
      entry.package.size ? `import { ${[...entry.package].join(', ')} } from '${PACKAGE}';` : '',
      entry.react.size ? `import { ${[...entry.react].join(', ')} } from 'react';` : '',
      ...[...entry.unknown].map(name => `declare const ${name}: any;`),
      'export {};',
    ]
    entry.above = `${filledIn.join(' ')}\n${entry.wrapped.before}`
    sources.set(entry.path, entry.above + entry.wrapped.body + entry.wrapped.after)
  }
  entries.forEach(write)

  // What the package exports, to tell a missing import from a component that doesn't exist
  const packageIndex = path.join(OUT, 'package.ts')
  sources.set(packageIndex, `export * from '${PACKAGE}'`)

  const build = previous => ts.createProgram([packageIndex, ...entries.map(entry => entry.path)], options, host, previous)
  const diagnose = program =>
    entries.map(entry => {
      const file = program.getSourceFile(entry.path)
      const syntax = program.getSyntacticDiagnostics(file)
      return syntax.length ? syntax : program.getSemanticDiagnostics(file)
    })

  // First pass: find the names each example leaves out. Second pass: fill them in and check
  const first = build()
  const checker = first.getTypeChecker()
  const fromPackage = new Set(
    checker.getExportsOfModule(checker.getSymbolAtLocation(first.getSourceFile(packageIndex))).map(symbol => symbol.name)
  )
  const fromReact = new Set(Object.keys(require('react')))
  diagnose(first).forEach((diagnostics, i) => {
    for (const { code, file, start, length } of diagnostics) {
      if (!CANNOT_FIND_NAME.has(code)) continue
      const name = file.text.slice(start, start + length)
      if (fromPackage.has(name)) entries[i].package.add(name)
      else if (fromReact.has(name)) entries[i].react.add(name)
      else if (/^[a-z_$][\w$]*$/.test(name) || PRODUCT_NAMES.has(name)) entries[i].unknown.add(name)
    }
    write(entries[i])
  })

  return diagnose(build(first)).flatMap((diagnostics, i) => {
    const { component, name, file, above } = entries[i]
    const linesAbove = above.split('\n').length - 1
    return diagnostics.map(diagnostic => ({
      component,
      name,
      file,
      line: diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start).line + 1 - linesAbove,
      message: ts.flattenDiagnosticMessageText(diagnostic.messageText, ' ').replace(/\s+/g, ' ').slice(0, 240),
    }))
  })
}

/** Each docs file by its component's id, for error messages */
function docsFiles() {
  const files = new Map()
  const walk = dir => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(full)
      else if (entry.name.endsWith('.docs.tsx')) {
        const id = fs.readFileSync(full, 'utf8').match(/^ {2}id: ['"]([^'"]+)['"]/m)?.[1]
        if (id) files.set(id, path.relative(root, full))
      }
    }
  }
  walk(path.join(root, 'src/components'))
  return files
}

/**
 * The TypeScript a guide shows. A block that starts with its file's path, such as
 * `// app/layout.tsx`, is checked as that file, beside the guide's others.
 */
function guideExamples() {
  return loadGuides(root).flatMap(({ name, blocks }) =>
    blocks
      .filter(block => block.type === 'code' && /^tsx?$/.test(block.lang))
      .map(({ text }, i) => {
        const at = text.match(/^\/\/ ([\w./-]+\.tsx?)\n/)?.[1]
        return { component: name, name: at ?? `code block ${i + 1}`, code: text, file: `${SOURCE_DIR}/${name}.md`, path: at && path.join(name, at) }
      })
  )
}

function main() {
  const files = docsFiles()
  const all = loadDocs(root).flatMap(doc =>
    (doc.examples || []).map(({ name, code }) => ({ component: doc.component || doc.name, name, code, file: files.get(doc.id) }))
  )
  const key = example => `${example.component}: ${example.name}`
  const stale = Object.keys(SKIP).filter(skipped => !all.some(example => key(example) === skipped))
  if (stale.length) {
    console.error(`verify-examples: SKIP names examples that don't exist: ${stale.join(', ')}`)
    process.exit(1)
  }
  const examples = all.filter(example => !(key(example) in SKIP))
  examples.push(...guideExamples())
  const problems = checkExamples(examples)
  if (problems.length) {
    console.error(`${new Set(problems.map(key)).size} docs example(s) don't compile. Fix the example's \`code\` (line numbers are within it):\n`)
    for (const problem of problems) console.error(`  ${problem.file} "${problem.name}", line ${problem.line}: ${problem.message}`)
    process.exit(1)
  }
  console.log(`Docs examples OK (${examples.length} checked${Object.keys(SKIP).length ? `, ${Object.keys(SKIP).length} skipped` : ''})`)
}

module.exports = { checkExamples, guideExamples }
if (require.main === module) main()
