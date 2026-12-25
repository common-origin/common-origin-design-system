'use strict'
const { coloursIn, normaliseColour, keyName, propertyOf, propertyBefore, isCssTemplate, PLACEHOLDER } = require('../lib/css.cjs')
const { roleOf, familiesFor } = require('../lib/roles.cjs')
const { display, cssVar, family } = require('../lib/tokenPaths.cjs')

const anyFamily = (css) =>
  `${family('semantic.color.text', css)} for text, ${family('semantic.color.fill', css)} or ${family('semantic.surface', css)} for backgrounds, ${family('semantic.color.border', css)} for borders, ${family('semantic.color.icon', css)} for icons`

// Properties a colour can be written to
const COLOUR_PROPERTY =
  /^(color|background(-color|-image)?|(border|outline)(-[a-z-]+)?|fill|stroke|box-shadow|text-shadow|text-decoration(-color)?|caret-color|accent-color|column-rule(-color)?|scrollbar-color)$/

// JSX attributes whose value is never a colour, though it can look like one (`href="#top"`)
const NOT_STYLE_ATTRIBUTE = /^(href|id|key|aria-|data-|for|name|htmlFor)/

module.exports = (data) => ({
  meta: {
    type: 'problem',
    docs: { description: 'Colours come from design tokens (P3), never hard-coded hex, rgb() or hsl() values.' },
    schema: [],
    messages: { raw: 'Hard-coded colour {{colour}}. {{fix}}' },
  },
  create(context) {
    // Each colour value → the tokens that hold it
    const byColour = new Map()
    for (const [token, value] of Object.entries(data.colours)) {
      byColour.set(value, [...(byColour.get(value) || []), token])
    }

    // In a CSS file, tokens are named by their CSS variables
    function fix(colour, property, css) {
      const same = byColour.get(normaliseColour(colour)) || []
      const fitting = property ? same.filter((token) => roleOf(token) && roleOf(token).properties.test(property)) : same
      if (fitting.length) return `Use ${fitting.slice(0, 2).map(css ? cssVar : display).join(' or ')}, which is the same colour.`
      const families = familiesFor(property, css)
      return families ? `Use a ${property} token: ${families} (TOKENS.md lists them).` : `Use a semantic colour token: ${anyFamily(css)}.`
    }

    function report(node, colour, property, css = false) {
      context.report({ node, messageId: 'raw', data: { colour, fix: fix(colour, property, css) } })
    }

    return {
      Literal(node) {
        if (typeof node.value !== 'string') return
        const parent = node.parent
        if (parent.type === 'ImportDeclaration' || parent.type === 'ExportNamedDeclaration') return
        if (parent.type === 'JSXAttribute' && NOT_STYLE_ATTRIBUTE.test(parent.name.name)) return
        if (parent.type === 'Property' && parent.key === node) return
        const colours = coloursIn(node.value)
        if (!colours.length) return
        // A style value (`border: '1px solid #ddd'`), or a string that is just a colour
        const written = parent.type === 'Property' && parent.value === node ? keyName(parent) : propertyOf(node)
        const property = written && COLOUR_PROPERTY.test(written) ? written : null
        if (property || (colours.length === 1 && colours[0] === node.value.trim())) {
          for (const colour of colours) report(node, colour, property)
        }
      },
      // A declaration in a CSS file, with @eslint/css: every colour in it, as in a styled template
      Declaration(node) {
        const written = node.property.toLowerCase()
        const property = COLOUR_PROPERTY.test(written) ? written : null
        for (const colour of coloursIn(context.sourceCode.getText(node.value))) report(node, colour, property, true)
      },
      TemplateElement(node) {
        const raw = node.value.raw
        const css = isCssTemplate(node.parent)
        for (const match of raw.matchAll(/#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:rgb|hsl)a?\([^)]*\)/gi)) {
          const index = node.parent.quasis.indexOf(node)
          const before = node.parent.quasis
            .slice(0, index)
            .map((quasi) => quasi.value.raw)
            .concat(raw.slice(0, match.index))
            .join(PLACEHOLDER)
          const written = propertyBefore(before)
          const property = written && COLOUR_PROPERTY.test(written) ? written : null
          if (css || property) report(node, match[0], property)
        }
      },
    }
  },
})
