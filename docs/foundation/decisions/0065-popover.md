# 0065. Popover is a non-modal disclosure, and the AI label can open an explanation in one

- **Status:** Accepted
- **Date:** 2026-12-20
- **Decided by:** Ollie (owner): a general Popover, and the `explanation` API (points 1 and 4). The rest follows the brief in the issue.
- **Principles:** P2, P4, P5, P6
- **Builds on:** [0046](0046-agent-proposals-and-suggestions.md) (the AI label on the agent's output), [0051](0051-row-heights-and-dense-targets.md) (24px pointer targets)
- **Issue:** [#414](https://github.com/common-origin/common-origin-design-system/issues/414), part of [#22](https://github.com/common-origin/common-origin-design-system/issues/22)

## Context

[0046](0046-agent-proposals-and-suggestions.md) puts the AI label on the agent's output, and `AILabel` was an icon and a fixed label only. Nothing told the user what the agent did or why. Carbon for AI's label opens an explainability popover. The system had Tooltip (a hint on hover, which can't hold anything a user needs) and Menu (actions), but nothing that shows a panel of content from a button and lets focus into it.

## Decision

1. **A general `Popover` molecule.** A button opens a panel of content beside it. It's a non-modal disclosure: the trigger has `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`, and the panel is `role="dialog"` without `aria-modal`, named by its trigger or a `label`.
2. **Focus.** Opening from the trigger moves focus to the panel. The panel follows its trigger in the DOM, so Tab goes through its content and on to the page; focus leaving the trigger and panel closes it. Escape closes it and returns focus to the trigger. A press outside closes it and leaves focus where the press put it, returning it to the trigger only if it would otherwise be lost. Scrolling or resizing closes it, as Menu does, since its trigger moves.
3. **Look and motion (P5, P6).** Menu's panel: `surface.overlay`, the decorative border, `elevation.floating`, `radius.md`, in the top layer. It sizes to its content up to `size.overlay.sm` and the viewport, scrolling inside when its content is taller, with `space.inset.md` padding and the `small` text style. It drops in over `motion.duration.fast` and only fades under reduced motion. No new tokens. <!-- verify-docs-ignore: token names, not files -->
4. **The AI label can open an explanation.** `AILabel` takes `explanation?: ReactNode`, written by the product. With one, the label is a button that opens it in a Popover; without one, it stays plain text. The button looks like the label at rest, underlines on hover as a link does, shows the focus ring, and its hit area is at least `size.pointerTarget` at either size (0051). The label's wording stays fixed (0046).
5. **AILabel is a molecule.** It now composes Popover, so it moves from `atoms/` to `molecules/`. Its export and props are unchanged.

## Consequences

- Products can explain an agent's change without building their own disclosure, and can use Popover for other explanations.
- A trigger with a Popover shouldn't sit inside a `<p>`: the panel is a `<div>`.
- Popover has no arrow and no close button: Escape, a press outside and Tab close it, as with Menu. A product that needs a close button can put one in the content.
