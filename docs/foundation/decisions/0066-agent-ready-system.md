# 0066. Agents learn the system from generated files, a shipped skill and lint, and evals prove it

- **Status:** Accepted
- **Date:** 2026-12-23
- **Decided by:** Ollie (owner): one initiative; the manifest before any MCP server; required intent fields on every component; the ESLint plugin as its own package; support for future A2UI products. The staging follows the research write-up.
- **Principles:** P2, P3, P4, P7, P8
- **Builds on:** [0033](0033-token-descriptions.md) (token descriptions and the generated `TOKENS.md`)
- **Issue:** [#424](https://github.com/common-origin/common-origin-design-system/issues/424), with sub-issues [#425](https://github.com/common-origin/common-origin-design-system/issues/425)–[#430](https://github.com/common-origin/common-origin-design-system/issues/430) and [#22](https://github.com/common-origin/common-origin-design-system/issues/22)

## Context

Agents are a primary user of the system ([users](../users.md)): they build products with it, and a system they can't use correctly is incomplete. Since [0033](0033-token-descriptions.md), agents can learn the tokens from a generated `TOKENS.md` in the package. They can't learn the components the same way:

- Each component's props are written by hand in its `.docs.tsx` and can drift from its TypeScript types.
- Nothing says when to use a component, when not to, or which components it relates to.
- The skills and lint guards in this repository serve work on the system itself; nothing reaches an agent working in a product.
- Nothing shows whether an agent builds a correct screen with the system.

Research in December 2026 found the leading systems converge on the same layers (sources below; the owner's full write-up is linked from #424):

1. one structured source;
2. generated context files;
3. a packaged skill;
4. an MCP server (Atlassian, Primer, Carbon, Shopify, Storybook, Figma, shadcn);
5. lint whose messages tell the agent how to fix the code;
6. evals that score agents on real tasks.

Two findings shaped the order:

- In Atlassian's test, agents used a static design file far less often than an MCP server: about 30% against 80% of the time.
- Sanity found that lint with autofix improved agents more than adding prose docs.

Sources, found by web search on 2026-12-22. The figures come from search summaries of these pages; confirm them against the pages before quoting them:

- Atlassian: [teaching AI to speak our design language](https://www.atlassian.com/blog/ai-at-work/teaching-ai-to-speak-our-design-language) and [testing portable design context](https://www.atlassian.com/blog/how-we-build/atlassians-design-md-is-here-what-we-learned-testing-portable-design-context-in-practice) (the 30% and 80% figures)
- [Sanity: design system evals](https://www.sanity.io/engineering/design-system-evals)
- MCP servers: [Primer](https://primer.style/product/getting-started/foundations/mcp), [Carbon](https://carbondesignsystem.com/developing/carbon-mcp/overview/), [Shopify Polaris](https://shopify.dev/docs/api/polaris/using-mcp), [Storybook](https://storybook.js.org/docs/ai/manifests), [Figma Code Connect](https://figma.com/blog/the-benefits-of-code-connect-in-mcp), [shadcn/ui](https://ui.shadcn.com/docs/mcp)
- Skills in packages: [TanStack Intent](https://tanstack.com/intent/latest)
- Runtime UI: [A2UI 1.0](https://developers.googleblog.com/a2ui-10-build-delightful-fast-reliable-agentic-experiences/)

## Decision

1. **One initiative, five stages, in this order.** Each stage is useful by itself:
    1. **A component manifest** ([#425](https://github.com/common-origin/common-origin-design-system/issues/425)). It is generated from the TypeScript source (props, types, defaults, JSDoc) and merged with each `.docs.tsx`. It ships in the package as `components.json` and a generated `COMPONENTS.md`, with a CI freshness check like `TOKENS.md`'s. The docs site's prop tables read it.
    2. **An agent skill** ([#426](https://github.com/common-origin/common-origin-design-system/issues/426)), shipped in the package as `skills/common-origin/SKILL.md` so it matches the installed version.
    3. **An ESLint plugin for products** ([#427](https://github.com/common-origin/common-origin-design-system/issues/427)). It is built from this repository's guards, and every message names the token or component to use instead.
    4. **Evals** ([#428](https://github.com/common-origin/common-origin-design-system/issues/428)). Agents get real screen tasks, with and without the earlier stages, and are scored on builds, lint errors, components reused and accessibility.
    5. **An MCP server only if the evals show the need** ([#429](https://github.com/common-origin/common-origin-design-system/issues/429)). **Amended 2026-12-25 by [0067](0067-mcp-server.md):** the server is built, to learn how MCP works for a design system.
2. **One source, no second copy.** What agents read is generated from the source: the TypeScript types, the tokens, and the `.docs.tsx` objects, where people write the guidance (including the fields in point 3). Nothing agents read is kept by hand outside that source. An MCP server or catalogue serves the generated data; it never holds a copy of its own. This is why the manifest comes before any server.

    **Amended 2026-12-23 ([#426](https://github.com/common-origin/common-origin-design-system/issues/426)):** the agent skill is the one hand-written thing agents read. It holds workflow only (what to read, how to compose, the accessibility floor, how to check the result), with no component, prop or token facts, and points to `COMPONENTS.md` and `TOKENS.md` for those. It writes every name in backticks, and a test fails if it names a component, token, CSS variable, `data-co` attribute value or file that doesn't exist, or a component outside backticks.
    **Amended 2026-12-24 ([#439](https://github.com/common-origin/common-origin-design-system/issues/439)):** what agents read is an index and an entry per item, so an agent reads only what it needs. The first eval (#428) found agents reading `COMPONENTS.md` (208 KB) and `TOKENS.md` (65 KB) whole: the component read was cut short before the most-used components, and the two reads were most of the extra cost.
    - `COMPONENTS.md` is a line per component, saying when to use it, with a link to its entry in `components/`. An entry has the component's guidance, props, accessibility notes and its first two examples. The rest of its examples stay on the docs site and in `components.json`, which stays one file for tools.
    - `TOKENS.md` holds the rules, the naming grammar and every token's name by category, with an entry per category in `tokens/`.
    - A test holds the indexes under 12 KB, each entry and the skill under 500 lines (with a table of contents over 100), and every file agents read under 100 KB. These follow the pattern of MUI's and Next.js's docs for agents, and Anthropic's guidance for skills and their reference files.
    **Amended 2027-01-02 by [0070](0070-guides-have-one-source.md):** guides are hand-written too, from one source, with their values filled in from the tokens.
3. **Every component says when to use it.** `ComponentDocumentation` gains three required fields:
    - when to use the component;
    - when not to, naming the alternative;
    - related components.

    They are filled in batches by docs-site group ([0057](0057-docs-groups-by-purpose.md)). A test fails if any registered component lacks them.
4. **The ESLint plugin is its own package**, `@common-origin/eslint-plugin`. The main package gains no ESLint dependency (P8), and the plugin is versioned and released on its own (P7). An MCP server, if adopted, would be a third package.
5. **The system supports A2UI products.** The A2UI proof of concept is parked and is no longer a consumer, but future products on Google's A2UI protocol should be able to use the system. An A2UI catalogue, generated from the manifest and limited to components fit for runtime assembly ([#430](https://github.com/common-origin/common-origin-design-system/issues/430)), follows once [#22](https://github.com/common-origin/common-origin-design-system/issues/22) settles the agentic patterns and the manifest ships.
6. **The agent-facing scope of other issues moves here.** #425 takes over two pieces of earlier work:
    - from #22: component intent metadata, relationships and discovery (#22 keeps the agentic components);
    - from [#238](https://github.com/common-origin/common-origin-design-system/issues/238): the generated-prop-docs and agent-metadata topics (#238 keeps visual regression).

## Consequences

- Prop tables on the docs site can no longer drift from the code once they read the manifest.
- About 56 components need three short entries each, written by hand: the main cost of stage 1.
- The release process gains a second package in stage 3; the `release` skill needs a path for it.
- Stages 2 and 3 are proven in a product, Meal Agent first. Stage 4 sets a baseline, and each later change to what agents read should move its score.
