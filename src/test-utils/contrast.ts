/**
 * WCAG 2.2 contrast ratio between two hex colours (#rgb or #rrggbb).
 * jsdom doesn't lay out or paint, so jest-axe's colour-contrast rule can't check
 * rendered colours; tests use this to check the token pairs a component renders.
 */
// The contrast maths is shared with the token build and the docs site (#202)
export { contrastRatio, opaque, relativeLuminance } from '../tokens/measurePairings.mjs'

/**
 * The declarations styled-components injected for an element's classes under a pseudo-class
 * such as `:hover`, since getComputedStyle can't apply pseudo-classes. Every matching rule is
 * included, since a component can style the same state in more than one block.
 */
export function pseudoClassDeclarations(element: Element, pseudoClass: string): string {
  const css = Array.from(document.querySelectorAll('style'))
    .map((style) => style.textContent)
    .join('')
  return Array.from(element.classList)
    .map((cls) => {
      const escaped = pseudoClass.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      return Array.from(css.matchAll(new RegExp(`\\.${cls}${escaped}\\{([^}]*)\\}`, 'g')), (match) => match[1]).join('')
    })
    .join('')
}
