# Decisions

A record of significant decisions: what was decided, why, and what follows from it. Records are never edited to change their meaning. To change a decision, write a new record that supersedes the old one and update the old one's status.

| # | Decision | Status | Date |
|---|---|---|---|
| [0001](0001-record-decisions.md) | Record significant decisions | Accepted | 2026-09-25 |
| [0002](0002-button-variants.md) | Five Button variants; `emphasis` sits above `primary` | Accepted; `emphasis` renamed `accent` by 0016; radius amended by 0055 | 2026-09-25 |
| [0003](0003-use-of-blue.md) | Blue is for links, focus, and deliberate highlight | Accepted; open question resolved by 0016 | 2026-09-25 |
| [0004](0004-heading-weights.md) | System headings are weight 700; products may go heavier | Superseded by 0011 | 2026-09-25 |
| [0005](0005-motion.md) | Motion is part of the system; appearing elements animate in | Accepted; reduced-motion clause superseded by 0015 | 2026-09-25 |
| [0006](0006-page-background.md) | Page background is the `background.default` token | Accepted | 2026-09-25 |
| [0007](0007-sources-of-truth.md) | Which source answers which question | Accepted | 2026-09-25 |
| [0008](0008-framework-agnostic-components.md) | Components are framework-agnostic | Accepted | 2025-12-05 |
| [0009](0009-styling-architecture.md) | styled-components with tokens imported as values | Accepted; reading values superseded by 0041 | Recorded 2026-09-25 |
| [0010](0010-agentinput-working-ring.md) | AgentInput's working ring is a temporary exception | Accepted (temporary) | 2026-09-25 |
| [0011](0011-heading-weights-follow-tokens.md) | System headings follow the typography tokens; products may go heavier | Accepted; amended by 0050 | 2026-09-25 |
| [0012](0012-shadows-use-black.md) | Shadows may use pure black | Accepted | 2026-09-26 |
| [0013](0013-z-index-layers.md) | Z-index uses semantic layers paired with elevation | Accepted | 2026-09-26 |
| [0014](0014-token-tiers.md) | Token tiers: semantic by default, component tokens for departures and families | Accepted; rule 4 has an interim exception (0036) | 2026-09-26 |
| [0015](0015-reduced-motion.md) | Every motion respects reduced motion; overlays and dismissed alerts animate out | Accepted | 2026-09-27 |
| [0016](0016-accent-selection-and-chip-types.md) | Accent is the blue level above primary; selection is light blue; chips are static, filter or input | Accepted; chip types amended by 0046; chip radius amended by 0055 | 2026-10-01 |
| [0017](0017-token-pipeline-dtcg-style-dictionary-5.md) | Token source moves to DTCG on Style Dictionary 5; `--co-` CSS variables are published | Accepted; step order amended by 0023, CSS variable names by 0024 | 2026-10-01 |
| [0018](0018-indicators-and-labels.md) | Badge is a count or dot; StatusLabel conveys status; CategoryLabel colour-codes categories; one 20/24/32px size scale | Accepted; amended by 0045 | 2026-10-01 |
| [0019](0019-alert-and-inline-alert.md) | Alert is the block alert (outlined or borderless); InlineAlert is the small inline message | Accepted | 2026-10-01 |
| [0020](0020-tabbar-single-variant.md) | TabBar has one variant, underline, with the light-blue selected treatment; `default` and `pills` are deprecated | Accepted | 2026-10-01 |
| [0021](0021-alert-action-below-content.md) | Alert's action follows the content, left-aligned with it; the dismiss button stays top right | Accepted | 2026-10-03 |
| [0022](0022-no-component-spacing-tokens.md) | No component spacing tokens; every new token needs the owner's sign-off with a reason | Accepted | 2026-10-05 |
| [0023](0023-upgrade-before-dtcg.md) | Upgrade to Style Dictionary 5 before converting the token source to DTCG | Accepted | 2026-10-06 |
| [0024](0024-css-variable-names-keep-tier.md) | Published CSS variable names keep their tier: `--co-semantic-color-text-default` | Accepted | 2026-10-06 |
| [0025](0025-control-borders-meet-3-to-1.md) | Resting control borders meet 3:1 with `color.border.control`; `border.default` and `border.subtle` are for dividers | Accepted | 2026-10-08 |
| [0026](0026-slider-track-stays-light.md) | Slider's unfilled track stays light on `background.progressTrack`; a disabled slider uses `icon.disabled` | Accepted | 2026-10-08 |
| [0027](0027-iconbutton-follows-button.md) | IconButton uses Button's colours and motion in every variant and state; its own colour tokens are deprecated | Accepted | 2026-10-08 |
| [0028](0028-icons-decorative-by-default.md) | Icons are decorative by default; a meaningful icon gets a human-readable `aria-label`; no internal icon names are announced | Accepted | 2026-10-09 |
| [0029](0029-accent-emphasis-audit.md) | Accent and emphasis audit: emphasis is stronger than default, focus is grey and selection light blue, one focus ring, Badge `accent`, Tag keeps `default` and `emphasis` | Accepted; amended by 0048 | 2026-10-10 |
| [0030](0030-row-interaction-states.md) | Rows and items share one interaction pattern: the naked Button ladder, the 0016 selected ladder, one shared helper | Accepted | 2026-10-11 |
| [0031](0031-semantic-token-grammar.md) | Semantic tokens follow one grammar: `{category}.{property}.{role-emphasis-state}`; surfaces and fills split; a 100-based spacing scale; `color.data` reserved; domain tokens move to the component tier | Accepted; motion details settled by 0037; emphasis narrowed by 0048 | 2026-10-11 |
| [0032](0032-token-modes.md) | Density and motion are token modes scoped to an element (`data-co-density`, `data-co-motion`); amends P9 | Accepted | 2026-10-11 |
| [0033](0033-token-descriptions.md) | Token descriptions say when to use a token in one sentence; deprecation, replacement and pairings are fields; base tokens are described per group; descriptions reach the types, a generated `TOKENS.md` and the docs site <!-- verify-docs-ignore: planned generated file --> | Accepted | 2026-10-11 |
| [0034](0034-control-heights.md) | Controls take their height from `size.control` (32 / 40 / 48px) as a min-height and centre their content; chips stay on the label scale; density shifts the scale by 8px | Accepted; chips amended by 0035 | 2026-10-11 |
| [0035](0035-chips-have-one-size.md) | Chips have one size, 24px (`size.label.medium`); the chip `size` prop is deprecated and ignored | Accepted | 2026-10-12 |
| [0036](0036-domain-tokens-interim-base-references.md) | Domain component tokens moved out of the semantic tier may reference base values where no semantic token fits, listed by path; interim, resolved by #224 | Resolved (#224) | 2026-10-13 |
| [0037](0037-motion-tokens.md) | Motion tokens: `duration.instant`, purpose-named easing (`standard`, `decelerate`, `accelerate`), `distance.sm`, `transition.feedback/focus/press`; exits accelerate; no `transition: all`; a fuller motion system later (#227) | Accepted | 2026-10-13 |
| [0038](0038-forced-colors.md) | Forced colours: system-colour edges and states scoped to `@media (forced-colors: active)`; `Highlight` for selected and checked; `forced-color-adjust: none` only on fills that carry state; Playwright checks | Accepted | 2026-10-13 |
| [0039](0039-target-size.md) | Pointer targets are at least 24 × 24px; a control smaller to look at extends its hit area with a pseudo-element (the chip close button) | Accepted | 2026-10-13 |
| [0040](0040-own-oklch-palette.md) | Our own palette: a 12-step pure-grey ramp (`gray.100`–`1200`, each step with a job) with alpha twins, defined in OKLCH; Spectrum and Bootstrap are no longer sources; hues follow in #233 | Accepted; amended by 0044 and 0048 | 2026-10-14 |
| [0041](0041-components-read-css-variables.md) | Components read tokens as CSS variables with resolved fallbacks (a minor release); styled-components stays; zero-runtime deferred | Accepted | 2026-10-14 |
| [0042](0042-package-build.md) | Package build: per-module `.mjs` ESM with .d.mts types, `sideEffects`, pure styled calls, and a Node ESM fix for styled-components; Rollup stays; ships in a 2.x minor | Accepted | 2026-10-17 |
| [0043](0043-data-colours.md) | Colour by meaning: six role hues (accent, success, warning, serious, danger, AI) plus neutral mean the same everywhere; four display hues with no meaning for categories and chart categories; never colour alone; amends 0003 and 0010 | Accepted | 2026-10-18 |
| [0044](0044-hue-ramps.md) | Hue ramps: each step matches the grey step's contrast with white, full chroma on 800–1100, named by role (`accent`, `success`, `warning`, `serious`, `danger`, `ai`) and display hue (`olive`, `periwinkle`, `rose`, `magenta`), per-step alpha twins; amends 0040 | Accepted | 2026-10-18 |
| [0045](0045-status-indication.md) | Status indication: ten statuses with one meaning, role and shape each; outline icons on the shapes, shape indicators (12px minimum) for the six coloured statuses; always a visible label; Badge means new or unread in accent; signs are text; amends 0018 | Accepted | 2026-10-18 |
| [0046](0046-agent-proposals-and-suggestions.md) | Agent proposals: review first when the change edits the user's content or several items, otherwise apply with Undo; a review bar above the input (Accept, Discard, Undo); AI marker on proposed content; no Undo timer; suggestions are a Suggestion chip that fills the input; AgentInput renders both from data; amends 0016 | Accepted; amended by 0047 | 2026-10-22 |
| [0047](0047-agent-proposal-ids.md) | A proposal carries a required `id`; a replacement of an open proposal is announced as "Proposal updated."; summaries say what changed; amends 0046 | Accepted | 2026-10-22 |
| [0048](0048-emphasis-leaves-the-colour-tokens.md) | Emphasis leaves the colour tokens: text has two levels (`gray.1200`, `gray.1100`) and emphasis is weight; the strong solid fill is `gray.1200` with white-overlay hover (8%) and pressed (12%); `border.emphasis` is an alias of the divider border; emphasis names only the strong fill; amends 0029, 0031 and 0040 | Accepted; amended by 0049 | 2026-10-23 |
| [0049](0049-where-white-lives.md) | Where white lives: `base.color.white` sits off the ramps for raised surfaces; inverse text and icons are `gray.100`; nothing above the base tier references `neutral.000`; amends 0048 | Accepted | 2026-10-25 |
| [0050](0050-headings-are-semibold.md) | Headings are semibold: `h1`–`h6` at 600, `display` stays 700; amends 0011 | Accepted | 2026-11-07 |
| [0051](0051-row-heights-and-dense-targets.md) | Rows follow density on a `size.row` scale (`sm` 24/32/40, `md` 40/48/56, `lg` 64/72/80px) with padding from `space.inset`, and dense targets may be 24px on every pointer, touch included; inputs share one height; amends 0032 | Accepted | 2026-11-07 |
| [0052](0052-organisms-tier.md) | An organisms tier: `src/components/organisms/` for components that compose molecules into a region of a product's UI; SidebarNav is the first; nothing moves now | Accepted; docs-site grouping amended by 0057 | 2026-11-08 |
| [0053](0053-sidebarnav-glide.md) | SidebarNav's hover highlight glides between rows with `duration.fast`, in the row colours, following keyboard focus; jumps under reduced motion; amends 0030 for SidebarNav only | Accepted | 2026-11-08 |
| [0054](0054-dark-mode-theme-mode.md) | Dark mode is a `theme` token mode; each ramp step keeps its role in dark, and the dark context overrides base values; the docs site is the first consumer; amends 0032 rule 8 | Accepted | 2026-11-08 |
| [0055](0055-control-radius.md) | Controls, rows and tabs have 8px corners (`radius.md`); small non-control elements, buttons inside fields and the Checkbox box stay at 4px; containers nest around controls (Alert `lg`, overlays share `component.overlay.borderRadius`); chips are fully round; amends 0002, 0016 and 0020 | Accepted | 2026-11-08 | <!-- verify-docs-ignore: token names, not files -->
| [0056](0056-one-set-of-colour-rules.md) | One set of colour rules for every theme: themes supply inputs (ramp, scrim, shadow strength) and rules derive solid fills, surfaces, inks and translucent fills, so semantic tokens read the same paths in light and dark; amends 0048, 0049 and 0054 | Accepted | 2026-11-08 |
| [0057](0057-docs-groups-by-purpose.md) | The docs site groups components by purpose in nine groups (Actions, Inputs, Navigation, Feedback, Overlays, Labels, Data display, Content, Layout); a component goes in the group for its job; the tier stays as metadata; source folders don't change; amends 0052 | Accepted | 2026-11-09 |
| [0058](0058-lucide-icon-source.md) | Lucide is the source of the system's general icons: a pinned dev dependency, curated on demand, used as drawn with the line scaling with the icon; the status icons and filled carets stay our own, redrawn in Lucide's style, and so does the solid AI sparkle (amended 2026-11-15); drawings and metadata are stored apart so `Icon` loads drawings only (amended 2026-11-16); `iconsData` is frozen and deprecated, and a new export carries the new format | Accepted | 2026-11-15 |
| [0059](0059-sidebarnav-rows-use-control-height.md) | SidebarNav's rows, its toggles and WorkspaceSwitcher's trigger use `semantic.size.control.md` (32/40/48px across the densities), with 16px icons; other dense rows keep `size.row.sm`; amends 0051 | Accepted | 2026-11-21 |
| [0060](0060-sidebarnav-density-interim.md) | Interim: SidebarNav's item and switcher text and its icon-to-label gap follow density through three component tokens that density overrides directly (a 0022 exception for the gap); right padding `semantic.space.inset.md`; the rail is the row height plus padding (48/56/64px), deprecating the rail token; amends 0032 and 0022 until #401–#403 | Superseded by 0063 | 2026-11-22 |
| [0061](0061-two-densities-one-height-scale.md) | Density has two contexts, `compact` and `default`; one height scale, `size.control`, with a step for each job (rows included, `size.row` removed); vertical padding never makes a single-line element taller than its step; Checkbox and radio rows are `control.sm`; the icon-to-label gap is `space.200`; TransactionListItem and DateGroup are removed; all in 4.0; amends 0032, 0034, 0051, 0059 and 0060 | Accepted | 2026-12-20 | <!-- verify-docs-ignore: token names, not files -->
| [0062](0062-text-styles-are-atoms.md) | Text styles are atoms: components use them unchanged, and a departure needs a decision; a label family (`labelSmall`, `labelMedium`, `labelLarge`, all medium weight) replaces the semibold `label`; a `code` style; a style carries its tracking and case through `textStyle()`; text doesn't follow density; all in 4.0; amends 0014, 0018, 0032 and 0060 | Accepted | 2026-12-20 | <!-- verify-docs-ignore: token names, not files -->
| [0063](0063-density-changes-semantic-tokens-only.md) | Density changes semantic tokens only (`size.control`, `space.inset`); a component never takes a density override, and a gap is a new semantic token; retires 0060's SidebarNav exception; amends 0032 | Accepted | 2026-12-20 | <!-- verify-docs-ignore: token names, not files -->
| [0064](0064-reduced-motion-mode.md) | Reduced motion is a mode: `data-co-motion="reduced"` or the user's setting; components keep their own fallbacks through `reducedMotion`, `motion.distance` is 0, durations don't change, and nothing switches motion back on; amends 0032 | Accepted | 2026-12-20 |
| [0065](0065-popover.md) | Popover is a non-modal disclosure (`role="dialog"`, focus moves in, Escape returns it) on Menu's panel; `AILabel` takes an `explanation` the product writes and becomes a button that opens it; AILabel moves to molecules | Accepted | 2026-12-20 |
| [0066](0066-agent-ready-system.md) | Agents learn the system from generated files, a skill shipped in the package and an ESLint plugin of its own, and evals prove it: a component manifest first (with required when-to-use, when-not-to and related fields), then the skill, the plugin and evals; an MCP server only if the evals show the need; an A2UI catalogue from the manifest for future A2UI products | Accepted; point 1.5 amended by 0067, point 2 by 0070 | 2026-12-23 | <!-- verify-docs-ignore: planned generated files -->
| [0067](0067-mcp-server.md) | An MCP server, `@common-origin/mcp`, serves the generated component and token files and the skill as tools, resources and a prompt; a third package run locally with `npx`; built to learn MCP for a design system, amending 0066's "only if the evals show the need" | Accepted | 2026-12-25 |
| [0068](0068-dense-end-is-a-kind-of-product.md) | The dense end of P9 is a kind of product, data-heavy tools and dashboards, not a named one; A2UI, parked, is no longer listed as a consumer | Accepted | 2026-12-25 |
| [0069](0069-type-drops-one-step-on-phones.md) | On screens narrower than 768px, `display` and `h1`–`h6` each drop one step on the type scale; body text and every other style keep their size; automatic through `tokens.css`, as a `screen` mode with no attribute; steps, never fluid sizes; all headings share one letter spacing, `-0.04em`, and `letterSpacing.tighter` is deprecated; amends 0032 and 0062 | Accepted | 2027-01-01 |
| [0070](0070-guides-have-one-source.md) | A guide is one Markdown file in `docs/guides/`, with values and live examples filled in by markers; the docs site and the package's `GUIDES.md` and `guides/` come from it; a change to code a guide describes is blocked until the guide is updated or a commit says why it's still right; amends 0066 | Accepted | 2027-01-02 |
| [0071](0071-supported-browsers.md) | Supported browsers are a fixed minimum where everything works: Chrome and Edge 114, Firefox 125 and Safari 17; raising it is a major version | Accepted | 2027-01-02 |

## Template

```markdown
# NNNN. Title

- **Status:** Proposed | Accepted | Superseded by NNNN
- **Date:** YYYY-MM-DD
- **Decided by:** name
- **Principles:** P1, P2…

## Context
What prompted the decision, including what was true before.

## Decision
What we decided, stated so it can be checked against the code.

## Consequences
What changes, what follow-up work exists, and what to watch for.
```
