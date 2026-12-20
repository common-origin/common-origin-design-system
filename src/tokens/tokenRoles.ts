import fs from 'fs'
import path from 'path'
import ts from 'typescript'
import { findTokenReads, ROOT, type TokenRead } from './tokenReads'

// Which CSS property each colour token may be used on (#236). Decision 0031 names colour tokens by
// the property they're for, so `color.border.*` belongs on a border and nowhere else. The map is
// the owner's (#236, 2026-11-07); it starts strict and is only widened by a decision.

export type Role = { tokens: RegExp; name: string; properties: RegExp }

export const ROLES: Role[] = [
  { name: 'color.text', tokens: /^semantic\.color\.text\./, properties: /^color$/ },
  { name: 'color.icon', tokens: /^semantic\.color\.icon\./, properties: /^(color|fill|stroke)$/ },
  { name: 'color.border', tokens: /^semantic\.color\.border\./, properties: /^(border|outline)(-[a-z-]+)?$/ },
  { name: 'color.fill', tokens: /^semantic\.color\.fill\./, properties: /^background(-color)?$/ },
  { name: 'surface', tokens: /^semantic\.surface\./, properties: /^background(-color)?$/ },
  // Mixes `-text` and fill steps until #196 decides the data palette
  { name: 'color.category', tokens: /^semantic\.color\.category\./, properties: /^(color|background(-color)?|fill|stroke)$/ },
]

export const roleOf = (token: string) => ROLES.find((role) => role.tokens.test(token))

// Properties a colour can be written to. An object key that isn't one of these (`up`, `danger`) is
// a lookup table, not a style, so its property is unknown.
const COLOUR_PROPERTY =
  /^(color|background(-color|-image)?|(border|outline)(-[a-z-]+)?|fill|stroke|box-shadow|text-shadow|text-decoration(-color)?|caret-color|accent-color|column-rule(-color)?|scrollbar-color)$/

const kebab = (key: string) => key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)

type Node = { [key: string]: unknown }

/** Component tokens → the semantic colour tokens their value references, through other component tokens */
export function colourReferences(): Map<string, string[]> {
  const values = new Map<string, string>()
  const walk = (node: Node, at: string[]) => {
    for (const [key, child] of Object.entries(node)) {
      if (key.startsWith('$') || !child || typeof child !== 'object') continue
      const next = [...at, key]
      if ('$value' in (child as Node)) values.set(next.join('.'), JSON.stringify((child as Node).$value))
      else walk(child as Node, next)
    }
  }
  walk(JSON.parse(fs.readFileSync(path.join(ROOT, 'src/tokens/component/index.json'), 'utf8')), [])
  const resolve = (token: string, seen: Set<string>): string[] => {
    if (seen.has(token)) return []
    seen.add(token)
    return [...(values.get(token) ?? '').matchAll(/\{((?:semantic|component)\.[^}]+)\}/g)].flatMap(([, ref]) =>
      ref.startsWith('component.') ? resolve(ref, seen) : roleOf(ref) ? [ref] : []
    )
  }
  const found = new Map<string, string[]>()
  for (const token of values.keys()) {
    const refs = [...new Set(resolve(token, new Set()))]
    if (refs.length) found.set(token, refs)
  }
  return found
}

/** The CSS property a template position writes to, from the template's text before it */
function propertyInTemplate(span: ts.TemplateSpan): string | undefined {
  const template = span.parent
  let text = template.head.text
  for (const each of template.templateSpans) {
    if (each === span) break
    // Another interpolation stands in as a placeholder
    text += '\uE000' + each.literal.text
  }
  text = text.replace(/\/\*[\s\S]*?\*\//g, '')
  // The declaration the value sits in starts after the last `;`, `{` or `}`, and after any
  // interpolations that stand alone before it (a mixin on its own line)
  const declaration = text
    .slice(Math.max(text.lastIndexOf(';'), text.lastIndexOf('{'), text.lastIndexOf('}')) + 1)
    .replace(/^(\s*\uE000\s*\n)+/, '')
  return /^\s*([-a-z]+)\s*:[^:]*$/.exec(declaration)?.[1]
}

const LOGICAL = [ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.AmpersandAmpersandToken]

/**
 * Finds the CSS properties a value ends up in, following it through the code: conditionals,
 * interpolated functions, CSS strings, variables, lookup tables, function arguments and results,
 * and styled components' props. Anything it can't follow makes the answer undefined: unknown,
 * which fails closed.
 */
export class PropertyFinder {
  private identifiers = new Map<ts.SourceFile, ts.Identifier[]>()
  private checker: ts.TypeChecker

  constructor(
    private program: ts.Program,
    /** The files a value can be used in */
    private files: (file: ts.SourceFile) => boolean
  ) {
    this.checker = program.getTypeChecker()
  }

  /** The CSS properties a read's value is written to, or undefined if that can't be told */
  of(read: TokenRead): string[] | undefined {
    return this.from(read.node, [], new Set())
  }

  private symbolAt(node: ts.Node): ts.Symbol | undefined {
    const symbol = this.checker.getSymbolAtLocation(node)
    return symbol && symbol.flags & ts.SymbolFlags.Alias ? this.checker.getAliasedSymbol(symbol) : symbol
  }

  private identifiersIn(file: ts.SourceFile): ts.Identifier[] {
    let found = this.identifiers.get(file)
    if (!found) {
      const list: ts.Identifier[] = []
      const walk = (node: ts.Node) => {
        if (ts.isIdentifier(node)) list.push(node)
        ts.forEachChild(node, walk)
      }
      walk(file)
      found = list
      this.identifiers.set(file, found)
    }
    return found
  }

  /** Identifiers that refer to a declared name, other than declarations, imports and exports */
  private uses(name: ts.Identifier): ts.Identifier[] {
    const symbol = this.symbolAt(name)
    if (!symbol) return []
    const home = name.getSourceFile()
    // A name used outside its file is searched for in every file the check covers
    const exported = this.checker.getExportsOfModule(this.checker.getSymbolAtLocation(home) ?? symbol).some(
      (each) => each === symbol || (each.flags & ts.SymbolFlags.Alias && this.checker.getAliasedSymbol(each) === symbol)
    )
    const files = exported ? this.program.getSourceFiles().filter((file) => !file.isDeclarationFile && this.files(file)) : [home]
    const declarations = new Set(symbol.declarations?.map((d) => (d as ts.NamedDeclaration).name))
    const skip = (id: ts.Identifier) => {
      const parent = id.parent
      return (
        declarations.has(id) ||
        ts.isImportSpecifier(parent) ||
        ts.isImportClause(parent) ||
        ts.isExportSpecifier(parent) ||
        // An assignment's target is where a value goes in, not a use of it
        (ts.isBinaryExpression(parent) && parent.operatorToken.kind === ts.SyntaxKind.EqualsToken && parent.left === id)
      )
    }
    // A shorthand property (`{ text }`) names the property's symbol; its value is the variable's
    const refersTo = (id: ts.Identifier) =>
      ts.isShorthandPropertyAssignment(id.parent)
        ? this.checker.getShorthandAssignmentValueSymbol(id.parent) === symbol
        : this.symbolAt(id) === symbol
    return files.flatMap((file) => this.identifiersIn(file).filter((id) => !skip(id) && refersTo(id)))
  }

  /** Follows every use of a name; fails if there are none, or if any one can't be followed */
  private through(name: ts.Node, keys: string[], seen: Set<string>, call = false): string[] | undefined {
    if (!ts.isIdentifier(name)) return undefined
    const uses = this.uses(name)
    if (!uses.length) return undefined
    const found: string[] = []
    for (const use of uses) {
      // A function is followed to where its calls' results go
      const next = call ? (ts.isCallExpression(use.parent) && use.parent.expression === use ? use.parent : undefined) : use
      const properties = next && this.from(next, keys, seen)
      if (!properties) return undefined
      found.push(...properties)
    }
    return [...new Set(found)]
  }

  /** Follows a value bound to a parameter or destructured name */
  private binding(name: ts.BindingName, keys: string[], seen: Set<string>): string[] | undefined {
    if (ts.isIdentifier(name)) return this.through(name, keys, seen)
    if (!ts.isObjectBindingPattern(name) || !keys.length) return undefined
    // `({ background, text }) =>`: the element that takes the next key
    const element = name.elements.find((each) => {
      const key = each.propertyName ?? each.name
      return !each.dotDotDotToken && (ts.isIdentifier(key) || ts.isStringLiteral(key)) && key.text === keys[0]
    })
    if (element) return this.binding(element.name, keys.slice(1), seen)
    // A rest element (`...others`) takes every key that isn't named
    return name.elements.some((each) => each.dotDotDotToken) ? undefined : []
  }

  /**
   * Where the value of `node` goes. `keys` are lookup-table keys still to be read from it: the
   * value is a table holding the token at that key path, not yet the token itself.
   */
  private from(node: ts.Node, keys: string[], seen: Set<string>): string[] | undefined {
    const visit = `${node.getSourceFile().fileName}:${node.pos}:${node.end}:${keys.join('.')}`
    if (seen.has(visit)) return []
    seen.add(visit)
    const parent = node.parent
    if (!parent) return undefined

    // Reading a key from a table holding the token
    if (keys.length && (ts.isPropertyAccessExpression(parent) || ts.isElementAccessExpression(parent)) && parent.expression === node) {
      const key = ts.isPropertyAccessExpression(parent)
        ? parent.name.text
        : ts.isStringLiteralLike(parent.argumentExpression)
          ? parent.argumentExpression.text
          : undefined
      // A key that names another entry doesn't reach the token; one that isn't known might
      if (key !== undefined && key !== keys[0]) return []
      return this.from(parent, keys.slice(1), seen)
    }

    // Tested, not written anywhere: `if (!text)`, `a ? … : …`, `a === b`, `a && …`
    if (
      (ts.isPrefixUnaryExpression(parent) && parent.operator === ts.SyntaxKind.ExclamationToken) ||
      (ts.isIfStatement(parent) && parent.expression === node) ||
      (ts.isConditionalExpression(parent) && parent.condition === node) ||
      (ts.isBinaryExpression(parent) &&
        ((parent.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken && parent.left === node) ||
          [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken].includes(parent.operatorToken.kind)))
    )
      return []

    if (
      ts.isParenthesizedExpression(parent) ||
      ts.isNonNullExpression(parent) ||
      ts.isAsExpression(parent) ||
      ts.isSatisfiesExpression(parent) ||
      ts.isConditionalExpression(parent) ||
      (ts.isBinaryExpression(parent) && LOGICAL.includes(parent.operatorToken.kind))
    )
      return this.from(parent, keys, seen)

    // A function's result: where the function is interpolated, or where its calls go
    if (ts.isReturnStatement(parent) || (ts.isArrowFunction(parent) && parent.body === node)) {
      let fn: ts.Node = parent
      while (fn && !ts.isFunctionLike(fn)) fn = fn.parent
      return fn ? this.result(fn as ts.SignatureDeclaration, keys, seen) : undefined
    }

    if (ts.isTemplateSpan(parent)) {
      if (keys.length) return undefined
      const template = parent.parent
      const property = propertyInTemplate(parent)
      if (property) return [property]
      // A styled-components template with no property around the value: a mixin or a selector
      if (ts.isTaggedTemplateExpression(template.parent)) return undefined
      // A plain string: a CSS block (its declaration names the property) or a piece of a value
      // (`1px solid ${colour}`) whose own position decides
      return this.from(template, keys, seen)
    }

    if ((ts.isPropertyAssignment(parent) && parent.initializer === node) || ts.isShorthandPropertyAssignment(parent)) {
      const key = parent.name
      const name = ts.isIdentifier(key) || ts.isStringLiteral(key) ? key.text : undefined
      if (name === undefined) return undefined
      // A style object's property, or an entry in a lookup table
      if (!keys.length && COLOUR_PROPERTY.test(kebab(name))) return [kebab(name)]
      return this.from(parent.parent, [name, ...keys], seen)
    }

    // A variable, or an assignment to one
    if (ts.isVariableDeclaration(parent) && parent.initializer === node) return this.binding(parent.name, keys, seen)
    if (ts.isBinaryExpression(parent) && parent.operatorToken.kind === ts.SyntaxKind.EqualsToken && parent.right === node)
      return this.through(parent.left, keys, seen)

    // An argument to a function declared in the project: follow its parameter
    if (ts.isCallExpression(parent) && parent.expression !== node) {
      const index = parent.arguments.indexOf(node as ts.Expression)
      const declaration = this.symbolAt(parent.expression)?.valueDeclaration
      const fn =
        declaration && ts.isVariableDeclaration(declaration) && declaration.initializer && ts.isFunctionLike(declaration.initializer)
          ? declaration.initializer
          : declaration
      if (index < 0 || !fn || !ts.isFunctionLike(fn) || fn.getSourceFile().isDeclarationFile) return undefined
      const parameter = fn.parameters[index]
      return parameter && !parameter.dotDotDotToken ? this.binding(parameter.name, keys, seen) : undefined
    }

    // A prop of a styled component: where its template reads that prop
    if (ts.isJsxExpression(parent) && ts.isJsxAttribute(parent.parent)) return this.prop(parent.parent, keys, seen)

    return undefined
  }

  /** Where a function's result goes: interpolated (styled-components calls it) or called by name */
  private result(fn: ts.SignatureDeclaration, keys: string[], seen: Set<string>): string[] | undefined {
    const parent = fn.parent
    if (ts.isTemplateSpan(parent)) return this.from(fn, keys, seen)
    if (ts.isFunctionDeclaration(fn) && fn.name) return this.through(fn.name, keys, seen, true)
    if (ts.isVariableDeclaration(parent) && parent.initializer === fn) return this.through(parent.name, keys, seen, true)
    return undefined
  }

  /** A JSX attribute on a styled component, followed to the template's reads of that prop */
  private prop(attribute: ts.JsxAttribute, keys: string[], seen: Set<string>): string[] | undefined {
    const name = attribute.name.getText()
    const element = attribute.parent.parent as ts.JsxOpeningLikeElement
    const declaration = this.symbolAt(element.tagName)?.valueDeclaration
    const template = declaration && ts.isVariableDeclaration(declaration) ? declaration.initializer : undefined
    if (!template || !ts.isTaggedTemplateExpression(template) || !ts.isTemplateExpression(template.template)) return undefined
    const found: string[] = []
    const reads: ts.Node[] = []
    const walk = (node: ts.Node) => {
      // `props.$color`, or `({ $color }) =>`
      if (ts.isPropertyAccessExpression(node) && node.name.text === name) reads.push(node)
      if (ts.isBindingElement(node) && ((node.propertyName ?? node.name) as ts.Identifier).text === name) reads.push(node.name)
      ts.forEachChild(node, walk)
    }
    walk(template.template)
    if (!reads.length) return undefined
    for (const read of reads) {
      const properties = ts.isIdentifier(read) && ts.isBindingElement(read.parent) ? this.through(read, keys, seen) : this.from(read, keys, seen)
      if (!properties) return undefined
      found.push(...properties)
    }
    return [...new Set(found)]
  }
}

export type RoleProblem = {
  file: string
  line: number
  /** The token read: semantic, or a component token */
  token: string
  /** The semantic colour token whose role is checked (the token itself, or what it references) */
  semantic: string
  /** The property it's written to; '?' when that can't be told */
  property: string
  how: TokenRead['how']
}

/** Every colour read whose value is written to a property its role doesn't allow, or to one that can't be told */
export function roleProblems(program: ts.Program, include: (file: ts.SourceFile) => boolean): RoleProblem[] {
  const references = colourReferences()
  const finder = new PropertyFinder(program, include)
  return findTokenReads(program, include).flatMap((read) => {
    const checked = read.paths.flatMap((token) =>
      (references.get(token) ?? (roleOf(token) ? [token] : [])).map((semantic) => ({ token, semantic }))
    )
    if (!checked.length) return []
    const properties = finder.of(read) ?? ['?']
    return checked.flatMap(({ token, semantic }) =>
      properties
        .filter((property) => !roleOf(semantic)!.properties.test(property))
        .map((property) => ({ file: read.file, line: read.line, token, semantic, property, how: read.how }))
    )
  })
}
