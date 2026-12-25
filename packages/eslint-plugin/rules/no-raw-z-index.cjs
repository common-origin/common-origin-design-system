'use strict'
const { keyName, isCssTemplate, declarationsIn } = require('../lib/css.cjs')
const { display, cssVar } = require('../lib/tokenPaths.cjs')

module.exports = (data) => ({
  meta: {
    type: 'problem',
    docs: {
      description: 'Layers come from the layer tokens (decision 0013); only -1, 0 and 1 may be literals, for stacking inside one component.',
    },
    schema: [],
    messages: { raw: 'Hard-coded z-index {{value}}. {{fix}} Only -1, 0 and 1 may be literals, for stacking inside one component.' },
  },
  create(context) {
    const layers = Object.entries(data.layer).sort((a, b) => a[1] - b[1])

    function fix(n, css) {
      const show = css ? cssVar : display
      const exact = layers.find(([, value]) => value === n)
      if (exact) return `Use ${show(exact[0])}.`
      return `Use the layer it belongs to: ${layers.map(([token, value]) => `${show(token)} (${value})`).join(', ')}.`
    }

    function check(node, text, css = false) {
      const n = Number(String(text).trim())
      if (String(text).trim() !== '' && Number.isInteger(n) && Math.abs(n) > 1) {
        context.report({ node, messageId: 'raw', data: { value: String(n), fix: fix(n, css) } })
      }
    }

    return {
      Property(node) {
        const property = keyName(node)
        if (property !== 'z-index') return
        const value = node.value
        if (value.type === 'Literal') check(value, value.value)
        if (value.type === 'UnaryExpression' && value.argument.type === 'Literal') check(value, `${value.operator}${value.argument.value}`)
      },
      TemplateLiteral(node) {
        if (!isCssTemplate(node)) return
        for (const { quasi, property, value } of declarationsIn(node)) {
          if (property === 'z-index') check(quasi, value)
        }
      },
      // A declaration in a CSS file, with @eslint/css
      Declaration(node) {
        if (node.property.toLowerCase() === 'z-index') check(node, context.sourceCode.getText(node.value), true)
      },
    }
  },
})
