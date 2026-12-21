# Common Origin Design System

React component library and design tokens (`@common-origin/design-system`), plus a Next.js docs site (https://common-origin-design-system.vercel.app/).

## Foundation (always applies)

@docs/foundation/README.md
@docs/foundation/principles.md

Read these as needed:
- `docs/foundation/visual-language.md` — before any visual, token, or motion change
- `docs/foundation/decisions/` — why things are the way they are
- `docs/foundation/users.md`, `purpose.md`, `brand.md`, `usage.md`
- `docs/tokens/README.md` (with `base.md` and `semantic.md`) — what the tokens mean: tiers, grammar, ramps and each semantic category; read before choosing or adding a token
- `docs/tokens/pipeline.md` — before changing tokens or the Style Dictionary config (don't trust `.github/TOKEN_MANAGEMENT.md` for this)

The guidance in `.github/*.md` predates the foundation and is partly inaccurate. Where it conflicts with `docs/foundation/`, the foundation wins.

## Layout

- `src/components/{atoms,molecules,organisms,layout}/Name/` — `Name.tsx`, `Name.test.tsx`, `Name.docs.tsx`, `index.ts`. This is the published package. Organisms compose molecules into a region of a product's UI ([0052](docs/foundation/decisions/0052-organisms-tier.md)).
- `src/tokens/` — token sources. `npm run build:tokens` compiles them to `src/styles/tokens.json` (+ `.d.ts`, `.css`).
- `src/page-components/`, `src/patterns/`, `pages/` — docs site only. Package components must never import from these.
- `src/lib/componentsData.ts` — registers each `.docs.tsx` on the docs site. The site groups components by purpose (`category`, [0057](docs/foundation/decisions/0057-docs-groups-by-purpose.md)), not by folder; each page also records its `tier`.

## Commands

```bash
npm run check            # all the checks below, quiet: one line per step, failures in full
npm run check -- --changed  # inner loop: typecheck, eslint and related tests for the branch's changes
npm run typecheck        # tsc --noEmit
npm run lint             # eslint; --max-warnings ratchet — never raise the number, lower it when you fix warnings
npm run verify:docs      # docs must not reference missing files, folders or npm scripts
npm test                 # jest (includes jest-axe)
npm run test:e2e         # Playwright browser checks (forced colours); needs `npx playwright install chromium` once
npm run build:package    # rollup → dist/
npm run verify:package   # after build:package: .d.ts imports resolvable, consumer type-check, publint, attw
npm run build            # docs site
npm run icon:add -- <lucide-name> --as <ourName>  # add an icon from Lucide (decision 0058)
```

Run `npm run check` (typecheck, lint, tests, `verify:docs`, `build:package`, `verify:package`) before proposing any change as done, and use it rather than the separate commands to see whether they pass: see the `check` skill.

## Gotchas

- Published `.d.ts` files must not contain `@/` aliases or JSON imports. For token-based prop types use `import type { Tokens } from '../../../types/tokens'` and `keyof Tokens['semantic'][…]`, never `keyof typeof` an imported JSON file.
- `build:tokens` output is deterministic: a rebuild with no token changes leaves the generated files untouched. (Next's generated `next-env` declaration file is git-ignored; if `npm run build` ever rewrites `tsconfig.json`, commit Next's values.)
- `rollup.config.mjs` holds all the package's Babel and compile-target settings (styled-components `displayName`/`componentId`, ES5). The docs site compiles with SWC via `next.config.mjs`, and there is no Babel config file.

## Agents and skills

Specialist subagents live in `.claude/agents/`. Each is a thin wrapper around the matching `.github/agents/*.md` that adds tool limits and Claude-specific rules. Subagents report back; this session commits, opens PRs and moves the board.

| Subagent | Use for |
|---|---|
| `design-system-reviewer` | a broad audit: find and fix the 1–3 highest-value issues |
| `component-quality-specialist` | a deep pass on one named component |
| `accessibility-specialist` | ARIA, keyboard, focus, screen readers, `jest-axe` |
| `documentation-specialist` | `.docs.tsx`, examples, anatomy, registration |
| `token-architect` | new tokens, the token pipeline, the DTCG / Style Dictionary 5 plan |

Skills in `.claude/skills/`: `check` (running the checks), `component-change` (fixing or changing an existing component and everything it touches), `ship-issue` (issue to merged PR: board, branch, commits, PR body, the `/code-review` loop), `new-component`, `token-change`, `component-docs`, and `release`. Release is a skill, not a subagent, because every step needs the owner's confirmation in chat.

`.claude/settings.json` pre-approves the routine checks, asks before tags, merges and force pushes, and denies `npm publish` and pushes to `main` (which branch protection also blocks).

## Pull requests

- Cite the principle (`P1`–`P9`) or decision behind any visual change, and put `Closes #N` in the body only when the PR finishes the issue. A partial PR must not contain a closing keyword in any form, including "doesn't close #N", because GitHub still auto-closes the issue.
- **Review every PR with `/code-review`:** run it on the PR (`/code-review <n>`) once it's open, and again after pushing fixes. Fix every finding, or answer it in a PR comment with a reason, and post the review's result on the PR so the record lives there.
- **Before merging:** CI is green, and the latest `/code-review` has no unaddressed findings. Merging needs the owner's explicit yes.

## Project board — keep it current as part of the work

All work is tracked on the [Design System Roadmap project](https://github.com/users/common-origin/projects/1). Its README defines the statuses and fields (Priority, Category, Size). There is no cadence: issues are picked up from Ready when the owner has time. The board is only useful if it's true, so update it when things happen, not afterwards. Use `scripts/project-item.sh <issue> Field=Value …`: it adds the issue to the project if needed and looks up IDs by name. It needs a `gh` token with the `project` scope (`gh auth refresh -s project`).

- **Picking up an issue:** only take issues in **Ready**. Ready means the issue states the problem, the settled decisions and *Done when*, so it can be completed without asking questions. When you create the branch, run `scripts/project-item.sh <N> Status="In progress"`. Keep at most 3 items In progress.
- **No PR without an issue:** every PR except a release version bump starts from an issue, so the board and its *Shipped* view show all the work. For a fix found in passing, raise the issue first; it can go straight to In progress. A partial PR names its issue without a closing keyword (see *Pull requests*).
- **Opening the PR:** put `Closes #<N>` in the body (the board moves the issue to Done on merge) and run `scripts/project-item.sh <N> Status="In review"`.
- **Blocked on the owner** (a design or product call, an open question in the foundation): comment the exact ask on the issue, with the options and a recommendation, then run `scripts/project-item.sh <N> Status="Needs owner"`. Don't leave it silently In progress.
- **Raising a new issue:** add it with every field set, e.g. `scripts/project-item.sh <N> Status=Backlog Priority=P2 Category=Bug Size=S`. Mark it **Ready** only if it meets the Ready bar; otherwise use **Backlog**. If it belongs to an initiative (an open issue with Category *Initiative*), add it as a sub-issue of that parent.

## Working from the phone

The owner runs issues from the Claude app through **Remote Control**: the session runs on the Mac, so the local `gh` login, `scripts/project-item.sh`, the skills and `npm run check` all work as they do at the desk. Permission prompts and closing questions arrive on the phone, so keep each ask self-contained (the issue number, what will happen, one question). The Mac must stay on with the lid open.

Cloud sessions aren't used for this repo's issues: their GitHub proxy blocks the GraphQL API, which `gh issue`, `gh pr` and every board command depend on.
