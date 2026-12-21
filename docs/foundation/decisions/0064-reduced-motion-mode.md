# 0064. Reduced motion is a mode that keeps each component's own fallback

- **Status:** Accepted
- **Date:** 2026-12-20
- **Decided by:** Ollie (owner)
- **Principles:** P2, P4, P6
- **Amends:** [0032](0032-token-modes.md) (rule 4's Motion row, and its consequence that the per-component `reducedMotion` branches are removed)
- **Issue:** [#226](https://github.com/common-origin/common-origin-design-system/issues/226)

## Context

[0032](0032-token-modes.md) made motion a token mode with `standard` and `reduced` contexts, and planned for the mode to change `motion.distance.*` and the movement durations, so components would stop branching on reduced motion.

When #226 was picked up, that plan didn't fit the code. Only `motion.distance.sm` is a token. Most movement has none: Sheet and ActionSheet slide by 100%, Modal and Dropdown use transforms, AgentInput's ring rotates, and Badge and StatusLabel run keyframes. There are no movement-only durations either: the duration tokens are shared with colour and opacity fades, which [0015](0015-reduced-motion.md) keeps under reduced motion.

## Decision

1. **Components keep their own reduced-motion fallbacks**, written with the `reducedMotion` helper in `src/lib/styleUtils.ts`. The helper applies them under `prefers-reduced-motion: reduce` and inside any element with `data-co-motion="reduced"` (the element itself or an ancestor), so every component that uses it follows the mode with no new tokens. Script that times motion reads `prefersReducedMotion(element)` from the same file. An overlay that renders into a portal (Modal, ActionSheet) has left the region, so it carries the region over with `useRegionMotion` from `src/lib/useRegionMotion.ts`: a hidden anchor where it's used, and `data-co-motion="reduced"` on its portalled elements when the anchor is in a region.
2. **Under `reduced`, `motion.distance.*` is 0**, through `tokens.css`: a `[data-co-motion="reduced"]` block and an `@media (prefers-reduced-motion: reduce)` block on `:root`.
3. **Durations don't change.** They're shared with colour and opacity fades, and a distance of 0 already turns an entrance into a fade.
4. **Nothing switches motion back on.** A region can force reduced motion, but there is no `data-co-motion="standard"` block that could undo the user's setting (P2).

## Consequences

- 0032's Motion row now reads: changes `motion.distance.*` (0 under `reduced`); never changes durations, colour or opacity transitions.
- `src/tokens/motion.test.ts` still requires a fallback in every component that moves, and now requires it through the helper: a bare `@media (prefers-reduced-motion)` query would miss `data-co-motion` regions. `src/tokens/modes.test.ts` checks the token blocks, and `e2e/motion.spec.ts` checks both in a browser.
- A component's reduced styles don't need `tokens.css`: they're part of its own CSS. Only `motion.distance` does.
- Tokens for each kind of movement, and an `expressive` context, belong to the motion-system work ([#227](https://github.com/common-origin/common-origin-design-system/issues/227)).
