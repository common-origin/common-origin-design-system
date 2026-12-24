import React, { 
  useEffect, 
  useRef, 
  MouseEvent
} from 'react'
import { createPortal } from 'react-dom'
import styled, { keyframes } from 'styled-components'
import { Divider } from '../../atoms/Divider/Divider'
import { Icon } from '../../atoms/Icon/Icon'
import { type IconName } from '../../../types/icons'
import { Stack } from '../../atoms/Stack/Stack'
import { Typography } from '../../atoms/Typography/Typography'
import { ListItem } from '../List/ListItem'
import tokens from '@/lib/cssTokens'
import { exitAnimation, reducedMotion } from '../../../lib/styleUtils'
import { useInert, usePresence } from '../../../lib/usePresence'
import { OverlayScope, useOverlayStack } from '../../../lib/useOverlayStack'
import { restoreFocus, saveFocus, type SavedFocus } from '../../../lib/focusReturn'
import { useRegionMotion } from '../../../lib/useRegionMotion'

const { 
  semantic: { 
    color, 
    border, 
    space, 
    motion,
    elevation
  }
} = tokens

/**
 * Action item for the action sheet
 */
export interface Action {
  /**
   * Unique identifier
   */
  id: string
  
  /**
   * Display label
   */
  label: string
  
  /**
   * Optional icon
   */
  icon?: IconName
  
  /**
   * Whether this is a destructive action (shown in red)
   * @default false
   */
  destructive?: boolean
  
  /**
   * Whether this action is disabled
   * @default false
   */
  disabled?: boolean
  
  /**
   * Callback when action is selected
   */
  onSelect: () => void
}

/**
 * Props for the ActionSheet component
 */
export interface ActionSheetProps {
  /**
   * Whether the action sheet is open
   */
  isOpen: boolean
  
  /**
   * Callback when the action sheet should close
   */
  onClose: () => void
  
  /**
   * Title of the action sheet
   */
  title?: string
  
  /**
   * Optional description
   */
  description?: string
  
  /**
   * Array of actions
   */
  actions: Action[]
  
  /**
   * Whether to close on overlay click
   * @default true
   */
  closeOnOverlayClick?: boolean
  
  /**
   * Whether to close on Escape key
   * @default true
   */
  closeOnEscape?: boolean
  
  /**
   * Show close button in header
   * @default true
   */
  showCloseButton?: boolean
  
  /**
   * Test identifier
   */
  'data-testid'?: string
}

const slideUp = keyframes`
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
`

const fadeIn = keyframes`
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
`

const StyledOverlay = styled.div<{ $isExiting: boolean }>`
  position: fixed;
  inset: 0;
  background-color: ${tokens.semantic.surface.scrim};
  z-index: ${tokens.semantic.layer.modal};
  animation: ${fadeIn} ${motion.duration.moderate} ${motion.easing.decelerate}${({ $isExiting }) => $isExiting && exitAnimation};
`

const StyledActionSheet = styled.div<{ $isExiting: boolean }>`
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: ${tokens.semantic.surface.overlay};
  border-top-left-radius: ${tokens.component.overlay.borderRadius};
  border-top-right-radius: ${tokens.component.overlay.borderRadius};
  box-shadow: ${elevation.overlay};
  max-height: 90vh;
  overflow-y: auto;
  z-index: ${tokens.semantic.layer.modal};
  animation: ${slideUp} ${motion.duration.slow} ${motion.easing.decelerate}${({ $isExiting }) => $isExiting && exitAnimation};

  ${reducedMotion`
    animation: ${fadeIn} ${motion.duration.slow} ${motion.easing.decelerate}${({ $isExiting }) => $isExiting && exitAnimation};
  `}

`

const StyledHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: ${space[400]} ${space[400]} ${space[300]};
  border-bottom: ${border.default};
`

const StyledHeaderContent = styled.div`
  flex: 1;
`

const StyledCloseButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: ${space[200]};
  border: none;
  background: transparent;
  color: ${color.icon.muted};
  cursor: pointer;
  border-radius: ${tokens.semantic.radius.md};
  transition: ${motion.transition.feedback};
  margin-left: ${space[200]};
  
  &:hover {
    color: ${color.icon.default};
    background-color: ${color.fill.muted};
  }
  
  &:focus-visible {
    outline: ${border.focus};
    outline-offset: ${border.focusOffset};
  }
`

const StyledActionsList = styled.ul`
  padding: ${space[200]} ${space[300]};
  margin: 0;
  list-style: none;
`

/**
 * ActionSheet component for bottom sheet modals
 * 
 * Displays a modal action sheet that slides up from the bottom,
 * providing a list of actions for the user to choose from.
 * Includes focus trapping, keyboard navigation, and accessibility features.
 * 
 * @example
 * ```tsx
 * const [isOpen, setIsOpen] = useState(false)
 * 
 * <ActionSheet
 *   isOpen={isOpen}
 *   onClose={() => setIsOpen(false)}
 *   title="Choose an action"
 *   actions={[
 *     {
 *       id: 'edit',
 *       label: 'Edit',
 *       icon: 'edit',
 *       onSelect: () => console.log('Edit')
 *     },
 *     {
 *       id: 'delete',
 *       label: 'Delete',
 *       icon: 'trash',
 *       destructive: true,
 *       onSelect: () => console.log('Delete')
 *     }
 *   ]}
 * />
 * ```
 */
export const ActionSheet = ({
  isOpen,
  onClose,
  title,
  description,
  actions,
  closeOnOverlayClick = true,
  closeOnEscape = true,
  showCloseButton = true,
  'data-testid': dataTestId
}: ActionSheetProps) => {
  const sheetRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const anchorRef = useRef<HTMLSpanElement>(null)
  useRegionMotion(anchorRef, [overlayRef, sheetRef])
  const previousActiveElement = useRef<SavedFocus | null>(null)
  const { isPresent, isExiting } = usePresence(isOpen)
  useInert(sheetRef, isExiting)
  const { isTopOverlay, overlay } = useOverlayStack(isOpen)
  
  // Store the element that had focus when sheet opened
  useEffect(() => {
    if (isOpen) {
      previousActiveElement.current = saveFocus()
    }
  }, [isOpen])
  
  // Focus management and escape key handling
  useEffect(() => {
    if (!isOpen) return
    
    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      // Only the top overlay acts on a key (#452)
      if (!isTopOverlay()) return
      if (e.key === 'Escape' && closeOnEscape) {
        e.preventDefault()
        onClose()
      }
      
      // Focus trap
      if (e.key === 'Tab' && sheetRef.current) {
        const focusableElements = sheetRef.current.querySelectorAll<HTMLElement>(
          'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
        )
        
        const firstElement = focusableElements[0]
        const lastElement = focusableElements[focusableElements.length - 1]
        
        if (e.shiftKey && document.activeElement === firstElement) {
          e.preventDefault()
          lastElement?.focus()
        } else if (!e.shiftKey && document.activeElement === lastElement) {
          e.preventDefault()
          firstElement?.focus()
        }
      }
    }
    
    document.addEventListener('keydown', handleKeyDown)
    
    // Focus first focusable element (button or element with role="button")
    const frame = requestAnimationFrame(() => {
      const firstFocusable = sheetRef.current?.querySelector<HTMLElement>(
        'button:not(:disabled), [role="button"][tabindex]:not([aria-disabled="true"])'
      )
      firstFocusable?.focus()
    })
    
    // Prevent body scroll
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    
    return () => {
      // A quick close cancels the pending focus, so it can't pull focus back into the exiting sheet
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = originalOverflow
      
      // To the element that opened it, or the nearest place still on the page (#459)
      restoreFocus(previousActiveElement.current)
    }
  }, [isOpen, onClose, closeOnEscape, isTopOverlay])
  
  const handleOverlayClick = (e: MouseEvent<HTMLDivElement>) => {
    // While exiting, the backdrop still catches clicks but doesn't close again
    if (!isExiting && closeOnOverlayClick && e.target === e.currentTarget) {
      onClose()
    }
  }
  
  const handleActionClick = (action: Action) => {
    if (!action.disabled) {
      action.onSelect()
      onClose()
    }
  }
  
  // Stays mounted while the exit fade runs, hidden from assistive technology
  if (!isPresent) return null
  
  // Find if there are any destructive actions to add divider
  const destructiveIndex = actions.findIndex(a => a.destructive)
  const hasDestructive = destructiveIndex >= 0
  
  // The anchor stays where the ActionSheet is used, so a data-co-motion region reaches the portal
  return (
    <OverlayScope overlay={overlay}>
      <span ref={anchorRef} hidden />
      {createPortal(
        <>
          <StyledOverlay ref={overlayRef} onClick={handleOverlayClick} $isExiting={isExiting} />
          <StyledActionSheet
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-hidden={isExiting || undefined}
            $isExiting={isExiting}
            aria-labelledby={title ? 'action-sheet-title' : undefined}
            aria-describedby={description ? 'action-sheet-description' : undefined}
            data-testid={dataTestId}
          >
            {(title || description || showCloseButton) && (
              <StyledHeader>
                <StyledHeaderContent>
                  <Stack direction="column" gap={description && title ? 'xs' : 'none'}>
                    {title && (
                      <div id="action-sheet-title">
                        <Typography variant="h3">
                          {title}
                        </Typography>
                      </div>
                    )}
                    {description && (
                      <div id="action-sheet-description">
                        <Typography variant="body" color="subdued">
                          {description}
                        </Typography>
                      </div>
                    )}
                  </Stack>
                </StyledHeaderContent>
                {showCloseButton && (
                  <StyledCloseButton
                    type="button"
                    onClick={onClose}
                    aria-label="Close"
                  >
                    <Icon name="close" size="sm" iconColor="subdued" />
                  </StyledCloseButton>
                )}
              </StyledHeader>
            )}
            
            <StyledActionsList>
              {actions.map((action, index) => (
                <React.Fragment key={action.id}>
                  {hasDestructive && index === destructiveIndex && index > 0 && (
                    <Divider size="small" />
                  )}
                  <ListItem
                    primary={action.label}
                    icon={action.icon && (
                      <Icon
                        name={action.icon}
                        size="md"
                        iconColor={
                          action.disabled
                            ? 'disabled'
                            : action.destructive
                            ? 'error'
                            : 'default'
                        }
                      />
                    )}
                    interactive
                    onClick={() => handleActionClick(action)}
                    disabled={action.disabled}
                    destructive={action.destructive}
                  />
                </React.Fragment>
              ))}
            </StyledActionsList>
          </StyledActionSheet>
        </>,
        document.body
      )}
    </OverlayScope>
  )
}
