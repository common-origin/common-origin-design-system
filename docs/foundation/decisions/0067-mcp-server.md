# 0067. An MCP server serves the generated files, as a third package

- **Status:** Accepted
- **Date:** 2026-12-25
- **Decided by:** Ollie (owner): build the server to learn how MCP works for a design system; serve tools, resources and a prompt; a local package run with `npx`; an `mcp` arm in the evals.
- **Principles:** P4, P7, P8
- **Amends:** [0066](0066-agent-ready-system.md) point 1.5 ("an MCP server only if the evals show the need")
- **Issue:** [#429](https://github.com/common-origin/common-origin-design-system/issues/429), part of [#424](https://github.com/common-origin/common-origin-design-system/issues/424)

## Context

[0066](0066-agent-ready-system.md) put an MCP server last, and only if the evals showed agents needed one. The two eval runs ([#428](https://github.com/common-origin/common-origin-design-system/issues/428), [#441](https://github.com/common-origin/common-origin-design-system/issues/441)) didn't show it. With the skill, agents found and used the generated files, and stopped reading the package's built code. The gaps they hit were gaps in the content, not in how it was delivered.

The leading systems serve the same kind of content through an MCP server too: Primer, Carbon, Polaris, Storybook and shadcn. The owner wants to learn how that works for a design system by building one for this system, and products gain a way to reach the guidance with no file paths.

## Decision

1. **Build the server.** The reason is learning and choice, not an eval result. The evals still decide whether products should prefer it to the files and the skill (point 5).
2. **It serves what's generated, never a copy** (0066 point 2). It reads the files that ship in the installed `@common-origin/design-system`, the version the product depends on:
    - `components.json`, `COMPONENTS.md` and `components/`
    - `TOKENS.md` and `tokens/`
    - the skill, `skills/common-origin/SKILL.md`

    It holds no component, prop or token facts of its own. A test fails if it reads anything outside the main package's published files, or if its own package holds any data.
3. **It uses all three MCP primitives:**
    - **Tools:** `list_components` (by group), `get_component`, `get_tokens` (one category) and `search_guidance`, which matches the words of a need against each component's name, description and when to use it, and each token's name and use. It doesn't count when not to use a component, which says what it isn't for.
    - **Resources:** the two indexes and every entry, at `common-origin://components`, `common-origin://components/{name}`, `common-origin://tokens` and `common-origin://tokens/{category}`, and the workflow at `common-origin://workflow`.
    - **A prompt:** `build-with-common-origin`, the skill's workflow, with the files it names mapped to the tools.

    A prompt is for a person to pick, as a slash command: an agent can't fetch one itself. So the workflow is a resource too, and the server's instructions, which a client gives the agent when it connects, tell it to read that resource before building UI.
4. **It's a third package**, `@common-origin/mcp` in `packages/mcp`. A product's agent starts it locally over stdio with `npx -y @common-origin/mcp`, from the product's folder. Its dependencies are `@modelcontextprotocol/sdk` and `zod`, which the SDK takes as a peer for tool schemas. The main package gains none (P8). It's versioned and released on its own, like the ESLint plugin (P7).
5. **The evals gain an `mcp` arm.** It gives the agent the server and the ESLint plugin, and no skill or file paths, so a later run can compare it with the `everything` arm, which has the skill and the files. Runs stay by hand, when the owner chooses.

## Consequences

- Products have two ways to the same guidance. Each change to what agents read reaches both, because both read the same generated files.
- The server needs the main package at 4.0 or later, the first release with `components/` and `tokens/`.
- The release process gains a third package: `RELEASE.md` covers it.
- Nothing yet shows that agents do better with the server than with the files. Until an eval run says otherwise, `usage.md` presents it as an option, not the default.
