import { useCallback, useEffect, useRef } from 'react'

/** The open overlays that take the keyboard (Modal, Sheet, ActionSheet), the last opened on top */
const stack: object[] = []

/**
 * Registers an overlay while it's open and returns a check for whether it's the top one. Overlays
 * listen for Escape and Tab on the document (#452), so with one opened over another only the top
 * one may act on a key: otherwise the one below would close too, or pull focus back to itself.
 */
export function useOverlayStack(isOpen: boolean): () => boolean {
  const token = useRef({})
  useEffect(() => {
    if (!isOpen) return undefined
    const entry = token.current
    stack.push(entry)
    return () => {
      const index = stack.lastIndexOf(entry)
      if (index !== -1) stack.splice(index, 1)
    }
  }, [isOpen])
  return useCallback(() => stack[stack.length - 1] === token.current, [])
}
