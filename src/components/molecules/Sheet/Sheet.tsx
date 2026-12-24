import { useEffect, useRef, ReactNode } from 'react'
import styled, { keyframes, css } from 'styled-components'
import tokens from '@/lib/cssTokens'
import { exitAnimation, reducedMotion } from '../../../lib/styleUtils'
import { useInert, usePresence } from '../../../lib/usePresence'
import { OverlayScope, useOverlayStack } from '../../../lib/useOverlayStack'
import { restoreFocus, saveFocus, type SavedFocus } from '../../../lib/focusReturn'

const { semantic } = tokens

/**
 * Props for the Sheet component
 */
export interface SheetProps {
  /**
   * Whether the sheet is open
   */
  isOpen: boolean
  
  /**
   * Callback fired when the sheet should close
   */
  onClose: () => void
  
  /**
   * Position of the sheet
   * @default 'right'
   */
  position?: 'top' | 'right' | 'bottom' | 'left'
  
  /**
   * Variant of the sheet
   * - 'sheet': Full height/width edge-to-edge
   * - 'drawer': Floating with rounded corners and margin
   * @default 'sheet'
   */
  variant?: 'sheet' | 'drawer'
  
  /**
   * Width of the sheet (for left/right positions)
   * @default semantic.size.overlay.sm (25rem, 400px)
   */
  width?: string
  
  /**
   * Height of the sheet (for top/bottom positions)
   * @default semantic.size.overlay.sm (25rem, 400px)
   */
  height?: string
  
  /**
   * Content to display in the sheet
   */
  children?: ReactNode
  
  /**
   * Whether clicking the overlay should close the sheet
   * @default true
   */
  closeOnOverlayClick?: boolean
  
  /**
   * Whether pressing Escape should close the sheet
   * @default true
   */
  closeOnEscape?: boolean
  
  /**
   * Optional title for the sheet (improves accessibility)
   */
  title?: string
  
  /**
   * Test identifier for automated testing
   */
  'data-testid'?: string
  
  /**
   * Accessible label for the sheet
   */
  'aria-label'?: string
  
  /**
   * ID of element describing the sheet
   */
  'aria-describedby'?: string
}

// Fade in animation for overlay
const fadeIn = keyframes`
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
`

// Slide animations for each position
const slideInRight = keyframes`
  from {
    transform: translateX(100%);
  }
  to {
    transform: translateX(0);
  }
`

const slideInLeft = keyframes`
  from {
    transform: translateX(-100%);
  }
  to {
    transform: translateX(0);
  }
`

const slideInTop = keyframes`
  from {
    transform: translateY(-100%);
  }
  to {
    transform: translateY(0);
  }
`

const slideInBottom = keyframes`
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
`

const StyledOverlay = styled.div.withConfig({
  shouldForwardProp: (prop) => !prop.startsWith('$')
})<{ $isExiting: boolean }>`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: ${semantic.surface.scrim};
  z-index: ${semantic.layer.overlay};
  ${css<{ $isExiting: boolean }>`animation: ${fadeIn} ${semantic.motion.duration.moderate} ${semantic.motion.easing.standard}${({ $isExiting }) => $isExiting && exitAnimation};`}
`

const StyledSheet = styled.div.withConfig({
  shouldForwardProp: (prop) => !prop.startsWith('$')
})<{
  $position: 'top' | 'right' | 'bottom' | 'left'
  $variant: 'sheet' | 'drawer'
  $width: string
  $height: string
  $isExiting: boolean
}>`
  position: fixed;
  /* A floating layer: one step above raised content in the dark theme (issue 356) */
  background-color: ${semantic.surface.overlay};
  box-shadow: ${semantic.elevation.overlay};
  z-index: ${semantic.layer.overlay};
  overflow-y: auto;
  
  /* Position-specific styles */
  ${({ $position, $variant, $width, $height }) => {
    const isDrawer = $variant === 'drawer'
    const margin = isDrawer ? semantic.space[400] : '0'
    const borderRadius = isDrawer ? tokens.component.overlay.borderRadius : '0'
    
    switch ($position) {
      case 'right':
        return css<{ $isExiting: boolean }>`
          top: ${margin};
          right: ${margin};
          bottom: ${margin};
          width: ${$width};
          max-width: calc(100vw - ${isDrawer ? `${semantic.space[400]} * 2` : '0px'});
          border-radius: ${borderRadius} 0 0 ${borderRadius};
          animation: ${slideInRight} ${semantic.motion.duration.moderate} ${semantic.motion.easing.standard}${({ $isExiting }) => $isExiting && exitAnimation};
        `
      case 'left':
        return css<{ $isExiting: boolean }>`
          top: ${margin};
          left: ${margin};
          bottom: ${margin};
          width: ${$width};
          max-width: calc(100vw - ${isDrawer ? `${semantic.space[400]} * 2` : '0px'});
          border-radius: 0 ${borderRadius} ${borderRadius} 0;
          animation: ${slideInLeft} ${semantic.motion.duration.moderate} ${semantic.motion.easing.standard}${({ $isExiting }) => $isExiting && exitAnimation};
        `
      case 'top':
        return css<{ $isExiting: boolean }>`
          top: ${margin};
          left: ${margin};
          right: ${margin};
          height: ${$height};
          max-height: calc(100vh - ${isDrawer ? `${semantic.space[400]} * 2` : '0px'});
          border-radius: 0 0 ${borderRadius} ${borderRadius};
          animation: ${slideInTop} ${semantic.motion.duration.moderate} ${semantic.motion.easing.standard}${({ $isExiting }) => $isExiting && exitAnimation};
        `
      case 'bottom':
        return css<{ $isExiting: boolean }>`
          bottom: ${margin};
          left: ${margin};
          right: ${margin};
          height: ${$height};
          max-height: calc(100vh - ${isDrawer ? `${semantic.space[400]} * 2` : '0px'});
          border-radius: ${borderRadius} ${borderRadius} 0 0;
          animation: ${slideInBottom} ${semantic.motion.duration.moderate} ${semantic.motion.easing.standard}${({ $isExiting }) => $isExiting && exitAnimation};
        `
    }
  }}

  ${reducedMotion`
    animation: ${fadeIn} ${semantic.motion.duration.moderate} ${semantic.motion.easing.standard}${({ $isExiting }) => $isExiting && exitAnimation};
  `}
  
  /* Focus trap styling */
  &:focus {
    outline: none;
  }

  
  /* Scrollbar styling */
  &::-webkit-scrollbar {
    width: ${semantic.space[200]};
  }
  
  &::-webkit-scrollbar-track {
    background: ${semantic.surface.overlay}; /* matches the panel */
  }
  
  &::-webkit-scrollbar-thumb {
    background: ${semantic.color.border.default};
    border-radius: ${semantic.radius.full};
  }
  
  &::-webkit-scrollbar-thumb:hover {
    background: ${semantic.color.fill.inverse};
  }
`

const StyledSheetContent = styled.div`
  padding: ${semantic.space[600]};
  min-height: 100%;
`

/**
 * Sheet component for side panels and drawers
 * 
 * Provides a sliding panel that appears from any edge of the screen.
 * Can be used for navigation menus, filters, forms, or additional content.
 * 
 * @example
 * ```tsx
 * // Right-positioned sheet (default)
 * <Sheet isOpen={isOpen} onClose={() => setIsOpen(false)}>
 *   <h2>Sheet Content</h2>
 *   <p>Your content here</p>
 * </Sheet>
 * 
 * // Drawer variant from bottom
 * <Sheet 
 *   isOpen={isOpen} 
 *   onClose={() => setIsOpen(false)}
 *   position="bottom"
 *   variant="drawer"
 *   height="60vh"
 * >
 *   <h2>Mobile Menu</h2>
 * </Sheet>
 * ```
 */
export const Sheet = ({
  isOpen,
  onClose,
  position = 'right',
  variant = 'sheet',
  width = tokens.semantic.size.overlay.sm,
  height = tokens.semantic.size.overlay.sm,
  children,
  closeOnOverlayClick = true,
  closeOnEscape = true,
  title,
  'data-testid': dataTestId,
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedBy,
}: SheetProps) => {
  const sheetRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<SavedFocus | null>(null)
  const { isPresent, isExiting } = usePresence(isOpen)
  useInert(sheetRef, isExiting)
  const { isTopOverlay, overlay } = useOverlayStack(isOpen)
  
  // Focus management
  useEffect(() => {
    if (isOpen) {
      // Store previous focus
      previousFocusRef.current = saveFocus()
      
      // Focus the sheet at once, so keys pressed as it opens reach it (#452). The entry motion runs
      // either way
      sheetRef.current?.focus()
      
      // Prevent body scroll
      document.body.style.overflow = 'hidden'

      return () => {
        document.body.style.overflow = ''
      }
    } else {
      // To the element that opened it, or the nearest place still on the page (#459)
      restoreFocus(previousFocusRef.current)
      
      // Restore body scroll
      document.body.style.overflow = ''
    }
    
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])
  
  // Escape and the focus trap listen on the document while it's open, so they work from the moment
  // it opens and wherever focus is (#452). A control inside that handles Escape itself (a menu, a
  // popover) marks it handled, and the sheet stays open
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
      const container = sheetRef.current
      if (!container) return
      const focusableElements = container.querySelectorAll<HTMLElement>(
        'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
      )
      const first = focusableElements[0]
      const last = focusableElements[focusableElements.length - 1]
      // Focus outside the sheet (on the page behind it) comes back in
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
  
  // Overlay click handling
  const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>) => {
    // While exiting, the backdrop still catches clicks but doesn't close again
    if (!isExiting && closeOnOverlayClick && event.target === event.currentTarget) {
      onClose()
    }
  }
  
  // Stays mounted while the exit fade runs, hidden from assistive technology
  if (!isPresent) return null
  
  return (
    <OverlayScope overlay={overlay}>
      <StyledOverlay
        $isExiting={isExiting}
        onClick={handleOverlayClick}
        data-testid={dataTestId ? `${dataTestId}-overlay` : 'sheet-overlay'}
      />
      
      <StyledSheet
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel || title || 'Sheet dialog'}
        aria-describedby={ariaDescribedBy}
        aria-hidden={isExiting || undefined}
        tabIndex={-1}
        $position={position}
        $variant={variant}
        $width={width}
        $height={height}
        $isExiting={isExiting}
        data-testid={dataTestId}
      >
        <StyledSheetContent>
          {children}
        </StyledSheetContent>
      </StyledSheet>
    </OverlayScope>
  )
}

Sheet.displayName = 'Sheet'
