# 0070. A guide has one Markdown source, and code can't change without it

- **Status:** Accepted
- **Date:** 2027-01-02
- **Decided by:** Ollie (owner): Markdown with markers, and `marked` as a development dependency; a check that blocks; a record of its own.
- **Principles:** P2, P3, P7, P8
- **Amends:** [0066](0066-agent-ready-system.md) point 2 ("the agent skill is the one hand-written thing agents read")
- **Issue:** [#492](https://github.com/common-origin/common-origin-design-system/issues/492), part of [#490](https://github.com/common-origin/common-origin-design-system/issues/490)

## Context

Density, dark mode and choosing a label each had a guide, written as page code for the docs site. Agents couldn't read them, the site's navigation didn't list them, and [the usage guide](../usage.md) repeated the same facts by hand. Copies drift: the usage guide and the dark mode guide came to disagree, and the label guide still called Tag's status variants deprecated after they were removed.

Component docs and tokens don't have this problem, because what people and agents read comes from one source (0066). Guides explain things that no single component or token does, so they need the same treatment.

## Decision

1. **A guide is one Markdown file in `docs/guides/`.** Its front matter gives a title, a description that says when to read it, and the files it describes. `npm run build:guides` writes the agents' copy from it, and the docs site renders the same file.
2. **Facts are filled in, not typed.** `{{size.control.sm}}` becomes that token's value, and `{{size.control.sm compact}}` its value in a mode. `{{example density: Compact and default controls}}` is a live example on the site, and its words for agents. The build fails on a token, mode, `data-co` value, example or file that doesn't exist, and on a pixel value typed by hand.
3. **Guides ship in the package**, as an index (`GUIDES.md`) and a file per guide (`guides/`), within the limits 0066 sets for every file agents read. The skill names the index, and the MCP server serves it where the installed package has it. So an agent reads the guide for the version it has installed.
4. **Hand-written prose is allowed in two places**: the skill, for workflow, and guides, for explanation. Props, tokens and component guidance still come from their source, and a guide links to them rather than listing them.
5. **A change to code a guide describes is blocked until the guide is considered.** `npm run verify:guides` fails when a branch changes a file a guide lists and not the guide itself. Either update the guide, or say why it's still right in a line of a commit message, made with or after the change:

    ```text
    Docs-unchanged: density - only a comment changed
    ```

    The reason stays in the history. The check can't tell whether the words are right, only that someone considered them. Each guide lists only the few files it really describes, so that the check stays worth reading.
6. **`marked` parses the Markdown**, as a development dependency. It runs only when the site or the guides are built, so nothing reaches a product or a reader's browser. It stays at the major version `@arethetypeswrong/cli` already installs, so there's one copy.

## Alternatives considered

- **MDX:** the most flexible pages, but it adds four packages, and the agents' copy would have to be made by stripping components out, which loses text easily.
- **TypeScript objects, like `.docs.tsx`:** no dependency and checked names, but paragraphs, links and tables are hard to write and review as strings.
- **A warning instead of a failure:** easy to miss on a check that passes, which is how the guides went stale before.
- **The reason in the pull request's description:** it can only be checked on GitHub, and isn't kept in the history.

## Consequences

- The density, dark mode and label guides move first. The Get started and foundations guides (#490) use the same format.
- The notes about labels that five components repeated are replaced by a link to the guide.
- A new kind of live example needs an entry in `src/page-components/guideExamples.tsx`; a test fails if a guide and that list disagree.
- Products on a version without guides keep working with the MCP server, which leaves them out.
