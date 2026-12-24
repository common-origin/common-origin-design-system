import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import styled, { keyframes, css } from 'styled-components'
import { IconButton } from '../../atoms/IconButton'
import { Button, type ButtonVariant } from '../../atoms/Button'
import { Typography } from '../../atoms/Typography'
import { Stack } from '../../atoms/Stack'
import { Divider } from '../../atoms/Divider'
import { type IconName } from '../../../types/icons'
import tokens from '@/lib/cssTokens'
import { exitAnimation, reducedMotion } from '../../../lib/styleUtils'
import { useInert, usePresence } from '../../../lib/usePresence'
import { OverlayScope, useOverlayStack } from '../../../lib/useOverlayStack'
import { restoreFocus, saveFocus, type SavedFocus } from '../../../lib/focusReturn'
import { useRegionMotion } from '../../../lib/useRegionMotion'

const { semantic } = tokens
const { space, color, elevation, motion } = semantic

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ModalSize = 'small' | 'medium' | 'large'

export interface ModalAction {
  /** Button label text */
  label: string
  /** Callback when the action is clicked */
  onClick: () => void
  /**
   * Button variant. `accent` is the blue call to action (at most one per view).
   */
  variant?: ButtonVariant
  /** Optional leading icon */
  icon?: IconName
  /** Whether the button is disabled */
  disabled?: boolean
}

export interface ModalProps {
  /** Whether the modal is visible */
  isOpen: boolean

  /** Callback fired when the modal should close (close button, overlay, Escape) */
  onClose: () => void

  /** Title displayed in the modal header */
  title: string

  /** Body content of the modal */
  children: ReactNode

  /**
   * Width preset. All sizes auto-switch to fullscreen below the `md` breakpoint (768 px).
   * - small  → 400 px
   * - medium → 560 px
   * - large  → 720 px
   * @default 'medium'
   */
  size?: ModalSize

  /** Structured action buttons rendered in the footer */
  actions?: ModalAction[]

  /**
   * Close when the backdrop overlay is clicked
   * @default true
   */
  closeOnOverlayClick?: boolean

  /**
   * Close when the Escape key is pressed
   * @default true
   */
  closeOnEscape?: boolean

  /** Test identifier for automated testing */
  'data-testid'?: string

  /** Accessible label – falls back to `title` */
  'aria-label'?: string

  /** ID of an element that describes the modal */
  'aria-describedby'?: string
}

// ---------------------------------------------------------------------------
// Size map
// ---------------------------------------------------------------------------

const sizeToWidth: Record<ModalSize, string> = {
  small: tokens.semantic.size.overlay.sm,
  medium: tokens.semantic.size.overlay.md,
  large: tokens.semantic.size.overlay.lg,
}

// ---------------------------------------------------------------------------
// Animations
// ---------------------------------------------------------------------------

const fadeIn = keyframes`
  from { opacity: 0; }
  to   { opacity: 1; }
`

const scaleIn = keyframes`
  from {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
`

// ---------------------------------------------------------------------------
// Styled components
// ---------------------------------------------------------------------------

const StyledOverlay = styled.div<{ $isExiting: boolean }>`
  position: fixed;
  inset: 0;
  background-color: ${semantic.surface.scrim};
  z-index: ${semantic.layer.modal};
  ${css<{ $isExiting: boolean }>`animation: ${fadeIn} ${motion.duration.moderate} ${motion.easing.decelerate}${({ $isExiting }) => $isExiting && exitAnimation};`}
`

const StyledDialog = styled.div.withConfig({
  shouldForwardProp: (prop) => !prop.startsWith('$'),
})<{ $width: string; $isExiting: boolean }>`
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) scale(1);
  z-index: ${semantic.layer.modal};

  width: ${({ $width }) => $width};
  max-width: calc(100vw - ${space[400]} * 2);
  max-height: calc(100vh - ${space[400]} * 2);

  display: flex;
  flex-direction: column;

  background-color: ${semantic.surface.overlay};
  border-radius: ${tokens.component.overlay.borderRadius};
  box-shadow: ${elevation.overlay};
  overflow: hidden;

  ${css<{ $isExiting: boolean }>`animation: ${scaleIn} ${motion.duration.moderate} ${motion.easing.decelerate}${({ $isExiting }) => $isExiting && exitAnimation};`}

  ${reducedMotion`
    animation: ${fadeIn} ${motion.duration.moderate} ${motion.easing.decelerate}${({ $isExiting }) => $isExiting && exitAnimation};
  `}

  /* Auto-fullscreen below md breakpoint (768px) */
  @media (max-width: ${semantic.breakpoint.md}) {
    width: 100vw;
    height: 100vh;
    max-width: 100vw;
    max-height: 100vh;
    border-radius: 0;
    top: 0;
    left: 0;
    transform: none;
    animation: ${fadeIn} ${motion.duration.moderate} ${motion.easing.decelerate}${({ $isExiting }) => $isExiting && exitAnimation};
  }

  &:focus {
    outline: none;
  }

`

const StyledHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: ${space[400]} ${space[400]} 0;
  flex-shrink: 0;
`

const StyledBody = styled.div`
  flex: 1 1 auto;
  overflow-y: auto;
  padding: ${space[300]} ${space[400]};

  /* Scrollbar styling */
  &::-webkit-scrollbar {
    width: ${semantic.space[200]};
  }
  &::-webkit-scrollbar-track {
    background: ${color.fill.muted};
  }
  &::-webkit-scrollbar-thumb {
    background: ${color.border.default};
    border-radius: ${semantic.radius.full};
  }
  &::-webkit-scrollbar-thumb:hover {
    background: ${color.fill.inverse};
  }
`

const StyledFooter = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: ${space[200]};
  padding: 0 ${space[400]} ${space[400]};
  flex-shrink: 0;
`

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * Modal component
 *
 * A centred dialog overlay with a title, close button (IconButton), scrollable
 * body content, and an optional footer with structured action buttons.
 *
 * - Renders via `createPortal` to avoid z-index / overflow issues.
 * - Auto-fullscreen on viewports narrower than 768 px.
 * - Focus trap, Escape-to-close, overlay-click-to-close.
 * - Locks body scroll while open.
 *
 * Composes: IconButton, Button, Typography, Stack, Divider
 */
export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'medium',
  actions,
  closeOnOverlayClick = true,
  closeOnEscape = true,
  'data-testid': dataTestId,
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedBy,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const anchorRef = useRef<HTMLSpanElement>(null)
  useRegionMotion(anchorRef, [overlayRef, dialogRef])
  const previousFocusRef = useRef<SavedFocus | null>(null)
  const { isPresent, isExiting } = usePresence(isOpen)
  useInert(dialogRef, isExiting)
  const { isTopOverlay, overlay } = useOverlayStack(isOpen)

  // -----------------------------------------------------------------------
  // Focus & scroll-lock management
  // -----------------------------------------------------------------------
  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = saveFocus()
      // At once, so keys pressed as it opens reach it (#452). The entry motion runs either way
      dialogRef.current?.focus()
      document.body.style.overflow = 'hidden'
    } else {
      // To the element that opened it, or the nearest place still on the page (#459)
      restoreFocus(previousFocusRef.current)
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  // -----------------------------------------------------------------------
  // Escape and the focus trap listen on the document while it's open, so they work from the moment
  // it opens and wherever focus is (#452). A control inside that handles Escape itself (a menu, a
  // popover) marks it handled, and the dialog stays open
  useEffect(() => {
    if (!isOpen) return undefined
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      // Only the top overlay acts on a key: one opened over this one has the keyboard
      if (!isTopOverlay()) return
      if (event.key === 'Escape') {
        if (!closeOnEscape || event.defaultPrevented) return
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab') return
      const container = dialogRef.current
      if (!container) return
      const focusableElements = container.querySelectorAll<HTMLElement>(
        'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
      )
      const first = focusableElements[0]
      const last = focusableElements[focusableElements.length - 1]
      // Focus outside the dialog (on the page behind it) comes back in
      if (!container.contains(document.activeElement)) {
        event.preventDefault()
        ;(first ?? container).focus()
        return
      }
      if (!first) {
        event.preventDefault()
        return
      }
      if (event.shiftKey && (document.activeElement === first || document.activeElement === container)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, closeOnEscape, onClose, isTopOverlay])

  // -----------------------------------------------------------------------
  // Overlay click
  // -----------------------------------------------------------------------
  const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>) => {
    // While exiting, the backdrop still catches clicks but doesn't close again
    if (!isExiting && closeOnOverlayClick && event.target === event.currentTarget) {
      onClose()
    }
  }

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------
  // Stays mounted while the exit fade runs, hidden from assistive technology
  if (!isPresent) return null

  const titleId = dataTestId ? `${dataTestId}-title` : 'modal-title'
  const width = sizeToWidth[size]

  const modal = (
    <>
      <StyledOverlay
        ref={overlayRef}
        onClick={handleOverlayClick}
        $isExiting={isExiting}
        data-testid={dataTestId ? `${dataTestId}-overlay` : 'modal-overlay'}
      />

      <StyledDialog
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel || title}
        aria-labelledby={titleId}
        aria-describedby={ariaDescribedBy}
        aria-hidden={isExiting || undefined}
        tabIndex={-1}
        $width={width}
        $isExiting={isExiting}
        data-testid={dataTestId}
      >
        {/* ---- Header ---- */}
        <StyledHeader>
          <span id={titleId}>
            <Typography variant="h3">
              {title}
            </Typography>
          </span>
          <IconButton
            variant="naked"
            iconName="close"
            aria-label="Close modal"
            onClick={onClose}
            size="medium"
            data-testid={dataTestId ? `${dataTestId}-close` : 'modal-close'}
          />
        </StyledHeader>

        <Divider size="small" />

        {/* ---- Body ---- */}
        <StyledBody data-testid={dataTestId ? `${dataTestId}-body` : 'modal-body'}>
          {children}
        </StyledBody>

        {/* ---- Footer ---- */}
        {actions && actions.length > 0 && (
          <>
            <Divider size="small" />
            <StyledFooter data-testid={dataTestId ? `${dataTestId}-footer` : 'modal-footer'}>
              {actions.map((action, index) => (
                <Button
                  key={`${action.label}-${index}`}
                  onClick={action.onClick}
                  variant={action.variant || 'secondary'}
                  iconName={action.icon}
                  disabled={action.disabled}
                  size="medium"
                  data-testid={
                    dataTestId ? `${dataTestId}-action-${index}` : `modal-action-${index}`
                  }
                >
                  {action.label}
                </Button>
              ))}
            </StyledFooter>
          </>
        )}
      </StyledDialog>
    </>
  )

  // The anchor stays where the Modal is used, so a data-co-motion region reaches the portal
  return (
    <OverlayScope overlay={overlay}>
      <span ref={anchorRef} hidden />
      {createPortal(modal, document.body)}
    </OverlayScope>
  )
}

Modal.displayName = 'Modal'
