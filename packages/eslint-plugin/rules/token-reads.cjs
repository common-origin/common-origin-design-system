'use strict'
/**
 * The three rules about which token a product reads: never a base token, never a deprecated one,
 * and a colour token only on the property it's for.
 */
const { tokenPaths, display, merge } = require('../lib/tokenPaths.cjs')
const { propertyOf } = require('../lib/css.cjs')
const { roleOf, CHECKED_PROPERTY, familiesFor } = require('../lib/roles.cjs')

/** A rule that calls `check(context, node, path, shown)` for each whole token read in the file */
function onTokenReads(check) {
  return (context) => {
    const paths = tokenPaths()
    return merge(paths.listeners, {
      MemberExpression(node) {
        if (!paths.isOutermost(node)) return
        const path = paths.pathOf(node)
        if (path) return check(context, node, path, display(path))
        // A computed key (`color.border[tone]`): judge the part before it
        for (let inner = node.object; inner.type === 'MemberExpression'; inner = inner.object) {
          const prefix = paths.pathOf(inner)
          if (prefix) return check(context, node, prefix, `${display(prefix)}[…]`)
        }
      },
    })
  }
}

const noBaseTokens = (data) => ({
  meta: {
    type: 'problem',
    docs: { description: 'Products use semantic tokens; base tokens only build semantic ones (P3, decision 0014).' },
    schema: [],
    messages: { base: '{{token}} is a base token, which only builds semantic tokens (P3). {{fix}}' },
  },
  create: onTokenReads((context, node, path, shown) => {
    if (path !== 'base' && !path.startsWith('base.')) return
    const same = data.baseEquivalents[path]
    const fix = same
      ? `Use the semantic token built on it: ${same.slice(0, 3).map(display).join(' or ')}.`
      : 'Use the semantic token for the job (TOKENS.md lists them by role).'
    context.report({ node, messageId: 'base', data: { token: shown, fix } })
  }),
})

const noDeprecatedTokens = (data) => ({
  meta: {
    type: 'problem',
    docs: { description: 'Deprecated tokens are removed at the next major version (decision 0033).' },
    schema: [],
    messages: { deprecated: '{{token}} is deprecated: {{reason}}{{fix}}' },
  },
  create: onTokenReads((context, node, path, shown) => {
    const entry = data.deprecated[path]
    if (!entry) return
    const fix = entry.replacedBy ? ` Use ${display(entry.replacedBy)}.` : ''
    context.report({ node, messageId: 'deprecated', data: { token: shown, reason: entry.reason, fix } })
  }),
})

const tokenRole = () => ({
  meta: {
    type: 'problem',
    docs: { description: 'A colour token is used only on the CSS property its name gives it (decision 0031).' },
    schema: [],
    messages: { role: '{{token}} is {{kind}}, not for {{property}} (decision 0031). {{fix}}' },
  },
  create: onTokenReads((context, node, path, shown) => {
    const role = roleOf(`${path}.`)
    if (!role) return
    const property = propertyOf(node)
    if (!property || !CHECKED_PROPERTY.test(property) || role.properties.test(property)) return
    const families = familiesFor(property)
    let fix = families ? `Use ${families}.` : 'Use a token for that role.'
    // A border colour on a background is usually a line drawn as a box
    if (role.name === 'color.border' && /^background/.test(property)) fix = 'For a line, use the Divider component or a border. ' + fix
    context.report({ node, messageId: 'role', data: { token: shown, kind: role.kind, property, fix } })
  }),
})

module.exports = { noBaseTokens, noDeprecatedTokens, tokenRole }
