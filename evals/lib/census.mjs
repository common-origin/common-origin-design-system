/**
 * Counts what a run's code is built from: design-system components against hand-built elements.
 * It reads JSX with the TypeScript compiler, so it doesn't run the code.
 */
import { readFileSync } from 'node:fs'
import ts from 'typescript'

const PACKAGE = '@common-origin/design-system'

/** @param {string[]} files absolute paths of the .ts/.tsx files the run added or changed */
export function census(files) {
  const totals = { system: 0, intrinsic: 0, styled: 0, inlineStyle: 0, className: 0, systemNames: {} }
  for (const file of files) {
    const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
    const fromSystem = new Set()
    const styledNames = new Set()
    for (const statement of source.statements) {
      if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue
      const from = statement.moduleSpecifier.text
      const clause = statement.importClause
      if (!clause) continue
      if (from === PACKAGE) {
        const bindings = clause.namedBindings
        if (bindings && ts.isNamedImports(bindings)) for (const el of bindings.elements) fromSystem.add(el.name.text)
        if (bindings && ts.isNamespaceImport(bindings)) fromSystem.add(`${bindings.name.text}.*`)
      }
      if (from === 'styled-components') {
        if (clause.name) styledNames.add(clause.name.text)
        const bindings = clause.namedBindings
        if (bindings && ts.isNamedImports(bindings))
          for (const el of bindings.elements) if (['styled', 'css', 'createGlobalStyle'].includes((el.propertyName ?? el.name).text)) styledNames.add(el.name.text)
      }
    }

    const visit = node => {
      if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
        const tag = node.tagName.getText(source)
        const namespace = tag.includes('.') ? `${tag.split('.')[0]}.*` : null
        if (fromSystem.has(tag) || (namespace && fromSystem.has(namespace))) {
          totals.system++
          totals.systemNames[tag] = (totals.systemNames[tag] ?? 0) + 1
        } else if (/^[a-z]/.test(tag)) {
          totals.intrinsic++
        }
        for (const attr of node.attributes.properties) {
          if (!ts.isJsxAttribute(attr)) continue
          const name = attr.name.getText(source)
          if (name === 'style') totals.inlineStyle++
          if (name === 'className') totals.className++
        }
      }
      // styled.div`…`, styled(X)`…`, styled.div.attrs(…)`…`, css`…`, createGlobalStyle`…`
      if (ts.isTaggedTemplateExpression(node)) {
        const root = rootIdentifier(node.tag)
        if (root && styledNames.has(root)) totals.styled++
      }
      ts.forEachChild(node, visit)
    }
    visit(source)
  }
  const built = totals.system + totals.intrinsic
  return { ...totals, systemShare: built ? Math.round((totals.system / built) * 100) : null }
}

function rootIdentifier(expr) {
  while (expr) {
    if (ts.isIdentifier(expr)) return expr.text
    if (ts.isPropertyAccessExpression(expr)) expr = expr.expression
    else if (ts.isCallExpression(expr)) expr = expr.expression
    else return null
  }
  return null
}
