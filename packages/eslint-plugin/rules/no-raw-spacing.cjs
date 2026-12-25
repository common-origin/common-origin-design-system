'use strict'
const { toPx, keyName, isCssTemplate, declarationsIn } = require('../lib/css.cjs')
const { display, cssVar } = require('../lib/tokenPaths.cjs')

const SPACING = /^((padding|margin)(-(top|right|bottom|left|inline|block)(-(start|end))?)?|gap|row-gap|column-gap)$/

module.exports = (data) => ({
  meta: {
    type: 'suggestion',
    docs: { description: 'Padding, margin and gap come from the space tokens (P3), so density modes reach them.' },
    schema: [],
    messages: { raw: 'Hard-coded spacing {{value}} on {{property}}. {{fix}}' },
  },
  create(context) {
    // The space scale (space.100 to space.2400), and padding inside a component (space.inset.*)
    const scale = Object.entries(data.space)
      .filter(([token]) => !token.includes('.inset.'))
      .sort((a, b) => a[1] - b[1])
    const inset = Object.entries(data.space).filter(([token]) => token.includes('.inset.'))
    function fix(px, property, css) {
      const named = ([token, value]) => `${(css ? cssVar : display)(token)} (${value}px)`
      const size = Math.abs(px)
      const negate = px < 0 ? ` Negate it with calc(-1 * ${css ? 'var(…)' : 'token'}).` : ''
      const exact = [
        ...(property.startsWith('padding') ? inset.filter(([, value]) => value === size) : []),
        ...scale.filter(([, value]) => value === size),
      ]
      if (exact.length) return `Use ${exact.slice(0, 2).map(named).join(' or ')}.${negate}`
      const below = scale.filter(([, value]) => value < size).pop()
      const above = scale.find(([, value]) => value > size)
      const nearest = [below, above].filter(Boolean).map(named).join(' or ')
      return `It's off the 4px grid: use the nearest token, ${nearest}.${negate}`
    }

    function check(node, property, text, css = false) {
      for (const part of String(text).trim().split(/\s+/)) {
        const px = toPx(part)
        if (px) context.report({ node, messageId: 'raw', data: { value: part, property, fix: fix(px, property, css) } })
      }
    }

    return {
      Property(node) {
        const property = keyName(node)
        if (!property || !SPACING.test(property)) return
        let value = node.value
        let sign = 1
        if (value.type === 'UnaryExpression' && value.operator === '-' && value.argument.type === 'Literal') {
          sign = -1
          value = value.argument
        }
        if (value.type !== 'Literal') return
        if (typeof value.value === 'number') {
          if (value.value !== 0) context.report({ node: node.value, messageId: 'raw', data: { value: String(sign * value.value), property, fix: fix(sign * value.value, property) } })
        } else if (typeof value.value === 'string') {
          check(node.value, property, value.value)
        }
      },
      TemplateLiteral(node) {
        if (!isCssTemplate(node)) return
        for (const { quasi, property, value } of declarationsIn(node)) {
          if (SPACING.test(property)) check(quasi, property, value)
        }
      },
      // A declaration in a CSS file, with @eslint/css
      Declaration(node) {
        const property = node.property.toLowerCase()
        if (SPACING.test(property)) check(node, property, context.sourceCode.getText(node.value), true)
      },
    }
  },
})
