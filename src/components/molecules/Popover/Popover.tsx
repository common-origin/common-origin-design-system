import React, { useCallback, useEffect, useId, useRef, useState } from 'react'
import styled, { css, keyframes } from 'styled-components'
import tokens from '../../../lib/cssTokens'
import { exitAnimation, forcedColorsEdge, reducedMotion } from '../../../lib/styleUtils'
import { usePresence } from '../../../lib/usePresence'
import { laidOutElement, type FloatingAlign, type FloatingSide } from '../../../lib/floatingPosition'
import { AVAILABLE_HEIGHT_VAR, useFloatingLayer, useIsomorphicLayoutEffect } from '../../../lib/useFloatingLayer'

const { semantic } = tokens
const { space, color, motion, radius, size, elevation, border, typography } = semantic

export type PopoverSide = FloatingSide
export type PopoverAlign = FloatingAlign

export interface PopoverProps {
  /**
   * The button that opens the popover, such as a Button. Popover gives it `aria-haspopup`,
   * `aria-expanded` and `aria-controls`, and the popover takes its name from it unless `label` is set.
   */
  trigger: React.ReactElement
  /** The popover's content: text, and links or buttons if it needs them */
  children: React.ReactNode
  /** A name for the popover, when the trigger's own name doesn't describe it */
  label?: string
  /** Whether the popover is open (controlled). Use with `onOpenChange`. */
  open?: boolean
  /**
   * Whether the popover starts open (uncontrolled).
   * @default false
   */
  defaultOpen?: boolean
  /** Called when the popover opens or closes */
  onOpenChange?: (open: boolean) => void
  /**
   * The side of the trigger it opens on. It flips when there's no room.
   * @default 'bottom'
   */
  side?: PopoverSide
  /**
   * Where it lines up along the trigger's edge.
   * @default 'start'
   */
  align?: PopoverAlign
  /** Test identifier for the popover */
  'data-testid'?: string
}

const enter = keyframes`
  from {
    opacity: 0;
    transform: translateY(calc(-1 * ${motion.distance.sm}));
  }
`

const fade = keyframes`
  from { opacity: 0; }
`

// Menu's panel (P5): the raised surface with a decorative outline and floating elevation, dropping
// in over duration.fast (0037); under reduced motion it only fades (0015, 0064)
const Panel = styled.div.withConfig({
  shouldForwardProp: (prop) => !prop.startsWith('$'),
})<{ $exiting: boolean }>`
  position: fixed;
  inset: auto;
  top: 0;
  left: 0;
  margin: 0;
  box-sizing: border-box;
  width: max-content;
  /* The small overlay width, and never wider than the viewport less its margins */
  max-width: min(${size.overlay.sm}, calc(100vw - 2 * ${space[200]}));
  /* Never taller than the room beside the trigger, or the viewport: long content or a zoomed page
     scrolls inside it, since scrolling the page closes it */
  max-height: min(calc(100vh - 2 * ${space[200]}), var(${AVAILABLE_HEIGHT_VAR}, 100vh));
  overflow-y: auto;
  padding: ${space.inset.md};
  background-color: ${semantic.surface.overlay};
  color: ${color.text.default};
  font: ${typography.small};
  text-align: start;
  white-space: normal;
  border: ${border.default};
  border-radius: ${radius.md};
  box-shadow: ${elevation.floating};
  animation: ${enter} ${motion.duration.fast} ${motion.easing.decelerate}
    ${({ $exiting }) => ($exiting ? exitAnimation : css``)};

  ${reducedMotion`
    animation: ${fade} ${motion.duration.fast} ${motion.easing.decelerate}
      ${({ $exiting }) => ($exiting ? exitAnimation : css``)};
  `}

  ${forcedColorsEdge}

  /* Focus moves to the panel itself when it opens, so a screen reader reads it; it isn't a control */
  &:focus {
    outline: none;
  }
`

// The trigger's wrapper takes no box of its own
const Anchor = styled.span`
  display: contents;
`

const isFocusLost = () => {
  const active = document.activeElement
  return !active || active === document.body || !active.isConnected
}

/**
 * A non-modal disclosure (decision 0065): a button opens a panel of content beside it, and focus
 * moves into the panel. Escape closes it and returns focus to the button; a press outside closes it
 * too, and so does moving focus out of it. The panel is in the top layer, so nothing clips it.
 *
 * For a list of actions, use Menu; for a short hint on hover, Tooltip; for a task that blocks the
 * page, Modal.
 */
export const Popover = ({
  trigger,
  children,
  label,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  side = 'bottom',
  align = 'start',
  'data-testid': dataTestId,
}: PopoverProps) => {
  const panelId = useId()
  const triggerId = useId()
  const anchorRef = useRef<HTMLSpanElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const openedFromTrigger = useRef(false)
  const focusTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen)
  const isControlled = openProp !== undefined
  const isOpen = isControlled ? openProp : uncontrolledOpen
  const { isPresent, isExiting } = usePresence(isOpen)

  const triggerElement = () => laidOutElement(anchorRef.current) as HTMLElement | null

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolledOpen(next)
      onOpenChange?.(next)
    },
    [isControlled, onOpenChange]
  )

  const close = useCallback(
    ({ returnFocus }: { returnFocus: boolean }) => {
      setOpen(false)
      if (returnFocus) triggerElement()?.focus({ preventScroll: true })
    },
    [setOpen]
  )

  // The trigger's ARIA is set on the element itself, so it reaches the real control even when the
  // trigger is wrapped (a Tooltip inside the trigger, for example)
  useEffect(() => {
    const element = triggerElement()
    if (!element) return
    if (!element.id) element.id = triggerId
    element.setAttribute('aria-haspopup', 'dialog')
    element.setAttribute('aria-expanded', String(isOpen))
    if (isOpen) element.setAttribute('aria-controls', panelId)
    else element.removeAttribute('aria-controls')
  })

  // Named by its label, or else by its trigger, whose own id is kept if it has one
  useIsomorphicLayoutEffect(() => {
    const panel = panelRef.current
    const element = triggerElement()
    if (!isPresent || !panel || label || !element) return
    if (!element.id) element.id = triggerId
    panel.setAttribute('aria-labelledby', element.id)
  }, [isPresent, label])

  // In the top layer beside the trigger; scrolling or resizing closes it, since the trigger moves.
  // Focus inside it goes back to the trigger rather than being lost.
  const detach = useCallback(
    () => close({ returnFocus: Boolean(panelRef.current?.contains(document.activeElement)) }),
    [close]
  )
  useFloatingLayer({ isPresent, floatingRef: panelRef, anchorRef, side, align, onDetach: detach })

  // Opening from the trigger moves focus into the panel. An open that didn't come from the trigger
  // (defaultOpen, or a controlled open) leaves focus where it is
  useEffect(() => {
    if (!isOpen || !openedFromTrigger.current) return
    openedFromTrigger.current = false
    panelRef.current?.focus({ preventScroll: true })
  }, [isOpen])

  // A press outside the trigger and the panel closes it. Focus stays where the press put it; if the
  // press put it nowhere and it was in the popover, it goes back to the trigger
  useEffect(() => {
    if (!isOpen) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (panelRef.current?.contains(target) || anchorRef.current?.contains(target)) return
      const hadFocus = Boolean(anchorRef.current?.contains(document.activeElement))
      close({ returnFocus: false })
      if (!hadFocus) return
      // After the press has moved focus
      clearTimeout(focusTimer.current)
      focusTimer.current = setTimeout(() => {
        if (isFocusLost()) triggerElement()?.focus({ preventScroll: true })
      })
    }
    document.addEventListener('pointerdown', onPointerDown, true)
    return () => document.removeEventListener('pointerdown', onPointerDown, true)
  }, [isOpen, close])

  useEffect(() => () => clearTimeout(focusTimer.current), [])

  const onClick = (event: React.MouseEvent) => {
    if (panelRef.current?.contains(event.target as Node)) return
    if (isOpen) {
      // Focus in the panel goes back to the trigger: Safari doesn't focus a button on a press, so
      // it would otherwise be lost when the panel unmounts
      close({ returnFocus: Boolean(panelRef.current?.contains(document.activeElement)) })
    } else {
      openedFromTrigger.current = true
      setOpen(true)
    }
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== 'Escape' || !isOpen) return
    event.preventDefault()
    event.stopPropagation()
    close({ returnFocus: true })
  }

  // Moving focus to something outside the trigger and the panel closes it. Shift+Tab from the panel
  // reaches the trigger, which keeps it open
  const onBlur = (event: React.FocusEvent) => {
    const next = event.relatedTarget as Node | null
    if (!isOpen || !next) return
    if (panelRef.current?.contains(next) || anchorRef.current?.contains(next)) return
    close({ returnFocus: false })
  }

  return (
    <Anchor ref={anchorRef} onClick={onClick} onKeyDown={onKeyDown} onBlur={onBlur}>
      {trigger}
      {isPresent && (
        <Panel
          ref={panelRef}
          id={panelId}
          role="dialog"
          aria-label={label}
          tabIndex={-1}
          $exiting={isExiting}
          data-testid={dataTestId}
        >
          {children}
        </Panel>
      )}
    </Anchor>
  )
}

Popover.displayName = 'Popover'
