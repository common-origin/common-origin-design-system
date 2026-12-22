// Contrast and pairings, in plain JavaScript so the token build (Node, config/style-dictionary.config.mjs),
// the tests and the docs site share one implementation (#202). src/tokens/pairings.ts and
// src/test-utils/contrast.ts re-export it with types for TypeScript callers.
//
// A semantic colour's pairings are data (decision 0033, #203): `$extensions["studio.commonorigin"]
// .pairsWith` lists the paths of the surfaces and fills it's designed to sit on. Contrast is computed
// from them, never typed.

/**
 * #rgb or #rrggbb as [r, g, b], 0–255
 * @param {string} hex
 * @returns {number[]}
 */
function channels(hex) {
  const h = hex.replace('#', '')
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16))
}

/**
 * A colour as #rrggbb. Translucent colours (the alpha twins, decision 0056) are composited over
 * `backdrop`, by default white: the surface light's twins are defined against, where each equals
 * its solid step. Dark's twins are defined against the dark page.
 * @param {string} color
 * @param {string} [backdrop]
 * @returns {string}
 */
export function opaque(color, backdrop = '#ffffff') {
  const rgba = color.match(/^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/)
  if (!rgba) return color
  const a = Number(rgba[4])
  const under = channels(backdrop)
  return `#${[1, 2, 3].map((i, k) => Math.round(a * Number(rgba[i]) + (1 - a) * under[k]).toString(16).padStart(2, '0')).join('')}`
}

/**
 * @param {string} color
 * @param {string} [backdrop]
 * @returns {number}
 */
export function relativeLuminance(color, backdrop) {
  const [r, g, b] = channels(opaque(color, backdrop)).map((value) => {
    const channel = value / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/**
 * WCAG 2.2 contrast ratio between two colours. Translucent colours are composited over `backdrop`
 * first (see `opaque`)
 * @param {string} foreground
 * @param {string} background
 * @param {string} [backdrop]
 * @returns {number}
 */
export function contrastRatio(foreground, background, backdrop) {
  const [lighter, darker] = [relativeLuminance(foreground, backdrop), relativeLuminance(background, backdrop)].sort((a, b) => b - a)
  return (lighter + 0.05) / (darker + 0.05)
}

/**
 * @typedef {object} Pairing
 * @property {string} token The foreground token, such as `semantic.color.text.muted`
 * @property {string} on The token it sits on, such as `semantic.surface.base`
 * @property {number} floor The WCAG minimum: 4.5:1 for text (SC 1.4.3), 3:1 for icons, borders and marks (SC 1.4.11)
 */

/**
 * @typedef {Pairing & { ratio: number }} MeasuredPairing
 * `ratio` is the contrast. Where a colour is translucent it's composited over each surface it can
 * sit on, and this is the lowest
 */

export const SURFACES = ['semantic.surface.base', 'semantic.surface.raised', 'semantic.surface.overlay']

/**
 * Text tokens and a category's text step need 4.5:1; every other mark needs 3:1
 * @param {string} token
 * @returns {number}
 */
export const floorFor = (token) => (/^semantic\.color\.text\.|-text$/.test(token) ? 4.5 : 3)

/**
 * Every token's pairings in a token source (such as src/tokens/semantic/index.json), in source order
 * @param {Record<string, unknown>} node
 * @param {string[]} [path]
 * @returns {Pairing[]}
 */
export function pairingsIn(node, path = []) {
  return Object.entries(node)
    .filter(([key, child]) => !key.startsWith('$') && child && typeof child === 'object')
    .flatMap(([key, child]) => {
      const at = [...path, key]
      const token = /** @type {Record<string, any>} */ (child)
      if (!('$value' in token)) return pairingsIn(token, at)
      const pairsWith = token.$extensions?.['studio.commonorigin']?.pairsWith
      if (!Array.isArray(pairsWith)) return []
      const name = at.join('.')
      return pairsWith.map((on) => ({ token: name, on: String(on), floor: floorFor(name) }))
    })
}

/**
 * @param {unknown} tokens
 * @param {string} path
 * @returns {string}
 */
const valueAt = (tokens, path) => {
  const value = path.split('.').reduce((node, key) => /** @type {Record<string, unknown> | undefined} */ (node)?.[key], tokens)
  if (typeof value !== 'string') throw new Error(`pairings: ${path} has no resolved value`)
  if (!/^(#[0-9a-f]{3}([0-9a-f]{3})?|rgba\([^)]*\))$/i.test(value)) {
    throw new Error(`pairings: ${path} is ${value}, which contrast can't be computed for`)
  }
  return value
}

/**
 * Each pairing's contrast in one theme's resolved tokens (shaped like src/styles/tokens.json)
 * @param {unknown} tokens
 * @param {Pairing[]} list
 * @returns {MeasuredPairing[]}
 */
export function measureIn(tokens, list) {
  const surfaces = SURFACES.map((path) => valueAt(tokens, path))
  return list.map((pairing) => {
    const foreground = valueAt(tokens, pairing.token)
    const background = valueAt(tokens, pairing.on)
    // A surface is its own ground; anything else may sit on any of them
    const grounds = SURFACES.includes(pairing.on) ? [background] : surfaces
    const ratio = Math.min(
      ...grounds.map((ground) => {
        const under = opaque(background, ground)
        return contrastRatio(opaque(foreground, under), under)
      })
    )
    return { ...pairing, ratio }
  })
}
