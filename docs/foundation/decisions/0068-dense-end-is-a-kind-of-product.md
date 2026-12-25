# 0068. The dense end of P9 is a kind of product, not a named one

- **Status:** Accepted
- **Date:** 2026-12-25
- **Decided by:** Ollie (owner): keep P9 and density as they are, and describe the dense end as a kind of product (data-heavy tools and dashboards) rather than naming one.
- **Principles:** P9
- **Issue:** [#431](https://github.com/common-origin/common-origin-design-system/issues/431)

## Context

P9 asked the system to serve "editorial, spacious products (the personal site) and dense, data-heavy ones (A2UI)". [users.md](../users.md) named the same two products as the ends of the range, and the density rule in [visual-language.md](../visual-language.md) and the docs site's density guide named A2UI as the product that sets compact density.

The A2UI proof of concept is parked and is no longer a consumer (2026-12-23). That left the dense end of P9 anchored to a product nobody builds. Three options were considered:

- (a) Keep P9 and density as they are, and describe the dense end as a kind of product.
- (b) Name Meal Agent as the dense end.
- (c) Narrow P9 to editorial products first, with density as a guideline.

Density is already built and enforced: the `compact` and `default` modes ([0032](0032-token-modes.md), [0061](0061-two-densities-one-height-scale.md)), the one height scale with 24px targets ([0051](0051-row-heights-and-dense-targets.md)) and the data colours ([0043](0043-data-colours.md)). Meal Agent is conversational, not a data tool, so naming it would describe the dense end wrongly. Narrowing P9 would mean reviewing work that is done and tested, for no product's benefit.

## Decision

1. **P9 keeps its meaning.** Its dense end is described as a kind of product: data-heavy tools and dashboards, where people scan, compare and act on many rows. No product is named as that end.
2. **The editorial end stays anchored to the personal site**, which is a consumer.
3. **A2UI is no longer listed as a consumer** in `users.md`, nor as the product that sets compact density in `visual-language.md` and the density guide. Its people (financial product users) leave the people table with it.
4. **Future products on Google's A2UI protocol are still supported**, as [0066](0066-agent-ready-system.md) point 5 says. That is about a protocol, not this product.
5. **Decision records that mention A2UI stay as written.** They record why decisions were made at the time.

## Consequences

- No component, token or density behaviour changes.
- A decision still has to work at both ends ([P9](../principles.md#p9-serve-the-full-range)). With no product at the dense end today, the docs site's examples and the density tests are what show the dense end works, so they keep covering compact density.
- When a product that is a data-heavy tool or dashboard adopts the system, `users.md` names it, without a new decision.
