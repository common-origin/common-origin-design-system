# @common-origin/mcp

An [MCP](https://modelcontextprotocol.io) server for products built on [`@common-origin/design-system`](https://www.npmjs.com/package/@common-origin/design-system). It gives a coding agent the system's components, tokens and workflow as tools, resources and a prompt, read from the design system the product has installed. It holds nothing of its own, so it always matches that version ([decision 0067](https://github.com/common-origin/common-origin-design-system/blob/main/docs/foundation/decisions/0067-mcp-server.md)).

It serves the same files the package already ships for agents (`COMPONENTS.md`, `TOKENS.md`, `GUIDES.md`, their entries and the skill). Use it if your agent works better through MCP than by reading files. The [usage guide](https://github.com/common-origin/common-origin-design-system/blob/main/docs/foundation/usage.md#for-agents) covers both.

## Add it

It needs `@common-origin/design-system` 4.0 or later installed in the project, and Node 20 or later. It runs locally over stdio, started from the project's folder.

**Claude Code**, from the project's root:

```bash
claude mcp add --scope project common-origin -- npx -y @common-origin/mcp
```

That writes it to `.mcp.json`, so everyone working in the project gets it. Commit the file.

**Other MCP clients** take the same command, usually in a JSON config:

```json
{
  "mcpServers": {
    "common-origin": { "command": "npx", "args": ["-y", "@common-origin/mcp"] }
  }
}
```

The server finds the design system the way Node would from the folder it starts in. If the client starts it elsewhere, or in a monorepo the package is installed in one app, pass its folder: `npx -y @common-origin/mcp --package-dir apps/web/node_modules/@common-origin/design-system`.

## What it serves

**Tools**, all read-only:

| Tool | Returns |
|---|---|
| `list_components` | Every component, by group, with when to use it. Takes an optional `group`. |
| `get_component` | A component's entry: when to use it and when not to, related components, props, layout, accessibility and examples. Takes `name`, such as `Button` or `list-item`. |
| `get_tokens` | One token category: each token's use, value and CSS variable, and for a colour, its contrast. Takes `category`, such as `color` or `space`. |
| `get_guide` | A guide to something no single component or token explains, such as density or dark mode. Takes `name`. Only where the installed design system has guides. |
| `search_guidance` | Components, tokens and guides whose guidance matches a need, such as `confirm before deleting`. Takes `query`. |

**Resources**, as Markdown:

| URI | Contents |
|---|---|
| `common-origin://components` | The component index |
| `common-origin://components/{name}` | A component's entry |
| `common-origin://tokens` | The token rules, the naming grammar and every token name |
| `common-origin://tokens/{category}` | A token category |
| `common-origin://guides` | The guide index, where the installed design system has guides |
| `common-origin://guides/{name}` | A guide |
| `common-origin://workflow` | How to build with the system: what to read, the rules to keep and how to check the result (the package's skill) |

**Prompt:** `build-with-common-origin`, the same workflow with an optional `task`. A prompt is for a person to pick (in Claude Code it's the `/mcp__common-origin__build-with-common-origin` command); an agent can't fetch one itself. So the workflow is also the `common-origin://workflow` resource, and the server's instructions tell the agent to read it before building UI.

## Check it

The [MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector) lists and calls everything above, from the project's folder:

```bash
npx @modelcontextprotocol/inspector npx -y @common-origin/mcp
```

If it fails to start, its message says why: the design system isn't installed where it looked, or it's older than 4.0.
