'use strict'
/**
 * Which CSS property each colour token is for (decision 0031): the design system's own role map
 * (src/tokens/tokenRoles.ts, #236), which a test keeps this copy equal to.
 */

const ROLES = [
  { name: 'color.text', tokens: /^semantic\.color\.text\./, properties: /^color$/, kind: 'a text colour' },
  { name: 'color.icon', tokens: /^semantic\.color\.icon\./, properties: /^(color|fill|stroke)$/, kind: 'an icon colour' },
  { name: 'color.border', tokens: /^semantic\.color\.border\./, properties: /^(border|outline)(-[a-z-]+)?$/, kind: 'a border colour' },
  { name: 'color.fill', tokens: /^semantic\.color\.fill\./, properties: /^background(-color)?$/, kind: 'a fill (background) colour' },
  { name: 'surface', tokens: /^semantic\.surface\./, properties: /^background(-color)?$/, kind: 'a surface (background) colour' },
  { name: 'color.category', tokens: /^semantic\.color\.category\./, properties: /^(color|background(-color)?|fill|stroke)$/, kind: 'a category colour' },
]

const roleOf = (token) => ROLES.find((role) => role.tokens.test(token))

/** The properties the role check judges: those some role is for */
const CHECKED_PROPERTY = /^(color|background(-color)?|(border|outline)(-[a-z-]+)?|fill|stroke)$/

/** The token families a property takes, for a message: `color.fill.* or surface.*` */
function familiesFor(property, css = false) {
  if (!property) return null
  const names = ROLES.filter((role) => role.properties.test(property) && role.name !== 'color.category').map((role) =>
    css ? `var(--co-semantic-${role.name.split('.').join('-')}-*)` : `tokens.semantic.${role.name}.*`
  )
  return names.length ? names.join(' or ') : null
}

module.exports = { ROLES, roleOf, CHECKED_PROPERTY, familiesFor }
