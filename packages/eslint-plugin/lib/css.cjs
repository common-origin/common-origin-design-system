'use strict'
/**
 * Reading CSS out of JavaScript: colour values, lengths, and the property a value is written to,
 * whether in a styled-components template (`padding: 8px;`) or a style object (`{ padding: 8 }`).
 */

const COLOUR = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:rgb|hsl)a?\([^)]*\)/gi

/** The colours written in a string, each as written */
function coloursIn(text) {
  return text.match(COLOUR) || []
}

/** A colour in one spelling, so equal colours compare equal: #fff and #FFFFFF, rgba( 0,0,0,.5 ) */
function normaliseColour(colour) {
  let value = colour.trim().toLowerCase()
  if (value.startsWith('#')) {
    if (value.length === 4 || value.length === 5) value = '#' + [...value.slice(1)].map((c) => c + c).join('')
    if (value.length === 9 && value.endsWith('ff')) value = value.slice(0, 7)
    return value
  }
  return value
    .replace(/\s+/g, '')
    .replace(/(^|[(,])0+\./g, '$1.')
    .replace(/(\.\d*?)0+([,)])/g, '$1$2')
    .replace(/\.([,)])/g, '$1')
}

/** A length in px, from `24px`, `1.5rem`, or a bare number (React reads a number as px); null otherwise */
function toPx(value) {
  if (typeof value === 'number') return value
  const match = /^(-?\d*\.?\d+)(px|rem)?$/.exec(String(value).trim())
  if (!match) return null
  const n = Number(match[1])
  if (match[2] === 'rem') return n * 16
  return match[2] === 'px' ? n : null
}

const kebab = (key) => key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)

/** The CSS property name an object key writes to, or null for a key that isn't a name */
function keyName(property) {
  if (!property || property.type !== 'Property' || property.computed) return null
  if (property.key.type === 'Identifier') return kebab(property.key.name)
  if (property.key.type === 'Literal' && typeof property.key.value === 'string') return kebab(property.key.value)
  return null
}

// Stands in for an interpolation when reading a template's text: no brace or semicolon, so it
// doesn't end the declaration it sits in (`border: ${width} solid ${colour}`)
const PLACEHOLDER = '\u0000'

/** The property a template position writes to, from the template text before it */
function propertyBefore(text) {
  const declaration = text.split(/[;{}]/).pop()
  const match = /([a-z-]+)\s*:[^:]*$/i.exec(declaration)
  return match ? match[1].toLowerCase() : null
}

// Nodes a value passes through unchanged on its way to a property
const PASS_THROUGH = new Set([
  'ConditionalExpression',
  'LogicalExpression',
  'ArrowFunctionExpression',
  'TSAsExpression',
  'TSNonNullExpression',
  'ChainExpression',
])

/**
 * The CSS property a value lands on: the key of the style object property it's the value of, or
 * the declaration before the template position it's interpolated at. Null when that can't be told
 * from the code around it.
 */
function propertyOf(node) {
  let child = node
  let parent = node.parent
  while (parent && PASS_THROUGH.has(parent.type)) {
    if (parent.type === 'ConditionalExpression' && parent.test === child) return null
    if (parent.type === 'ArrowFunctionExpression' && parent.body !== child) return null
    child = parent
    parent = parent.parent
  }
  if (!parent) return null
  if (parent.type === 'Property' && parent.value === child) return keyName(parent)
  if (parent.type === 'TemplateLiteral') {
    const index = parent.expressions.indexOf(child)
    if (index < 0) return null
    return propertyBefore(parent.quasis.slice(0, index + 1).map((quasi) => quasi.value.raw).join(PLACEHOLDER))
  }
  return null
}

/** Whether a template literal is CSS: a styled-components tag (`styled.div`, `css`, `keyframes`, `createGlobalStyle`) */
function isCssTemplate(node) {
  if (!node.parent || node.parent.type !== 'TaggedTemplateExpression' || node.parent.quasi !== node) return false
  let tag = node.parent.tag
  while (tag.type === 'CallExpression') tag = tag.callee
  while (tag.type === 'MemberExpression') tag = tag.object
  return tag.type === 'Identifier' && /^(styled|css|keyframes|createGlobalStyle)$/.test(tag.name)
}

/**
 * The declarations written in a CSS template: each property, its value text, and where the value
 * starts in the template's raw text. Values with an interpolation are cut at it.
 */
function declarationsIn(templateLiteral) {
  const found = []
  templateLiteral.quasis.forEach((quasi) => {
    const raw = quasi.value.raw
    const pattern = /(^|[;{}\s])([a-z-]+)\s*:\s*([^;{}]*)/gi
    let match
    while ((match = pattern.exec(raw))) {
      found.push({ quasi, property: match[2].toLowerCase(), value: match[3] })
    }
  })
  return found
}

module.exports = {
  coloursIn,
  normaliseColour,
  toPx,
  kebab,
  keyName,
  propertyOf,
  propertyBefore,
  isCssTemplate,
  declarationsIn,
  PLACEHOLDER,
}
