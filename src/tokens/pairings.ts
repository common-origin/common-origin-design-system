import semanticSource from './semantic/index.json'
import { contrastRatio, opaque } from '../test-utils/contrast'

// A semantic colour's pairings are data (decision 0033, #203): `$extensions["studio.commonorigin"]
// .pairsWith` lists the paths of the surfaces and fills it's designed to sit on. The contrast test
// and the docs tokens page both read them from here, so the ratios are computed, never typed.

type Node = { [key: string]: unknown }

export type Pairing = {
  /** The foreground token, such as `semantic.color.text.muted` */
  token: string
  /** The token it sits on, such as `semantic.surface.base` */
  on: string
  /** The WCAG minimum: 4.5:1 for text (SC 1.4.3), 3:1 for icons, borders and marks (SC 1.4.11) */
  floor: number
}

export type MeasuredPairing = Pairing & {
  /**
   * The contrast. Where a colour is translucent it's composited over each surface it can sit on,
   * and this is the lowest
   */
  ratio: number
}

const SURFACES = ['semantic.surface.base', 'semantic.surface.raised', 'semantic.surface.overlay']

/** Text tokens and a category's text step need 4.5:1; every other mark needs 3:1 */
export const floorFor = (token: string) => (/^semantic\.color\.text\.|-text$/.test(token) ? 4.5 : 3)

/** Every token's pairings, in source order */
export function pairings(node: Node = semanticSource as Node, path: string[] = []): Pairing[] {
  return Object.entries(node)
    .filter(([key, child]) => !key.startsWith('$') && child && typeof child === 'object')
    .flatMap(([key, child]) => {
      const at = [...path, key]
      if (!('$value' in (child as Node))) return pairings(child as Node, at)
      const pairsWith = (child as { $extensions?: { 'studio.commonorigin'?: { pairsWith?: unknown } } }).$extensions?.[
        'studio.commonorigin'
      ]?.pairsWith
      if (!Array.isArray(pairsWith)) return []
      const token = at.join('.')
      return pairsWith.map((on) => ({ token, on: String(on), floor: floorFor(token) }))
    })
}

const valueAt = (tokens: unknown, path: string): string => {
  const value = path.split('.').reduce<unknown>((node, key) => (node as Node | undefined)?.[key], tokens)
  if (typeof value !== 'string') throw new Error(`pairings: ${path} has no resolved value`)
  if (!/^(#[0-9a-f]{3}([0-9a-f]{3})?|rgba\([^)]*\))$/i.test(value)) {
    throw new Error(`pairings: ${path} is ${value}, which contrast can't be computed for`)
  }
  return value
}

/** Each pairing's contrast in one theme's resolved tokens */
export function measure(tokens: unknown, list: Pairing[] = pairings()): MeasuredPairing[] {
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
