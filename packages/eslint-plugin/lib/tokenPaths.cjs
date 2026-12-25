'use strict'
/**
 * Which token a member expression reads. It follows `tokens` imported from the package, and
 * variables taken from it:
 *
 *   import { tokens } from '@common-origin/design-system'
 *   const { color } = tokens.semantic
 *   color.text.default            // → semantic.color.text.default
 */

const PACKAGE = /^@common-origin\/design-system(\/tokens)?$/

/** Track token roots in a file. Returns the listeners to merge into a rule, and `pathOf(node)`. */
function tokenPaths() {
  // Local name → the token path it holds ('' for `tokens` itself)
  const roots = new Map()

  function segments(node) {
    const parts = []
    let current = node
    while (current.type === 'MemberExpression') {
      if (current.computed) {
        if (current.property.type !== 'Literal') return null
        parts.unshift(String(current.property.value))
      } else {
        parts.unshift(current.property.name)
      }
      current = current.object
    }
    if (current.type !== 'Identifier' || !roots.has(current.name)) return null
    const root = roots.get(current.name)
    return root ? [...root.split('.'), ...parts] : parts
  }

  /** The token path a node reads, or null if it isn't a token read */
  function pathOf(node) {
    if (node.type === 'Identifier') return roots.has(node.name) ? roots.get(node.name) : null
    if (node.type !== 'MemberExpression') return null
    const parts = segments(node)
    return parts && parts.length ? parts.join('.') : null
  }

  const listeners = {
    ImportDeclaration(node) {
      if (!PACKAGE.test(node.source.value)) return
      for (const specifier of node.specifiers) {
        const named = specifier.type === 'ImportSpecifier' && (specifier.imported.name || specifier.imported.value) === 'tokens'
        const fromTokens = specifier.type === 'ImportDefaultSpecifier' && node.source.value.endsWith('/tokens')
        if (named || fromTokens) roots.set(specifier.local.name, '')
      }
    },
    VariableDeclarator(node) {
      if (!node.init) return
      const path = pathOf(node.init)
      if (path === null) return
      if (node.id.type === 'Identifier') roots.set(node.id.name, path)
      if (node.id.type === 'ObjectPattern') {
        for (const property of node.id.properties) {
          if (property.type !== 'Property' || property.computed) continue
          const key = property.key.type === 'Identifier' ? property.key.name : String(property.key.value)
          const value = property.value.type === 'AssignmentPattern' ? property.value.left : property.value
          if (value.type === 'Identifier') roots.set(value.name, path ? `${path}.${key}` : key)
        }
      }
    },
  }

  /** Whether a member expression is the whole read, not the start of a longer one */
  function isOutermost(node) {
    return !(node.parent && node.parent.type === 'MemberExpression' && node.parent.object === node)
  }

  return { listeners, pathOf, isOutermost }
}

/** How a token path is written in code: tokens.semantic.space.inset['2xl'] */
function display(path) {
  return (
    'tokens' +
    path
      .split('.')
      .map((part) => (/^[A-Za-z_$][\w$]*$/.test(part) ? `.${part}` : `['${part}']`))
      .join('')
  )
}

/** How a token path is written in CSS: var(--co-semantic-space-inset-2xl) */
function cssVar(path) {
  return `var(--co-${path.split('.').join('-')})`
}

/** How a family of tokens is written: tokens.semantic.color.fill.* in code, var(--co-semantic-color-fill-*) in CSS */
function family(path, css) {
  return css ? `var(--co-${path.split('.').join('-')}-*)` : `tokens.${path}.*`
}

/** Merge listeners from several sources into one object, calling each in turn */
function merge(...sets) {
  const merged = {}
  for (const set of sets) {
    for (const [selector, listener] of Object.entries(set)) {
      const previous = merged[selector]
      merged[selector] = previous
        ? (node) => {
            previous(node)
            listener(node)
          }
        : listener
    }
  }
  return merged
}

module.exports = { tokenPaths, display, cssVar, family, merge }
