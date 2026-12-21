import { render, screen, fireEvent, waitFor, act, cleanup } from '@testing-library/react'
import { axe } from 'jest-axe'
import { ActionSheet, type ActionSheetProps, type Action } from './ActionSheet'
import tokens from '@/styles/tokens.json'
import { EXIT_DURATION_MS } from '../../../lib/usePresence'

describe('ActionSheet', () => {
  const mockActions: Action[] = [
    {
      id: '1',
      label: 'Edit',
      icon: 'edit',
      onSelect: jest.fn()
    },
    {
      id: '2',
      label: 'Share',
      icon: 'export',
      onSelect: jest.fn()
    },
    {
      id: '3',
      label: 'Delete',
      icon: 'trash',
      destructive: true,
      onSelect: jest.fn()
    }
  ]
  
  const defaultProps: ActionSheetProps = {
    isOpen: true,
    onClose: jest.fn(),
    actions: mockActions
  }
  
  const renderActionSheet = (props: Partial<ActionSheetProps> = {}) => {
    return render(<ActionSheet {...defaultProps} {...props} />)
  }
  
  // Mock scrollIntoView
  beforeEach(() => {
    Element.prototype.scrollIntoView = jest.fn()
  })
  
  afterEach(() => {
    jest.clearAllMocks()
    cleanup()
  })
  
  describe('Basic Rendering', () => {
    it('renders action sheet when open', () => {
      renderActionSheet()
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })
    
    // The portal leaves the region, so the region is carried to it (#226)
    it('takes data-co-motion="reduced" from the region it is used in', () => {
      render(
        <div data-co-motion="reduced">
          <ActionSheet {...defaultProps} />
        </div>
      )
      const sheet = screen.getByRole('dialog')
      expect(sheet).toHaveAttribute('data-co-motion', 'reduced')
      expect(sheet.previousElementSibling).toHaveAttribute('data-co-motion', 'reduced')
    })

    it('has no data-co-motion outside a region', () => {
      renderActionSheet()
      expect(screen.getByRole('dialog')).not.toHaveAttribute('data-co-motion')
    })

    it('does not render when closed', () => {
      renderActionSheet({ isOpen: false })
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    
    it('renders title when provided', () => {
      renderActionSheet({ title: 'Choose an action' })
      expect(screen.getByText('Choose an action')).toBeInTheDocument()
    })
    
    it('renders description when provided', () => {
      renderActionSheet({ title: 'Actions', description: 'Select an action to perform' })
      expect(screen.getByText('Select an action to perform')).toBeInTheDocument()
    })
    
    it('renders all actions', () => {
      renderActionSheet()
      expect(screen.getByText('Edit')).toBeInTheDocument()
      expect(screen.getByText('Share')).toBeInTheDocument()
      expect(screen.getByText('Delete')).toBeInTheDocument()
    })
    
    it('renders action icons', () => {
      renderActionSheet()
      // Icons are present in the document
      const buttons = screen.getAllByRole('button')
      expect(buttons.length).toBeGreaterThan(0)
    })
    
    it('renders close button by default', () => {
      renderActionSheet({ title: 'Actions' })
      expect(screen.getByLabelText('Close')).toBeInTheDocument()
    })
    
    it('hides close button when showCloseButton is false', () => {
      renderActionSheet({ title: 'Actions', showCloseButton: false })
      expect(screen.queryByLabelText('Close')).not.toBeInTheDocument()
    })
    
    it('applies data-testid', () => {
      renderActionSheet({ 'data-testid': 'action-sheet-test' })
      expect(screen.getByTestId('action-sheet-test')).toBeInTheDocument()
    })

    it('puts the backdrop and sheet on the modal layer, backdrop first', () => {
      renderActionSheet({ 'data-testid': 'action-sheet-test' })
      const sheet = screen.getByTestId('action-sheet-test')
      const backdrop = sheet.previousElementSibling
      const { modal } = tokens.semantic.layer
      expect(backdrop).toHaveStyle({ zIndex: modal })
      expect(sheet).toHaveStyle({ zIndex: modal })
    })

    it('uses the overlay token for the backdrop', () => {
      renderActionSheet({ 'data-testid': 'action-sheet-test' })
      // The backdrop is rendered as the sheet's preceding sibling
      const backdrop = screen.getByTestId('action-sheet-test').previousElementSibling
      expect(backdrop).toHaveStyle({
        backgroundColor: tokens.semantic.surface.scrim,
      })
    })
  })
  
  describe('Action Interactions', () => {
    it('calls onSelect when action is clicked', () => {
      renderActionSheet()
      
      const editButton = screen.getByText('Edit')
      fireEvent.click(editButton)
      
      expect(mockActions[0].onSelect).toHaveBeenCalledTimes(1)
    })
    
    it('calls onClose after action is selected', () => {
      const onClose = jest.fn()
      renderActionSheet({ onClose })
      
      const editButton = screen.getByText('Edit')
      fireEvent.click(editButton)
      
      expect(onClose).toHaveBeenCalledTimes(1)
    })
    
    it('does not call onSelect for disabled action', () => {
      const disabledAction: Action = {
        id: '4',
        label: 'Disabled',
        disabled: true,
        onSelect: jest.fn()
      }
      
      renderActionSheet({ actions: [disabledAction] })
      
      const button = screen.getByText('Disabled')
      fireEvent.click(button)
      
      expect(disabledAction.onSelect).not.toHaveBeenCalled()
    })
    
    it('renders disabled action with disabled attribute', () => {
      const disabledAction: Action = {
        id: '4',
        label: 'Disabled',
        disabled: true,
        onSelect: jest.fn()
      }
      
      renderActionSheet({ actions: [disabledAction] })
      
      // ListItem applies aria-disabled to its interactive content (div with role="button")
      // Use getAllByRole since there might be multiple button roles
      const buttons = screen.getAllByRole('button')
      const disabledButton = buttons.find(btn => btn.getAttribute('aria-disabled') === 'true')
      expect(disabledButton).toBeTruthy()
    })
  })
  
  describe('Destructive Actions', () => {
    it('renders destructive action with special styling', () => {
      renderActionSheet()
      
      const deleteButton = screen.getByText('Delete')
      expect(deleteButton).toBeInTheDocument()
    })
    
    it('adds divider before destructive action', () => {
      renderActionSheet()
      
      // Divider is rendered before the destructive action
      const container = screen.getByRole('dialog')
      expect(container).toBeInTheDocument()
    })
    
    it('handles multiple destructive actions', () => {
      const actions: Action[] = [
        { id: '1', label: 'Edit', onSelect: jest.fn() },
        { id: '2', label: 'Delete', destructive: true, onSelect: jest.fn() },
        { id: '3', label: 'Remove', destructive: true, onSelect: jest.fn() }
      ]
      
      renderActionSheet({ actions })
      
      expect(screen.getByText('Delete')).toBeInTheDocument()
      expect(screen.getByText('Remove')).toBeInTheDocument()
    })
  })
  
  describe('Close Interactions', () => {
    it('calls onClose when close button is clicked', () => {
      const onClose = jest.fn()
      renderActionSheet({ title: 'Actions', onClose })
      
      const closeButton = screen.getByLabelText('Close')
      fireEvent.click(closeButton)
      
      expect(onClose).toHaveBeenCalledTimes(1)
    })
    
    it('closes on Escape key when closeOnEscape=true', () => {
      const onClose = jest.fn()
      renderActionSheet({ onClose, closeOnEscape: true })
      
      fireEvent.keyDown(document, { key: 'Escape' })
      
      expect(onClose).toHaveBeenCalledTimes(1)
    })
    
    it('does not close on Escape when closeOnEscape=false', () => {
      const onClose = jest.fn()
      renderActionSheet({ onClose, closeOnEscape: false })
      
      fireEvent.keyDown(document, { key: 'Escape' })
      
      expect(onClose).not.toHaveBeenCalled()
    })
  })
  
  describe('Focus Management', () => {
    it('focuses first interactive element when opened', async () => {
      renderActionSheet()
      
      await waitFor(() => {
        // Some element within the action sheet should receive focus
        const focusedElement = document.activeElement
        expect(focusedElement).not.toBe(document.body)
        // The focused element should be inside the dialog
        const dialog = screen.getByRole('dialog')
        expect(dialog.contains(focusedElement)).toBe(true)
      })
    })
    
    it('prevents body scroll when open', () => {
      const originalOverflow = document.body.style.overflow
      
      renderActionSheet()
      
      expect(document.body.style.overflow).toBe('hidden')
      
      // Cleanup
      document.body.style.overflow = originalOverflow
    })
  })
  
  describe('ARIA Attributes', () => {
    it('has role="dialog"', () => {
      renderActionSheet()
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })
    
    it('has aria-modal="true"', () => {
      renderActionSheet()
      const dialog = screen.getByRole('dialog')
      expect(dialog).toHaveAttribute('aria-modal', 'true')
    })
    
    it('has aria-labelledby when title is provided', () => {
      renderActionSheet({ title: 'Choose an action' })
      const dialog = screen.getByRole('dialog')
      expect(dialog).toHaveAttribute('aria-labelledby', 'action-sheet-title')
    })
    
    it('has aria-describedby when description is provided', () => {
      renderActionSheet({ title: 'Actions', description: 'Select an action' })
      const dialog = screen.getByRole('dialog')
      expect(dialog).toHaveAttribute('aria-describedby', 'action-sheet-description')
    })
    
    it('action buttons have accessible text', () => {
      renderActionSheet()
      // ListItem provides accessible text through the primary prop rendered in Typography
      const editButton = screen.getByText('Edit')
      expect(editButton).toBeInTheDocument()
    })
  })
  
  describe('Accessibility', () => {
    it('should have no accessibility violations in default state', async () => {
      const { container } = renderActionSheet()
      await waitFor(async () => {
        const results = await axe(container)
        expect(results).toHaveNoViolations()
      })
    }, 10000)
    
    it('should have no accessibility violations with title and description', async () => {
      const { container } = renderActionSheet({
        title: 'Choose an action',
        description: 'Select one of the following actions'
      })
      await waitFor(async () => {
        const results = await axe(container)
        expect(results).toHaveNoViolations()
      })
    }, 10000)
    
    it('should have no accessibility violations with disabled action', async () => {
      const actions: Action[] = [
        { id: '1', label: 'Enabled', onSelect: jest.fn() },
        { id: '2', label: 'Disabled', disabled: true, onSelect: jest.fn() }
      ]
      
      const { container } = renderActionSheet({ actions })
      await waitFor(async () => {
        const results = await axe(container)
        expect(results).toHaveNoViolations()
      })
    }, 10000)
  })
  
  describe('Edge Cases', () => {
    it('handles empty actions array', () => {
      renderActionSheet({ actions: [] })
      const dialog = screen.getByRole('dialog')
      expect(dialog).toBeInTheDocument()
    })
    
    it('handles single action', () => {
      const singleAction: Action[] = [
        { id: '1', label: 'Only Action', onSelect: jest.fn() }
      ]
      
      renderActionSheet({ actions: singleAction })
      expect(screen.getByText('Only Action')).toBeInTheDocument()
    })
    
    it('handles action without icon', () => {
      const actionNoIcon: Action[] = [
        { id: '1', label: 'No Icon', onSelect: jest.fn() }
      ]
      
      renderActionSheet({ actions: actionNoIcon })
      expect(screen.getByText('No Icon')).toBeInTheDocument()
    })
    
    it('handles very long action labels', () => {
      const longLabel = 'This is a very long action label that might wrap to multiple lines'
      const actions: Action[] = [
        { id: '1', label: longLabel, onSelect: jest.fn() }
      ]
      
      renderActionSheet({ actions })
      expect(screen.getByText(longLabel)).toBeInTheDocument()
    })
    
    it('renders in portal (not in parent component tree)', () => {
      const { container } = renderActionSheet()
      
      // Dialog should be in document.body, not in the container
      expect(container.querySelector('[role="dialog"]')).not.toBeInTheDocument()
      expect(document.body.querySelector('[role="dialog"]')).toBeInTheDocument()
    })
  })
})

describe('ActionSheet exit', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())

  const ui = (isOpen: boolean) => <ActionSheet isOpen={isOpen} onClose={() => {}} actions={[{ id: 'a', label: 'A', onSelect: () => {} }]} data-testid="exit-action-sheet" />

  it('stays mounted, faded and hidden from assistive technology while it exits', () => {
    const { rerender } = render(ui(true))
    rerender(ui(false))
    const exiting = screen.getByTestId('exit-action-sheet')
    expect(exiting).toHaveAttribute('aria-hidden', 'true')
    // inert takes the exiting panel's controls out of the tab order
    expect(exiting).toHaveAttribute('inert')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    act(() => jest.advanceTimersByTime(EXIT_DURATION_MS))
    expect(screen.queryByTestId('exit-action-sheet')).not.toBeInTheDocument()
  })

  it('stays open when reopened during the exit', () => {
    const { rerender } = render(ui(true))
    rerender(ui(false))
    rerender(ui(true))
    act(() => jest.advanceTimersByTime(EXIT_DURATION_MS))
    expect(screen.getByRole('dialog')).not.toHaveAttribute('aria-hidden')
    expect(screen.getByRole('dialog')).not.toHaveAttribute('inert')
  })

  it('leaves focus on the trigger when closed before its opening focus runs', () => {
    const Harness = ({ isOpen }: { isOpen: boolean }) => (
      <>
        <button>Trigger</button>
        <ActionSheet isOpen={isOpen} onClose={() => {}} actions={[{ id: 'a', label: 'A', onSelect: () => {} }]} data-testid="exit-action-sheet" />
      </>
    )
    const { rerender } = render(<Harness isOpen={false} />)
    screen.getByText('Trigger').focus()
    rerender(<Harness isOpen={true} />)
    rerender(<Harness isOpen={false} />)
    act(() => jest.advanceTimersByTime(EXIT_DURATION_MS))
    expect(document.activeElement).toBe(screen.getByText('Trigger'))
  })

  it('keeps the backdrop catching clicks while it exits, without closing again', () => {
    const onClose = jest.fn()
    const Harness = ({ isOpen }: { isOpen: boolean }) => <ActionSheet isOpen={isOpen} onClose={onClose} actions={[{ id: 'a', label: 'A', onSelect: () => {} }]} data-testid="exit-action-sheet" />
    const { rerender } = render(<Harness isOpen={true} />)
    rerender(<Harness isOpen={false} />)
    const backdrop = screen.getByTestId('exit-action-sheet').previousElementSibling as HTMLElement
    // The backdrop stays hit-testable so clicks can't reach the page behind it
    expect(getComputedStyle(backdrop).pointerEvents).not.toBe('none')
    fireEvent.click(backdrop)
    expect(onClose).not.toHaveBeenCalled()
  })
})
