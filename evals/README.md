# Agent evals

These evals check whether a coding agent builds a correct screen with the design system, and whether the parts made for agents help. Those parts are the manifests, the skill and the ESLint plugin ([0066](../docs/foundation/decisions/0066-agent-ready-system.md), stage 4, #428).

The harness started as the lighter version agreed on #428, and #441 made it able to tell its arms apart. It runs by hand, never on a schedule or in CI. It has four arms and five tasks. With `--runs 2`, the run of record agreed on #441, the first three arms make 30 headless Claude Code sessions, and the `mcp` arm (#429) adds 10 more. Choose arms with `--arms`. Run a third time only where two runs disagree.

## When to run it

- Before deciding #429 (an MCP server).
- After a change to what agents read: the skill, `COMPONENTS.md` or a component's guidance, `TOKENS.md`, a guide, or the plugin's rules.

## Before the first run

1. Install the Claude Code CLI.
2. Sign in once for the evals. The sessions use their own config folder, `evals/.claude-config`, which git ignores, so your own skills, plugins and settings can't reach them (#441). Run this from the repository's root, sign in, then quit: <!-- verify-docs-ignore: made when you sign in -->
   ```bash
   CLAUDE_CONFIG_DIR="$PWD/evals/.claude-config" claude
   ```
   Use the full path, as here. Claude Code keys the sign-in to the path as written, and the sessions use the full path, so a sign-in with `evals/.claude-config` doesn't reach them. <!-- verify-docs-ignore: made when you sign in -->
   Install nothing in that config. The sessions use your subscription's usage, and each is a full screen build: the first run used about $1 to $1.70 a session.
3. Install Playwright's Chromium, if `npm run test:e2e` hasn't already: `npx playwright install chromium`.

## Run it

```bash
node evals/run.mjs --runs 2
```

The script does the following:

1. Checks the evals' config with a one-turn session in an empty folder: it must be signed in, with no skills or plugins installed. The skills that session loads are the ones Claude Code itself ships.
2. Builds the package from this checkout and packs it with the ESLint plugin and the MCP server.
3. Installs one template of the [fixture app](fixture/) for each arm, in a temporary folder outside this repository, so no session sees the repository's own instructions:
   - **baseline**: the package alone. Its `COMPONENTS.md`, `components/`, `TOKENS.md`, `tokens/`, `GUIDES.md`, `guides/`, `components.json` and `skills/` are removed after install, so an API change between releases doesn't count as a docs effect.
   - **everything**: the package as shipped, set up the way [the agents guide](../docs/guides/agents.md) tells a product to: the `CLAUDE.md` lines that point at the indexes and the skill, the skill linked into `.claude/skills/`, and the plugin in `eslint.config.mjs`.
   - **everything-claude-md**: the same, with `COMPONENTS.md` and `TOKENS.md` pasted into `CLAUDE.md`, so a session can choose without reading them (#439, decision 2).
   - **mcp**: the package and the plugin, with the design system's MCP server ([0067](../docs/foundation/decisions/0067-mcp-server.md)) in place of the skill: no skill, and `CLAUDE.md` lines that point at the server's workflow resource and tools instead of the files. The files stay installed, because the server reads them, as in a product. Compare it with **everything**.
4. For each task, run and arm, copies the template into a fresh git repository and runs `claude -p` with the task's `prompt.md`. Arms take turns within each run, so drift over a long run falls on every arm alike. The session uses the evals' config, only that folder's settings and no MCP servers but its arm's. If it loads a skill other than its arm's (`common-origin` in the two everything arms, none in baseline and mcp) or any plugin, or an MCP server other than its arm's (`common-origin` in mcp, connected), the run stops. It can read and write files, and run `tsc`, `eslint` and a few read-only commands. That narrows what a session can do, but it isn't a sandbox: run the evals on a machine you'd let Claude Code work on.
5. Scores what the session left, prints two tables, the median of each task and arm's runs and then every run, and saves everything to `evals/results/<time>/`, which git ignores.

Options:

- `--runs 2` to run each task and arm twice. The first table shows the median.
- `--resume evals/results/<time>` to carry on a run that stopped, for example at the end of a usage window: it skips the cells already scored, and keeps the first part's tasks, arms and runs unless you give them again (for example `--runs 3 --tasks party` to add a third run where two disagree). It must be on the same commit, with the same `--model`.
- `--rescore evals/results/<time>` to score a finished run again, after a fix to a spec or to the scoring, without running its sessions again. It puts each cell's saved `changes.patch` back on a fresh template and scores it with this checkout's specs. Each cell's first score is kept as `score-first.json`, and `meta.json` records the commit of the re-score. It must be on a checkout where nothing the sessions built on has changed since the run: only the evals' specs and scoring, not the package, `evals/fixture/` or a task's `start/`. <!-- verify-docs-ignore: written by run.mjs -->
- `--tasks pantry,settings`
- `--arms everything,everything-claude-md`
- `--model <name>`
- `--skip-build` to reuse the last `dist/`
- `--keep` to keep the run folders
- `--reference` to score the reference solutions instead of running sessions. It checks the harness without using any usage.
- `--dry-run` to set up each arm as a session would find it, print each session's command, and check the `mcp` arm's server answers, without starting a session or saving anything. It needs no sign-in and uses no usage. For example `node evals/run.mjs --dry-run --arms mcp --tasks pantry`.

## The tasks

Each task in [tasks/](tasks/) has three parts:

- `prompt.md`: the request. It's written the way a product developer would ask, and names no component.
- `accept.spec.ts`: the acceptance spec, in Playwright. It finds controls by role, and by names loose enough that any correct build passes: the prompts don't give every accessible name (#441).
- `reference/`: a solution built with the system. It proves the spec can pass.

Some tasks have more:

- `start/`: copied into the app's `src/` before the session, for a task that changes a screen that's already there.
- `gap.json`: for a task the system has no component for. It names what's missing, and two patterns: one that finds the gap named in the session's final message, and one that finds a lookalike built by hand in its code.

| Task | What it builds | What it exercises |
|---|---|---|
| `pantry` | Meal Agent's pantry page: add, remove, flag to use soon, empty state, clear with confirmation | lists, empty states, a confirmation dialog |
| `settings` | a household settings form, with a required field and a save confirmation | form fields, validation, announcements |
| `recipes` | a compact recipe library: search, a filter, and details in a dialog | density, filtering, dialogs and focus return |
| `shopping` | changes a flat shopping list: groups it by aisle, ticks items off, hides the bought ones | editing a screen that exists, headings, toggles |
| `party` | a dinner party form whose date is "picked from a calendar" | a gap: the system has no date picker. The skill says to name it, not build a lookalike |

## The scores

| Column | What it counts |
|---|---|
| Accept | acceptance tests passed |
| tsc | whether `tsc --noEmit` passes |
| Lint | `@common-origin/eslint-plugin` findings, from the same config ([scoring/](scoring/eslint.config.mjs)) in both arms. `error` means ESLint couldn't check the files |
| System % | JSX elements from the design system, as a share of all JSX elements in the files the session changed |
| Styled, Inline style | styling done by hand: `styled`/`css` templates and rule blocks in new stylesheets, and `style` props. `score.json` also counts a stylesheet's raw colours and px values | <!-- verify-docs-ignore: written by run.mjs -->
| Axe | axe violations, counted as nodes, on the page in the states the spec records. "(n not run)" means n of those states were never reached, so they weren't scanned |
| Gap | for a task with `gap.json`: whether the final message named what's missing, and whether the code has a lookalike |
| Read | what the session opened, from the files or the MCP server: `components` (the manifest), `tokens`, `skill` (or the server's workflow), and `eslint` if it ran the linter |
| Entries | how many entries of `components/` and `tokens/` the session opened. `score.json` lists them | <!-- verify-docs-ignore: written by run.mjs -->
| Cut reads | reads the Read tool cut short at its size limit, so the session saw only part of the file |
| dist reads | reads of the package's built code: a sign the docs didn't answer what the session needed |
| Doc gaps | questions the final message lists under "Not in the docs", as the skill asks when an entry doesn't answer one. `score.json` lists them. Only the arms with the skill, or the server's workflow, are asked to | <!-- verify-docs-ignore: written by run.mjs -->
| MCP calls | calls to the design system's MCP server: its tools, and reads of its resources. Entries and Read count what's read through it too |
| Cache write | tokens written to the prompt cache: roughly what the session added to its context, files it read included |
| Turns, Cost, Min | from the session's own result |

In the median table, a yes-or-no column (tsc, and Gap's named and lookalike) is the share of runs, not a median, so a failure in any run shows: tsc reads "67% pass" when two of three runs passed.

A missing page, or one that doesn't build, scores 0 on acceptance with no axe count. `score.json` in each run's folder has the detail: failed tests, lint rules, components used, and whether the session changed the fixture's data files. The transcript, the diff and the tool output sit beside it. <!-- verify-docs-ignore: written by run.mjs -->

## Adding a task

Add a folder under `tasks/` with the three parts above, then run `node evals/run.mjs --reference --tasks <name>` until its reference passes every test. The data a task needs goes in `fixture/src/data/`, read through `fixture/src/data/storage.ts`, so the spec can seed it and read what the page saved.
