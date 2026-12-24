/**
 * Reads every exported component's props from the TypeScript source (decision 0066).
 *
 * For each export of src/index.ts that can be called with props (a function component,
 * forwardRef or memo), it lists the props declared in this repository: props inherited from
 * React's or the DOM's own types are left out. A prop's type is the one written in its
 * declaration, with a short named union of literals spelt out, so an agent sees the values it
 * can pass. `accepts` lists every prop name the component takes, inherited ones included.
 * `defaults` holds the default each prop gets in the component's own code, where it's a literal
 * (#443): `({ size = 'medium' })`, or the same destructuring from a `props` parameter.
 */
const path = require('path')
const ts = require('typescript')

const LITERAL = ts.TypeFlags.StringLiteral | ts.TypeFlags.NumberLiteral | ts.TypeFlags.BooleanLiteral
// A longer union (every icon name, every background) keeps its alias name: spelt out, it would
// bury the prop table
const MAX_SPELT_OUT = 12

function isOwnDeclaration(declaration, root) {
  const file = declaration.getSourceFile().fileName
  return file.startsWith(path.join(root, 'src')) && !file.includes('node_modules')
}

function literalUnion(type, checker) {
  if (!type.isUnion() || !type.types.every((member) => member.flags & LITERAL)) return null
  if (type.types.length > MAX_SPELT_OUT) return null
  const values = type.types.map((member) => checker.typeToString(member))
  // TypeScript splits `boolean` into `false | true`
  if (values.length === 2 && values.includes('true') && values.includes('false')) return 'boolean'
  return values.join(' | ')
}

function typeText(symbol, declaration, checker) {
  const type = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(symbol, declaration))
  const written = declaration.type ? declaration.type.getText().replace(/\s+/g, ' ') : null
  // A named alias of literals reads better spelt out: `BadgeVariant` → `"default" | "accent"`
  if (written && /^[A-Za-z_.]+$/.test(written)) {
    const spelt = literalUnion(type, checker)
    if (spelt) return spelt
  }
  if (written) return written.replace(/\s*\|\s*undefined\b/g, '')
  return checker.typeToString(type, undefined, ts.TypeFormatFlags.NoTruncation)
}

function jsDocDefault(symbol) {
  const tag = symbol.getJsDocTags().find((t) => t.name === 'default' || t.name === 'defaultValue')
  return tag ? ts.displayPartsToString(tag.text).trim() : undefined
}

// The function a component's export runs: a function, or the function passed to forwardRef or memo,
// following a name to where it's declared (`forwardRef(AgentInputWithRef)`)
function implementation(declaration, checker) {
  let node = ts.isVariableDeclaration(declaration) ? declaration.initializer : declaration
  for (let step = 0; node && step < 10; step++) {
    if (ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node) || ts.isArrowFunction(node)) return node
    if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node)) node = node.expression
    else if (ts.isCallExpression(node)) node = node.arguments[0]
    else if (ts.isIdentifier(node)) {
      let symbol = checker.getSymbolAtLocation(node)
      if (symbol && symbol.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol)
      const target = symbol && symbol.valueDeclaration
      node = target && ts.isVariableDeclaration(target) ? target.initializer : target
    } else return null
  }
  return null
}

// A literal's value as the docs write it: a string's text, a number, true or false
function literalValue(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text
  if (ts.isNumericLiteral(node)) return node.text
  if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken && ts.isNumericLiteral(node.operand)) return `-${node.operand.text}`
  if (node.kind === ts.SyntaxKind.TrueKeyword) return 'true'
  if (node.kind === ts.SyntaxKind.FalseKeyword) return 'false'
  return undefined
}

function bindingDefaults(pattern, defaults) {
  for (const element of pattern.elements) {
    if (element.dotDotDotToken || !element.initializer) continue
    const key = element.propertyName || element.name
    if (!ts.isIdentifier(key) && !ts.isStringLiteral(key)) continue
    const value = literalValue(element.initializer)
    if (value !== undefined) defaults[key.text] = value
  }
}

function sourceDefaults(declaration, checker) {
  const fn = declaration && implementation(declaration, checker)
  const param = fn && fn.parameters[0]
  if (!param) return {}
  const defaults = {}
  if (ts.isObjectBindingPattern(param.name)) bindingDefaults(param.name, defaults)
  // `(props) => { const { size = 'medium' } = props }`
  if (ts.isIdentifier(param.name) && fn.body && ts.isBlock(fn.body)) {
    for (const statement of fn.body.statements) {
      if (!ts.isVariableStatement(statement)) continue
      for (const variable of statement.declarationList.declarations) {
        if (ts.isObjectBindingPattern(variable.name) && variable.initializer && ts.isIdentifier(variable.initializer) && variable.initializer.text === param.name.text) {
          bindingDefaults(variable.name, defaults)
        }
      }
    }
  }
  return defaults
}

// The tag of an element interface: HTMLInputElement's Input is input, HTMLAnchorElement's is a
const TAGS = { Anchor: 'a', Paragraph: 'p', Image: 'img', UList: 'ul', OList: 'ol', LI: 'li', TextArea: 'textarea', '': 'element' }
const tagOf = (name) => TAGS[name] ?? name.toLowerCase()

function extractProps(root) {
  const config = ts.getParsedCommandLineOfConfigFile(path.join(root, 'tsconfig.json'), {}, {
    ...ts.sys,
    onUnRecoverableConfigFileDiagnostic: (diagnostic) => {
      throw new Error(ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'))
    },
  })
  const entry = path.join(root, 'src/index.ts')
  const program = ts.createProgram([entry], config.options)
  const checker = program.getTypeChecker()
  const moduleSymbol = checker.getSymbolAtLocation(program.getSourceFile(entry))

  const components = {}
  for (const exported of checker.getExportsOfModule(moduleSymbol)) {
    if (!/^[A-Z]/.test(exported.name)) continue
    const symbol = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported
    const declaration = symbol.valueDeclaration
    if (!declaration) continue
    const [signature] = checker.getSignaturesOfType(
      checker.getTypeOfSymbolAtLocation(symbol, declaration),
      ts.SignatureKind.Call,
    )
    if (!signature) continue
    if (!signature.parameters[0]) {
      components[exported.name] = { props: [], accepts: [], defaults: {} }
      continue
    }
    const propsType = checker.getTypeOfSymbolAtLocation(signature.parameters[0], declaration)
    // Props can be a union (Button is a button or a link): take each prop from the first member
    // that has it, required only when every member requires it
    const members = propsType.isUnion() ? propsType.types : [propsType]
    const byName = new Map()
    for (const member of members) {
      for (const prop of checker.getPropertiesOfType(member)) {
        const required = !(prop.flags & ts.SymbolFlags.Optional)
        const seen = byName.get(prop.name)
        if (seen) seen.required = seen.required && required
        else byName.set(prop.name, { symbol: prop, required, count: 0 })
        byName.get(prop.name).count++
      }
    }

    const props = []
    let element
    for (const [name, { symbol: prop, required, count }] of byName) {
      const own = (prop.declarations || []).filter((d) => isOwnDeclaration(d, root))
      if (!own.length) {
        // An inherited event handler names the element whose attributes the props take (#458)
        if (!element && /^on[A-Z]/.test(name)) {
          const match = checker.typeToString(checker.getTypeOfSymbolAtLocation(prop, declaration)).match(/<HTML(\w*)Element>/)
          if (match) element = tagOf(match[1])
        }
        continue
      }
      props.push({
        name,
        type: typeText(prop, own[0], checker),
        required: required && count === members.length,
        description: ts.displayPartsToString(prop.getDocumentationComment(checker)).trim() || undefined,
        default: jsDocDefault(prop),
      })
    }
    components[exported.name] = { props, accepts: [...byName.keys()], defaults: sourceDefaults(declaration, checker) }
    if (element) components[exported.name].element = element
  }
  return components
}

module.exports = { extractProps }
