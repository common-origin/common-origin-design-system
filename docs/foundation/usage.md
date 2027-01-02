# Usage

How a product uses the system is written in the guides, each from one source ([0070](decisions/0070-guides-have-one-source.md)). They're on the [docs site](https://common-origin-design-system.vercel.app/guides), and in the package for agents, as `GUIDES.md`. This page says where each topic is, and holds the few that don't have a guide yet.

| Topic | Guide |
|---|---|
| Installing, `tokens.css`, fonts, links and routing, tokens in your own styles | [Set up a product](../guides/setup.md) |
| Next.js, server rendering and Server Components | [Next.js and server rendering](../guides/server-rendering.md) |
| The skill, `CLAUDE.md`, the ESLint plugin, the MCP server and monorepos | [Set up a coding agent](../guides/agents.md) |
| Browsers, React, styled-components and Node | [Browsers and dependencies](../guides/requirements.md) |
| Version numbers, deprecations and migration guides | [Versions and upgrading](../guides/upgrading.md) |
| Problems and gaps, and what to do about each | [Known issues](../guides/known-issues.md) |
| Compact regions | [Density](../guides/density.md) |
| The dark theme | [Dark mode](../guides/dark-mode.md) |
| Badge, StatusLabel, CategoryLabel, Tag and the chips | [Which label do I use?](../guides/labels.md) |

## For agents

[Set up a coding agent](../guides/agents.md) has the steps. The files an agent reads are generated from the component and token sources with each release ([0066](decisions/0066-agent-ready-system.md), [0033](decisions/0033-token-descriptions.md)), so they match the installed version. The MCP server ([0067](decisions/0067-mcp-server.md)) is an option, not a replacement: the evals haven't yet shown agents doing better with it.

## Fonts

Products load Inter themselves, at weights 400, 500, 600 and 700, under the family name `Inter`: see [Set up a product](../guides/setup.md#3-load-inter). The docs site uses `@font-face` in `styles/fonts.css`.

## Server rendering

See [Next.js and server rendering](../guides/server-rendering.md).

## CSS custom properties

Every variable is `--co-` plus the token's tier and path in kebab case ([0024](decisions/0024-css-variable-names-keep-tier.md)). The components read these same variables, each with its resolved value as the fallback ([0041](decisions/0041-components-read-css-variables.md)). So loading `tokens.css` is optional for the components, and needed for the modes, the phone type sizes and CSS that uses the variables.

## Type on phones

With `tokens.css` loaded, `display` and the headings each drop one step on the type scale on screens narrower than 768px: `h1` goes from 48px to 32px, for example. Body text, labels and the other styles keep their size ([0069](decisions/0069-type-drops-one-step-on-phones.md)). There is nothing to set, and CSS of your own that reads a style's variable, such as `font: var(--co-semantic-typography-h1)`, follows too. Without `tokens.css`, headings keep their desktop size everywhere. Don't set a heading size of your own for small screens.

`display` is for short hero titles: at 48px, a word of about 12 letters or more can be wider than the narrowest phones.

## Reduced motion

Components follow the user's `prefers-reduced-motion` setting by themselves: movement becomes a fade or an instant change. A product can also force it on any region with `data-co-motion="reduced"`, for example a dashboard that refreshes often, and everything inside it moves the same way ([0064](decisions/0064-reduced-motion-mode.md)).

```tsx
<section data-co-motion="reduced">
  <LiveFeed />
</section>
```

This works without `tokens.css`, since each component's reduced styles are part of its own CSS. With `tokens.css`, `--co-semantic-motion-distance-sm` is also 0 in the region, for your own CSS. There is no way to switch motion back on inside a region: the user's setting always wins.
