# 0069. Headings drop one step on phones, and share one letter spacing

- **Status:** Accepted
- **Date:** 2027-01-01
- **Decided by:** Ollie (owner)
- **Principles:** P2, P3, P4, P5, P7, P9
- **Amends:** [0032](0032-token-modes.md) (adds a `screen` mode, which follows a media query and has no attribute) and [0062](0062-text-styles-are-atoms.md) (the tracking each heading carries)
- **Issue:** [#484](https://github.com/common-origin/common-origin-design-system/issues/484), part of [#483](https://github.com/common-origin/common-origin-design-system/issues/483)

## Context

Every text style had one size at every screen width: `display` was 80px and `h1` 48px on a phone and on a wide desktop alike. Products worked around it by hand. The personal site set its own heading sizes in three components, each differently, which [0062](0062-text-styles-are-atoms.md) doesn't allow, and Meal Agent showed recipe titles at 48px on phones.

The owner wanted type on phones to be visibly smaller and tighter, one notch down the type scale, not scaled by a percentage. The [research](https://claude.ai/artifact/48HowhLrQAfYcBc3qGCUNx) looked at seven design systems, Apple's guidelines and live product pages:

- Stepping headings down is established: Polaris moves its largest headings one step down its own scale below 768px, and GOV.UK and NHS.UK both take 48px to 32px.
- Body text mostly holds. GOV.UK used to shrink it on phones and reversed that for accessibility. No page measured takes 16px to 14px.

Letter spacing was fixed: -2px for `display` and `h1`, -1px for `h2` to `h4`, and none for `h5` and `h6`. Fixed spacing gets proportionally tighter as text shrinks, so `h1` and `h4` looked cramped at their phone sizes. Separate phone values would have needed new tokens for each. On desktop, `h1` and `h4` were already tightened by about 4% of their size, and the personal site uses `-0.04em` in places of its own.

## Decision

1. **`display` and `h1`–`h6` each drop one step on the type scale on phones.** Weights don't change.

   | Style | Size / line height | On phones |
   |---|---|---|
   | `display` | 80 / 72 | 48 / 48 |
   | `h1` | 48 / 48 | 32 / 36 |
   | `h2` | 32 / 40 | 28 / 36 |
   | `h3` | 28 / 36 | 24 / 32 |
   | `h4` | 24 / 32 | 20 / 28 |
   | `h5` | 20 / 28 | 18 / 24 |
   | `h6` | 18 / 24 | 16 / 24 |

   Each takes the size and line height of the style below it. `h1`'s line height is one step tighter than that, because page titles often wrap on phones.
2. **Every other style keeps its size.** Body text stays at 16px: form fields read `body`, and iPhones zoom the page when a field smaller than that is tapped. `small` has nowhere to go without becoming `caption`.
3. **Phones are screens narrower than 768px** (`breakpoint.md`). The size follows the screen, not the container. Print keeps the default sizes.
4. **It's automatic.** The styles keep their names and change value in `tokens.css`, as the `screen` mode in `src/tokens/resolver.json`. There is no prop and no attribute, because nothing needs to choose (P4).
5. **Every heading shares one letter spacing, `-0.04em`.** `display` and `h1`–`h6` all use `letterSpacing.tight`, which is a share of the text's own size, so it follows the heading to its phone size and needs no phone value. Body text, labels and captions keep normal spacing, because small text is harder to read when it's tightened, and `overline` keeps its wide spacing. `letterSpacing.tighter` is deprecated and keeps its value. The DTCG format lists only `px` and `rem` for dimensions; `em` is a deliberate exception here, because no fixed unit can do this job.
6. **Steps, never fluid.** No percentage, `vw` or `clamp()` text sizes: every size is on the type scale, and sizes tied to the screen's width can stop text reaching 200% zoom (WCAG 1.4.4). Zooming a desktop page does bring in the phone sizes, which WCAG allows while 200% can still be reached, so no style may drop below two fifths of its size (browsers zoom to 500%).
7. **Components take the phone sizes unchanged.** Modal, ActionSheet and card titles, MoneyDisplay's large amounts and Avatar's large initials get smaller with the style they use.

## Consequences

- Headings change on phones in every product that loads `tokens.css`, with no code change. No name or prop changes, so it's a minor version, called out in the release notes (P7).
- Headings change slightly on desktop too, with or without `tokens.css`: `display` is visibly tighter (-2px to -3.2px), `h5` and `h6` are tightened for the first time (by 0.8px and 0.7px), and `h1`–`h4` move by less than a third of a pixel. Products that use `letterSpacing.tight` in their own CSS see it change too.
- A product that doesn't load `tokens.css` keeps the desktop sizes everywhere, as with the other modes.
- `h1` and `h2` are close on phones, at 32px and 28px, because the scale's steps are uneven. Check the hierarchy on real pages when products adopt it ([#486](https://github.com/common-origin/common-origin-design-system/issues/486)).
- `display` is for short titles: at 48px, a word of about 12 letters or more can still be wider than a 320px screen.
- `src/tokens/modes.test.ts` checks the sizes, the single step and the zoom limit, and `e2e/type-sizes.spec.ts` checks them in a browser.
