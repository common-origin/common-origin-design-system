import type { RefObject } from 'react'
import { useIsomorphicLayoutEffect } from './useFloatingLayer'
import { reducedMotionSelector } from './styleUtils'

/**
 * Carries a data-co-motion="reduced" region into a portal (#226). An overlay rendered into
 * document.body has left the region it was opened from, so neither the reducedMotion styles nor
 * the tokens.css block can reach it. Render a hidden element with `anchorRef` where the overlay
 * is used; before paint, each target gets data-co-motion="reduced" when the anchor is inside a
 * region, and loses it when it isn't. The attribute is set directly so it needs no re-render.
 */
export function useRegionMotion(anchorRef: RefObject<HTMLElement | null>, targets: RefObject<HTMLElement | null>[]) {
  // No dependency list: the targets mount and unmount with the overlay, so check every commit
  useIsomorphicLayoutEffect(() => {
    const reduced = Boolean(anchorRef.current?.closest(reducedMotionSelector))
    for (const target of targets) {
      if (reduced) target.current?.setAttribute('data-co-motion', 'reduced')
      else target.current?.removeAttribute('data-co-motion')
    }
  })
}
