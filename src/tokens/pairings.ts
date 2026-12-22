import semanticSource from './semantic/index.json'
import { floorFor, measureIn, pairingsIn, type MeasuredPairing, type Pairing } from './measurePairings.mjs'

// A semantic colour's pairings are data (decision 0033, #203). The contrast test, the docs tokens
// page and the generated TOKENS.md (#202) all measure them with ./measurePairings.mjs; this binds it to
// the semantic source for TypeScript callers.

export type { MeasuredPairing, Pairing }
export { floorFor }

/** Every semantic token's pairings, in source order */
export const pairings = (): Pairing[] => pairingsIn(semanticSource as Record<string, unknown>)

/** Each pairing's contrast in one theme's resolved tokens */
export const measure = (tokens: unknown, list: Pairing[] = pairings()): MeasuredPairing[] => measureIn(tokens, list)
