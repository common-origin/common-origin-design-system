# Common Origin Design System

React components and design tokens for Common Origin products, published as [`@common-origin/design-system`](https://www.npmjs.com/package/@common-origin/design-system). Components work in any React app (Next.js, Vite, React Router and so on), are built from design tokens, and meet WCAG 2.2 AA.

- **Docs site:** https://common-origin-design-system.vercel.app/ (components at `/components`, tokens at `/tokens`)
- **Why it exists, who it serves and how decisions are made:** [docs/foundation/](docs/foundation/README.md)

## Install

```bash
npm install @common-origin/design-system react react-dom styled-components
```

Peer dependencies: `react` and `react-dom` 18 or 19, and `styled-components` 6.

```tsx
import { Button, Stack, Typography } from '@common-origin/design-system'

export function Welcome() {
  return (
    <Stack direction="column" gap="md">
      <Typography variant="h1">Welcome</Typography>
      <Button variant="primary">Get started</Button>
    </Stack>
  )
}
```

Tokens are exported from the main entry and from `@common-origin/design-system/tokens`. For agents, the package includes `TOKENS.md`: every semantic token with its use, value, CSS variable and contrast, and the rule to use only those tokens. Point your agent at `node_modules/@common-origin/design-system/TOKENS.md`. `COMPONENTS.md` (and `components.json`) does the same for components: when to use each one, its props and examples. Both are indexes, with an entry per component in `components/` and per token category in `tokens/`, so an agent reads only what it needs. `skills/common-origin/SKILL.md` is a skill an agent can load for the workflow: what to read, how to compose, and how to check the result. Fonts, links and routing, server rendering and known issues are covered in the [usage guide](docs/foundation/usage.md). `GUIDES.md` lists guides to what no single component or token explains, such as density and dark mode.

Upgrading from 3.x? See [MIGRATION-V4.md](MIGRATION-V4.md). From 2.x, see [MIGRATION-V3.md](MIGRATION-V3.md), and from v1, [MIGRATION-V2.md](MIGRATION-V2.md).

## What's in the package

- **Atoms** (`src/components/atoms/`): the smallest pieces, including Button, Typography, Stack, Box, Chip and Icon
- **Molecules** (`src/components/molecules/`): built from atoms, including Alert, Dropdown, List, Modal, TextField and TabBar
- **Organisms** (`src/components/organisms/`): molecules composed into a region of a product, such as SidebarNav
- **Layout** (`src/components/layout/`): GridSystem (Grid, GridCol, ResponsiveGrid)
- **Tokens** (`src/tokens/`): base, semantic and component tiers, compiled by Style Dictionary to `src/styles/tokens.json`, `.css` and `.d.ts` ([pipeline](docs/tokens/pipeline.md))

The docs site lists every component with its props, examples and accessibility notes.

## Repository layout

```
src/
├── components/        # The published package: atoms, molecules, organisms, layout
├── tokens/            # Token sources
├── styles/            # Generated tokens (JSON, CSS, types) and icon data
├── lib/               # Shared helpers (styleUtils, usePresence) and docs-site data (componentsData.ts registers each .docs.tsx)
├── page-components/   # Docs-site only (layout, navigation, footer, hero)
├── patterns/          # Docs-site only (pattern examples)
└── index.ts           # Package entry
pages/                 # Docs site (Next.js): /, /components, /tokens, /patterns, /releases and /guides
docs/foundation/       # Purpose, users, principles, visual language, decisions
```

Package components never import from `src/page-components/`, `src/patterns/` or `pages/`.

## Development

Requires Node 22 or later to work on the repository: the token build uses Style Dictionary 5. The published package supports Node 20 or later.

```bash
npm install
npm run docs:dev         # build tokens, then start the docs site at http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Docs site dev server |
| `npm run build` | Build the docs site |
| `npm run build:tokens` | Compile token sources |
| `npm run build:package` | Build the package to `dist/` (Rollup) |
| `npm run verify:package` | After `build:package`: check published types, consumer type-check, publint, attw |
| `npm test` | Jest, including jest-axe accessibility tests |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint, with a warnings ratchet: never raise the limit, lower it when you fix warnings |
| `npm run verify:docs` | Fails if a doc references a missing file, folder or npm script, or names a token, CSS variable, icon or colour that doesn't exist |
| `npm run verify:examples` | Type-checks every component example's code against the package |
| `npm run check` | All the checks a change needs, with quiet output |

Before proposing a change, run `npm run check`.

## Contributing and releases

- [CONTRIBUTING.md](CONTRIBUTING.md): component structure, testing and pull requests
- [RELEASE.md](RELEASE.md): how releases are made
- Commits follow [Conventional Commits](https://www.conventionalcommits.org/); the changelog is generated from them.
