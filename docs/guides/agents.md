---
title: Set up a coding agent
description: How to give a coding agent the system's guidance, including in a monorepo, and check what it builds. Read it when adding the system to a project that agents work in.
section: Get started
order: 3
covers:
  - skills/common-origin/SKILL.md
  - packages/mcp/README.md
  - packages/eslint-plugin/README.md
---

The package carries its own guidance for agents, so an agent always reads the version the product has installed.

| In the package | What it gives an agent |
|---|---|
| `COMPONENTS.md` | A line per component saying when to use it, linking to its props, accessibility notes and examples |
| `TOKENS.md` | The rules for tokens, and every token with its use and value |
| `GUIDES.md` | These guides |
| `skills/common-origin/SKILL.md` | The workflow: what to read, the rules to keep and how to check the result |
| `components.json` | The same component data, for tools |

## 1. Add the skill

For Claude Code, link the skill into the project, so it always matches the installed version. From the project's root:

```bash
mkdir -p .claude/skills
ln -s ../../node_modules/@common-origin/design-system/skills/common-origin .claude/skills/common-origin
```

Commit the link. If a tool you use doesn't follow links, copy the folder instead, and copy it again after each upgrade.

## 2. Tell the agent to use it

Having the skill isn't always enough for an agent to call it. Add this to the project's `CLAUDE.md`:

```md
Before any UI change, call the common-origin skill.
Build UI from @common-origin/design-system components, styled with its tokens only.
Before choosing a component, read node_modules/@common-origin/design-system/COMPONENTS.md, then the entries for the components you use.
Before choosing a token, read node_modules/@common-origin/design-system/TOKENS.md, then the entries for the categories you use.
Before work a guide covers, such as density or dark mode, read it: node_modules/@common-origin/design-system/GUIDES.md lists them.
```

For an agent without skills, put the same lines in the file it reads, such as `AGENTS.md`, with this as the first: <!-- verify-docs-ignore: consumer's file -->

```md
When building UI, follow node_modules/@common-origin/design-system/skills/common-origin/SKILL.md.
```

## 3. Check what it builds

Add the [ESLint plugin](https://www.npmjs.com/package/@common-origin/eslint-plugin). It flags raw values, tokens used for the wrong job and elements that rebuild a component. Each message names what to use instead, so an agent can fix its own work.

```bash
npm install --save-dev @common-origin/eslint-plugin
```

```js
// eslint.config.mjs
import commonOrigin from '@common-origin/eslint-plugin'

export default [
  // …your other configs
  commonOrigin.configs.recommended,
]
```

## In a monorepo

Some package managers install the system in the app that uses it, not at the root. Then `node_modules/@common-origin` doesn't exist where the agent starts. If yours does, put the app's path in front, such as `apps/web/node_modules/@common-origin/design-system`:

- in the link to the skill: `../../apps/web/node_modules/@common-origin/design-system/skills/common-origin`
- in every path in `CLAUDE.md`

## In a new worktree

The link points into `node_modules`, so the skill is missing until dependencies are installed. Install them before starting an agent in a new worktree or clone.

## Use MCP instead of files

If your agent works better through MCP than by reading files, [the MCP server](https://www.npmjs.com/package/@common-origin/mcp) serves the same guidance from the installed package. It's optional. For Claude Code, from the project's root:

```bash
claude mcp add --scope project common-origin -- npx -y @common-origin/mcp
```

In a monorepo, add `--package-dir` and the path to the installed package at the end.
