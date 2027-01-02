# 0071. Supported browsers are a fixed minimum, where everything works

- **Status:** Accepted
- **Date:** 2027-01-02
- **Decided by:** Ollie (owner)
- **Principles:** P2, P7, P8
- **Issue:** [#493](https://github.com/common-origin/common-origin-design-system/issues/493), part of [#490](https://github.com/common-origin/common-origin-design-system/issues/490)

## Context

Nothing said which browsers the system supports, beyond "all modern browsers" in a few component docs. A product couldn't tell its users, and we couldn't tell whether a new CSS feature was safe to use.

The package's JavaScript is compiled to ES5, so CSS and browser APIs set the limit:

| Feature | Used for | Chrome, Edge | Firefox | Safari | Without it |
|---|---|---|---|---|---|
| `color-mix()` | Hover and pressed fills, and the scrim | 111 | 113 | 16.2 | The fill is dropped: a primary button's label loses its background on hover, and dialogs have no scrim |
| Popover API | Menus, popovers and tooltips above everything | 114 | 125 | 17 | Fixed positioning, which we don't test |
| `:has()` | The pressed state of an interactive Box | 105 | 121 | 15.4 | No pressed state there |
| Container query units | Two close Slider thumbs | 105 | 110 | 16 | A written fallback |

## Decision

1. **The minimum is Chrome and Edge 114, Firefox 125 and Safari 17**, on desktop and mobile. These are the first versions with every feature above.
2. **Supported means everything works**, and a bug there is ours to fix. Older browsers may work, but we don't test or fix them.
3. **The minimum is part of the contract (P7).** Raising it is a major version. So a component can use a newer feature only where it's an extra, and the component works and stays accessible without it.

## Alternatives considered

- **Chrome and Edge 111, Firefox 113, Safari 16.4**, close to what Next.js 16 supports by default. It adds about one point of global use, but menus, popovers and tooltips would rely on a fallback nobody tests.
- **A moving minimum, Baseline Widely available** (features every major browser has had for 30 months). Nothing to maintain, but support would narrow under a product without a release.

## Consequences

- The [browsers and dependencies guide](../../guides/requirements.md) states the minimum, for people and agents.
- The browser tests run in Chromium only. Firefox and Safari's engine aren't tested yet, so support there rests on published browser data.
