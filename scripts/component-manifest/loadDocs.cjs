/**
 * Loads the docs site's component documentation (`componentDocs` in src/lib/componentsData.ts)
 * in plain Node. The `.docs.tsx` files are TypeScript and JSX and import through the `@/`
 * alias, so this compiles them with Babel as they're required.
 */
const fs = require('fs')
const path = require('path')
const Module = require('module')
const babel = require('@babel/core')

const STUB = path.join(__dirname, 'componentProps.stub.json')

function loadDocs(root) {
  const resolve = Module._resolveFilename
  const extensions = { ...Module._extensions }
  Module._resolveFilename = function (request, parent, ...rest) {
    if (request === '@/tokens') request = path.join(root, 'src/styles/tokens.json')
    else if (request.startsWith('@/')) request = path.join(root, 'src', request.slice(2))
    // The docs read the generator's own output (the prop tables' slice); stub it, so a missing or
    // conflicted file never stops the generator from rebuilding it
    if (/componentProps(\.json)?$/.test(request)) return STUB
    return resolve.call(this, request, parent, ...rest)
  }
  const compile = (module, filename) => {
    const { code } = babel.transformSync(fs.readFileSync(filename, 'utf8'), {
      filename,
      babelrc: false,
      configFile: false,
      presets: [
        ['@babel/preset-env', { targets: { node: 'current' }, modules: 'commonjs' }],
        ['@babel/preset-react', { runtime: 'automatic' }],
        '@babel/preset-typescript',
      ],
    })
    module._compile(code, filename)
  }
  Module._extensions['.ts'] = compile
  Module._extensions['.tsx'] = compile
  Module._extensions['.css'] = () => {}

  try {
    return require(path.join(root, 'src/lib/componentsData.ts')).componentDocs
  } finally {
    Module._resolveFilename = resolve
    for (const ext of ['.ts', '.tsx', '.css']) {
      if (extensions[ext]) Module._extensions[ext] = extensions[ext]
      else delete Module._extensions[ext]
    }
  }
}

module.exports = { loadDocs }
