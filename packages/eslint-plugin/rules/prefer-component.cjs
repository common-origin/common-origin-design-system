'use strict'
/**
 * Native elements, and styled-components built on them, where the design system has a component
 * (decision 0066, #442): skill rule 3, "never rebuild a component that exists". The map comes from
 * the component manifest (lib/components.json), so a message only names components that exist.
 */

/** The value of a JSX attribute when it's written as a string, `undefined` when it's missing, null when it's an expression */
function attribute(opening, name) {
  const found = opening.attributes.find((a) => a.type === 'JSXAttribute' && a.name && a.name.name === name)
  if (!found) return undefined
  if (!found.value) return ''
  if (found.value.type === 'Literal') return String(found.value.value)
  if (found.value.type === 'JSXExpressionContainer' && found.value.expression.type === 'Literal') return String(found.value.expression.value)
  return null
}

/**
 * The `type` and `role` a styled input sets with `.attrs({ type: 'checkbox' })`. A type that isn't
 * set there, or isn't a string, is null: it's set where the input is used.
 */
function attrsOf(member) {
  const attrs = member.parent
  const call = attrs && attrs.type === 'MemberExpression' && attrs.object === member && attrs.property.name === 'attrs' ? attrs.parent : null
  const object = call && call.type === 'CallExpression' && call.callee === attrs && call.arguments[0] && call.arguments[0].type === 'ObjectExpression' ? call.arguments[0] : null
  const read = (key) => {
    const property = object && object.properties.find((p) => p.type === 'Property' && !p.computed && (p.key.name || p.key.value) === key)
    return property && property.value.type === 'Literal' ? String(property.value.value) : null
  }
  return { type: read('type'), role: read('role') || undefined }
}

const list = (names) => (names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} or ${names[names.length - 1]}`)

module.exports = (map) => ({
  meta: {
    type: 'suggestion',
    docs: {
      description:
        "Use the design system's component instead of a native element, or a styled one, that it already provides (skill rule 3, decision 0066).",
    },
    schema: [],
    messages: {
      native: '{{element}} is built by hand: use {{components}} from @common-origin/design-system. {{read}}',
    },
  },
  create(context) {
    const elements = new Set(map.map((entry) => entry.element))

    /**
     * The components for an element. For an input, its type (and role) pick them; a type that's
     * missing is text, and one that can't be read names every input component.
     */
    function componentsFor(element, type, role) {
      const entries = map.filter((entry) => entry.element === element)
      if (element !== 'input') return entries.flatMap((entry) => entry.components)
      if (type === null) return [...new Set(entries.flatMap((entry) => entry.components))]
      const written = (type === undefined ? 'text' : type).toLowerCase()
      const matching = entries.filter((entry) => entry.types.includes(written))
      const withRole = matching.filter((entry) => entry.role && entry.role === role)
      return (withRole.length ? withRole : matching.filter((entry) => !entry.role)).flatMap((entry) => entry.components)
    }

    function report(node, element, components) {
      if (!components.length) return
      context.report({
        node,
        messageId: 'native',
        data: {
          element,
          components: list(components),
          read: `Read ${components.length === 1 ? 'its entry' : 'their entries'} in COMPONENTS.md first.`,
        },
      })
    }

    return {
      // <button>, <input type="checkbox">, <hr>
      JSXOpeningElement(node) {
        if (node.name.type !== 'JSXIdentifier' || !elements.has(node.name.name)) return
        const element = node.name.name
        const type = element === 'input' ? attribute(node, 'type') : undefined
        const role = element === 'input' ? attribute(node, 'role') : undefined
        const label = element === 'input' && typeof type === 'string' ? `<input type="${type}">` : `<${element}>`
        report(node, label, componentsFor(element, type, role))
      },
      // styled.button`…`, styled.input.attrs({ type: 'checkbox' })`…`, styled.hr({ … })
      MemberExpression(node) {
        if (node.computed || node.object.type !== 'Identifier' || node.object.name !== 'styled') return
        const element = node.property.name
        if (!elements.has(element)) return
        const { type, role } = element === 'input' ? attrsOf(node) : {}
        report(node, `styled.${element}`, componentsFor(element, type, role))
      },
      // styled('button')
      CallExpression(node) {
        if (node.callee.type !== 'Identifier' || node.callee.name !== 'styled') return
        const argument = node.arguments[0]
        if (!argument || argument.type !== 'Literal' || !elements.has(argument.value)) return
        report(node, `styled('${argument.value}')`, componentsFor(argument.value, null))
      },
    }
  },
})
