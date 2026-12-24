/**
 * Where focus goes back to when an overlay (Modal, Sheet, ActionSheet) closes (#459).
 *
 * Normally that's the element that had focus when it opened. If that element has gone from the
 * page by then (a "Clear" button whose list the dialog cleared), focus goes to its nearest
 * ancestor still on the page, so keyboard and screen-reader users stay where they were, then to
 * `<main>`. An ancestor that can't take focus is given `tabindex="-1"` until focus leaves it.
 */
export interface SavedFocus {
  element: HTMLElement | null
  /** The element's ancestors, nearest first, without `<body>` and `<html>` */
  ancestors: HTMLElement[]
}

/** Remember what has focus now, and the elements around it */
export function saveFocus(): SavedFocus {
  const active = typeof document === 'undefined' ? null : document.activeElement
  if (!(active instanceof HTMLElement) || active === document.body) return { element: null, ancestors: [] }
  const ancestors: HTMLElement[] = []
  for (let node = active.parentElement; node && node !== document.body && node !== document.documentElement; node = node.parentElement) {
    ancestors.push(node)
  }
  return { element: active, ancestors }
}

function focusForNow(element: HTMLElement) {
  if (!element.hasAttribute('tabindex')) {
    element.setAttribute('tabindex', '-1')
    element.addEventListener('blur', () => element.removeAttribute('tabindex'), { once: true })
  }
  element.focus({ preventScroll: true })
}

/** Put focus back where it was saved, or as near to it as the page still allows */
export function restoreFocus(saved: SavedFocus | null) {
  if (!saved || !saved.element) return
  const { element, ancestors } = saved
  if (element.isConnected) {
    element.focus()
    if (document.activeElement === element) return
  }
  const nearest = ancestors.find((ancestor) => ancestor.isConnected)
  if (nearest) return focusForNow(nearest)
  const main = document.querySelector('main')
  if (main instanceof HTMLElement) focusForNow(main)
}
