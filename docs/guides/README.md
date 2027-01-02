# Writing guides

A guide explains something no single component or token does, such as density or choosing between labels. Each is one Markdown file in this folder, and both audiences read it ([0070](../foundation/decisions/0070-guides-have-one-source.md)): people on the docs site, at `/guides/<file name>`, and agents in the package, through `GUIDES.md`.

After any change, run `npm run build:guides` and commit `GUIDES.md` and `guides/`. A test fails when they're out of date, which a change to a token's value can cause too.

## Front matter

```yaml
---
title: Density
description: What it covers, then when to read it. An agent chooses by this line.
section: Use the system
order: 2
covers:
  - src/tokens/modes/density/compact.json
---
```

`section` is `Get started`, `Foundations` or `Use the system`. `order` is optional: guides without one come last in their section, by title.

`covers` lists the files the guide describes. When a branch changes one of them and not the guide, `npm run verify:guides` fails until you update the guide, or say why it's still right in a commit message:

```text
Docs-unchanged: density - only a comment changed
```

List only files whose change could make the guide wrong, never a whole folder. Values filled in by a marker don't need their source listed.

## Markers

| Write | For |
|---|---|
| `{{size.control.sm}}` | A semantic token's value. Start with `base.` or `component.` for another tier |
| `{{size.control.sm compact}}` | Its value in a mode: any value of a `data-co` attribute, or `phone` |
| `{{typography.h1}}` | A text style's size and line height, such as `48 / 48px` |
| `{{version react}}` | The version of a dependency, or of `node`, that `package.json` asks for, in words |
| `{{example density: The same controls, compact and default}}` | A live example on the site, and the words after the colon for agents. Put it in a paragraph of its own, or in a table cell |

Live examples are in `src/page-components/guideExamples.tsx`. Never type a value a token has: the build fails on one in `px`, `rem` or `ms`. In code, only a token's marker is filled in, so `style={{ gap }}` stays as it is.

## Code

`npm run verify:examples` compiles every `tsx` and `ts` block against the package. Start a block with its file's path, such as `// app/layout.tsx`, and the guide's other blocks can import it. <!-- verify-docs-ignore: consumer's file -->

## Known issues

Every row in `known-issues.md` links to an open issue. CI fails when one has closed, or when the pull request would close it (`npm run verify:known-issues`), so take the row out with the fix.

## Links and Markdown

- Link to files as they are in the repository: `density.md` for another guide, `../../components/Badge.md` for a component, `../../tokens/color.md` for tokens, `../foundation/decisions/` for a decision. Each audience gets the right address.
- Start sections at `##`. The title comes from the front matter.
- Use paragraphs, lists of one level, tables, code blocks, links, bold and inline code. The build fails on anything the site can't show.
- Say what's true now, not which version it arrived in: an agent reads the guide for the version it has installed.
