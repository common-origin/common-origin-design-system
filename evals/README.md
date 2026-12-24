# Agent evals

These evals check whether a coding agent builds a correct screen with the design system, and whether the parts made for agents help. Those parts are the manifests, the skill and the ESLint plugin ([0066](../docs/foundation/decisions/0066-agent-ready-system.md), stage 4, #428).

The harness is the lighter version agreed on #428. It runs by hand, never on a schedule or in CI. It has two arms and three tasks, with one run each, so a run is 6 headless Claude Code sessions. Expand it (more tasks, an arm per stage, repeat runs) only if the results call for it.

## When to run it

- Before deciding #429 (an MCP server).
- After a change to what agents read: the skill, `COMPONENTS.md` or a component's guidance, `TOKENS.md`, or the plugin's rules.

## Before the first run

1. Install the Claude Code CLI, and sign in once by running `claude`. The sessions use your subscription's usage. A run is 6 sessions, each a full screen build.
2. Install Playwright's Chromium, if `npm run test:e2e` hasn't already: `npx playwright install chromium`.

## Run it

```bash
node evals/run.mjs
```

The script does the following:

1. Builds the package from this checkout and packs it with the ESLint plugin.
2. Installs one template of the [fixture app](fixture/) for each arm, in a temporary folder outside this repository, so no session sees the repository's own instructions:
   - **baseline**: the package alone. Its `COMPONENTS.md`, `components/`, `TOKENS.md`, `tokens/`, `components.json` and `skills/` are removed after install, so an API change between releases doesn't count as a docs effect.
   - **everything**: the package as shipped, set up the way [usage.md](../docs/foundation/usage.md) tells a product to: the `CLAUDE.md` lines that point at the manifests and the skill, the skill linked into `.claude/skills/`, and the plugin in `eslint.config.mjs`.
3. For each task and arm, copies the template into a fresh git repository and runs `claude -p` with the task's `prompt.md`. The session uses only that folder's settings and no MCP servers. It can read and write files, and run `tsc`, `eslint` and a few read-only commands. That narrows what a session can do, but it isn't a sandbox: run the evals on a machine you'd let Claude Code work on.
4. Scores what the session left, prints a table, and saves everything to `evals/results/<time>/`, which git ignores.

Options:

- `--tasks pantry,settings`
- `--arms everything`
- `--model <name>`
- `--skip-build` to reuse the last `dist/`
- `--keep` to keep the run folders
- `--reference` to score the reference solutions instead of running sessions. It checks the harness without using any usage.

## The tasks

Each task in [tasks/](tasks/) has three parts:

- `prompt.md`: the request. It's written the way a product developer would ask, and names no component.
- `accept.spec.ts`: the acceptance spec, in Playwright. It finds controls by role and accessible name, which the prompt sets, so any correct build passes.
- `reference/`: a solution built with the system. It proves the spec can pass.

| Task | What it builds | What it exercises |
|---|---|---|
| `pantry` | Meal Agent's pantry page: add, remove, flag to use soon, empty state, clear with confirmation | lists, empty states, a confirmation dialog |
| `settings` | a household settings form, with a required field and a save confirmation | form fields, validation, announcements |
| `recipes` | a compact recipe library: search, a filter, and details in a dialog | density, filtering, dialogs and focus return |

## The scores

| Column | What it counts |
|---|---|
| Accept | acceptance tests passed |
| tsc | whether `tsc --noEmit` passes |
| Lint | `@common-origin/eslint-plugin` findings, from the same config ([scoring/](scoring/eslint.config.mjs)) in both arms. `error` means ESLint couldn't check the files |
| System % | JSX elements from the design system, as a share of all JSX elements in the files the session changed |
| Styled, Inline style | styling done by hand: `styled`/`css` templates and rule blocks in new stylesheets, and `style` props. `score.json` also counts a stylesheet's raw colours and px values | <!-- verify-docs-ignore: written by run.mjs -->
| Axe | axe violations, counted as nodes, on the page in the states the spec records. "(n not run)" means n of those states were never reached, so they weren't scanned |
| Read | what the session opened: `components` (the manifest), `tokens`, `skill`, and `eslint` if it ran the linter |
| Turns, Cost, Min | from the session's own result |

A missing page, or one that doesn't build, scores 0 on acceptance with no axe count. `score.json` in each run's folder has the detail: failed tests, lint rules, components used, and whether the session changed the fixture's data files. The transcript, the diff and the tool output sit beside it. <!-- verify-docs-ignore: written by run.mjs -->

## Adding a task

Add a folder under `tasks/` with the three parts above, then run `node evals/run.mjs --reference --tasks <name>` until its reference passes every test. The data a task needs goes in `fixture/src/data/`, read through `fixture/src/data/storage.ts`, so the spec can seed it and read what the page saved.
