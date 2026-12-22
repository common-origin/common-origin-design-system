import { useEffect, useLayoutEffect, type RefObject } from 'react'
// Placement needs resolved lengths, not CSS variables (decision 0041)
import tokenValues from '../styles/tokens.json'
import { laidOutElement, placeFloating, type FloatingAlign, type FloatingSide } from './floatingPosition'

export const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

// The Popover API puts a floating element in the top layer: above everything, Modal included,
// never clipped by a scroll container, with no z-index (#326). It's in every current browser;
// without it the element is still position: fixed, so it escapes overflow clipping.
const supportsPopover = () => typeof HTMLElement !== 'undefined' && 'showPopover' in HTMLElement.prototype

/** The trigger's width in px, set on the floating element when `matchAnchorWidth` is on */
export const ANCHOR_WIDTH_VAR = '--co-floating-anchor-width'

/**
 * The height in px between the trigger and the viewport's edge on the side the floating element
 * took, less the gap and margin. Set on every placement on the top or bottom side, so a floating
 * element's CSS can cap its height to fit and scroll inside.
 */
export const AVAILABLE_HEIGHT_VAR = '--co-floating-available-height'

const remToPx = (value: string) =>
  parseFloat(value) * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16)

interface FloatingLayerOptions {
  /** Whether the floating element is rendered */
  isPresent: boolean
  /** The floating element: `position: fixed`, placed with top and left */
  floatingRef: RefObject<HTMLElement | null>
  /** The `display: contents` wrapper around the trigger */
  anchorRef: RefObject<Element | null>
  side: FloatingSide
  align: FloatingAlign
  /**
   * Writes the trigger's width to `ANCHOR_WIDTH_VAR` on the floating element before each placement,
   * so its CSS can be at least as wide as the trigger
   */
  matchAnchorWidth?: boolean
  /**
   * Called when the trigger may have moved away from the floating element: the page or a container
   * scrolled (anything but the floating element itself), or the window resized
   */
  onDetach: () => void
}

/**
 * Shows a floating element (Tooltip, Menu) in the top layer beside its trigger, before the browser
 * paints, and places it again whenever its size changes. A gap of `space.100` separates it from the
 * trigger, and it keeps `space.200` from the viewport's edges.
 */
export function useFloatingLayer({
  isPresent,
  floatingRef,
  anchorRef,
  side,
  align,
  matchAnchorWidth = false,
  onDetach,
}: FloatingLayerOptions) {
  useIsomorphicLayoutEffect(() => {
    const floating = floatingRef.current
    if (!isPresent || !floating) return
    if (supportsPopover() && !floating.matches(':popover-open')) {
      floating.setAttribute('popover', 'manual')
      floating.showPopover()
    }
    const place = () => {
      const trigger = laidOutElement(anchorRef.current)
      if (!trigger) return
      const anchor = trigger.getBoundingClientRect()
      // Before measuring, since it can widen the floating element
      if (matchAnchorWidth) floating.style.setProperty(ANCHOR_WIDTH_VAR, `${anchor.width}px`)
      else floating.style.removeProperty(ANCHOR_WIDTH_VAR)
      const { width, height } = floating.getBoundingClientRect()
      const offset = remToPx(tokenValues.semantic.space[100])
      const margin = remToPx(tokenValues.semantic.space[200])
      const viewport = { width: window.innerWidth, height: window.innerHeight }
      const position = placeFloating({ anchor, floating: { width, height }, side, align, offset, viewport, margin })
      if (position.side === 'top' || position.side === 'bottom') {
        const room = position.side === 'top' ? anchor.top : viewport.height - anchor.bottom
        floating.style.setProperty(AVAILABLE_HEIGHT_VAR, `${Math.max(0, Math.floor(room - offset - margin))}px`)
      } else {
        floating.style.removeProperty(AVAILABLE_HEIGHT_VAR)
      }
      floating.style.top = `${position.top}px`
      floating.style.left = `${position.left}px`
      floating.dataset.side = position.side
    }
    place()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(place)
    observer.observe(floating)
    // Its width follows the trigger's, so a trigger that resizes while it's open places it again
    const trigger = matchAnchorWidth ? laidOutElement(anchorRef.current) : null
    if (trigger) observer.observe(trigger)
    return () => observer.disconnect()
  }, [isPresent, side, align, matchAnchorWidth, floatingRef, anchorRef])

  useEffect(() => {
    if (!isPresent) return
    const onScroll = (event: Event) => {
      if (event.target instanceof Node && floatingRef.current?.contains(event.target)) return
      onDetach()
    }
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onDetach)
    return () => {
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onDetach)
    }
  }, [isPresent, floatingRef, onDetach])
}
