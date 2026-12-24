import { createContext, createElement, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

interface Entry {
  /** The open overlay this one is rendered inside, if any */
  parent: Entry | null
}

/** The open overlays that take the keyboard (Modal, Sheet, ActionSheet), in the order they registered */
const open: Entry[] = []

/** The overlay that encloses what renders below it, so a nested overlay knows its parent */
const OverlayContext = createContext<Entry | null>(null)

function isInside(entry: Entry, ancestor: Entry) {
  for (let p = entry.parent; p; p = p.parent) if (p === ancestor) return true
  return false
}

/**
 * The overlay that has the keyboard: an open one with no open overlay inside it, the last
 * registered if there are several. Nesting counts before order, because an overlay inside another
 * registers first when both open in the same render (React runs a child's effects first).
 */
function top(): Entry | undefined {
  for (let i = open.length - 1; i >= 0; i--) {
    const entry = open[i]
    if (!open.some(other => other !== entry && isInside(other, entry))) return entry
  }
  return undefined
}

/**
 * Registers an overlay while it's open. Overlays listen for Escape and Tab on the document (#452),
 * so with one opened over another only the top one may act on a key: otherwise the one below
 * would close too, or pull focus back to itself. Render the overlay's content inside
 * `<OverlayScope overlay={overlay}>`, so overlays rendered inside it are known to be above it.
 */
export function useOverlayStack(isOpen: boolean) {
  const parent = useContext(OverlayContext)
  // An overlay doesn't move to another parent while it's mounted, so the first one is kept
  const [overlay] = useState<Entry>(() => ({ parent }))
  useEffect(() => {
    if (!isOpen) return undefined
    open.push(overlay)
    return () => {
      const index = open.lastIndexOf(overlay)
      if (index !== -1) open.splice(index, 1)
    }
  }, [isOpen, overlay])
  const isTopOverlay = useCallback(() => top() === overlay, [overlay])
  return { isTopOverlay, overlay }
}

/** Marks what renders inside it as inside this overlay */
export function OverlayScope({ overlay, children }: { overlay: Entry; children: ReactNode }) {
  return createElement(OverlayContext.Provider, { value: overlay }, children)
}
