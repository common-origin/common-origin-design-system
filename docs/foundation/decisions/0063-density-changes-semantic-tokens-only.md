# 0063. Density changes semantic tokens only

- **Status:** Accepted
- **Date:** 2026-12-20
- **Decided by:** Ollie (owner)
- **Principles:** P3, P5, P9
- **Amends:** [0032](0032-token-modes.md) (which tokens density may change) and [0060](0060-sidebarnav-density-interim.md) (its exception is retired, so it is superseded)
- **Issue:** [#403](https://github.com/common-origin/common-origin-design-system/issues/403)

## Context

[0032](0032-token-modes.md) lets density change semantic tokens, and `src/tokens/modes.test.ts` enforces a list of them. [0060](0060-sidebarnav-density-interim.md) widened that list, as an interim exception, to three SidebarNav component tokens, and [#403](https://github.com/common-origin/common-origin-design-system/issues/403) asked whether density may ever change a component token.

A component token that only references a density-aware semantic token doesn't follow density on its own: CSS substitutes the reference where the variable is declared (`:root`), so the component token would have to be overridden in each density block too. That is a second place for every density decision.

After 4.0, no component token needs density. [0061](0061-two-densities-one-height-scale.md) removed the gap token, and [0062](0062-text-styles-are-atoms.md) removed the two text tokens, because text doesn't follow density. Every component that follows density reads `semantic.size.control` and `semantic.space.inset` directly.

## Decision

1. **Density changes semantic tokens only:** `semantic.size.control` and `semantic.space.inset`. Components follow density by reading them.
2. **A component never takes a density override.** A component that needs a different density behaviour is a gap in the semantic tier: raise it as a new semantic token with the owner's sign-off, not a component override.
3. **The SidebarNav exception is retired.** [0060](0060-sidebarnav-density-interim.md) is superseded: its gap and text tokens are gone (0061, 0062), and its rail is the control height plus the nav's padding.

## Consequences

- `modes.test.ts` allows density to change `semantic.size.control` and `semantic.space.inset`, and nothing else. A component token, or any other semantic token, in a density block fails the test.
- Nothing renders differently: the compact block already holds only those tokens.
