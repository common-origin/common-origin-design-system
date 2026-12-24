import { render, screen, fireEvent, cleanup, act } from '@testing-library/react'
import type { ReactNode } from 'react'
import { axe, toHaveNoViolations } from 'jest-axe'
import { Modal, type ModalProps, type ModalAction } from './Modal'
import { Sheet } from '../Sheet'
import tokens from '@/styles/tokens.json'
import { EXIT_DURATION_MS } from '../../../lib/usePresence'

expect.extend(toHaveNoViolations)

// createPortal renders into document.body by default which works fine with RTL
describe('Modal', () => {
  const mockOnClose = jest.fn()
  const mockPrimaryAction = jest.fn()
  const mockSecondaryAction = jest.fn()

  const defaultActions: ModalAction[] = [
    { label: 'Cancel', onClick: mockSecondaryAction, variant: 'secondary' },
    { label: 'Confirm', onClick: mockPrimaryAction, variant: 'primary' },
  ]

  const defaultProps: ModalProps = {
    isOpen: true,
    onClose: mockOnClose,
    title: 'Test Modal',
    children: <p>Modal body content</p>,
  }

  const renderModal = (props: Partial<ModalProps> = {}) => {
    return render(<Modal {...defaultProps} {...props} />)
  }

  afterEach(() => {
    jest.clearAllMocks()
    cleanup()
    document.body.style.overflow = ''
  })

  // -------------------------------------------------------------------------
  // Basic Rendering
  // -------------------------------------------------------------------------
  describe('Basic Rendering', () => {
    it('renders the modal when isOpen is true', () => {
      renderModal()
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })

    // The portal leaves the region, so the region is carried to it (#226)
    it('takes data-co-motion="reduced" from the region it is used in, onto the portalled overlay and dialog', () => {
      render(
        <div data-co-motion="reduced">
          <Modal {...defaultProps} />
        </div>
      )
      expect(screen.getByRole('dialog')).toHaveAttribute('data-co-motion', 'reduced')
      expect(screen.getByTestId('modal-overlay')).toHaveAttribute('data-co-motion', 'reduced')
    })

    it('has no data-co-motion outside a region', () => {
      renderModal()
      expect(screen.getByRole('dialog')).not.toHaveAttribute('data-co-motion')
      expect(screen.getByTestId('modal-overlay')).not.toHaveAttribute('data-co-motion')
    })

    it('does not render when isOpen is false', () => {
      renderModal({ isOpen: false })
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('renders the title', () => {
      renderModal()
      expect(screen.getByText('Test Modal')).toBeInTheDocument()
    })

    it('renders children content', () => {
      renderModal()
      expect(screen.getByText('Modal body content')).toBeInTheDocument()
    })

    it('renders the close button', () => {
      renderModal({ 'data-testid': 'my-modal' })
      expect(screen.getByTestId('my-modal-close')).toBeInTheDocument()
    })

    it('renders without actions by default', () => {
      renderModal()
      expect(screen.queryByTestId('modal-footer')).not.toBeInTheDocument()
    })
  })

  // -------------------------------------------------------------------------
  // Actions / Footer
  // -------------------------------------------------------------------------
  describe('Actions', () => {
    it('renders footer when actions are provided', () => {
      renderModal({ actions: defaultActions })
      expect(screen.getByText('Cancel')).toBeInTheDocument()
      expect(screen.getByText('Confirm')).toBeInTheDocument()
    })

    it('calls the correct callback when an action is clicked', () => {
      renderModal({ actions: defaultActions })
      fireEvent.click(screen.getByText('Confirm'))
      expect(mockPrimaryAction).toHaveBeenCalledTimes(1)
    })

    it('renders disabled actions', () => {
      renderModal({
        actions: [{ label: 'Disabled', onClick: jest.fn(), disabled: true }],
      })
      expect(screen.getByText('Disabled')).toBeDisabled()
    })

    it('does not render footer when actions array is empty', () => {
      renderModal({ actions: [] })
      expect(screen.queryByTestId('modal-footer')).not.toBeInTheDocument()
    })
  })

  // -------------------------------------------------------------------------
  // Close behaviour
  // -------------------------------------------------------------------------
  describe('Close behaviour', () => {
    it('calls onClose when the close button is clicked', () => {
      renderModal({ 'data-testid': 'modal' })
      fireEvent.click(screen.getByTestId('modal-close'))
      expect(mockOnClose).toHaveBeenCalledTimes(1)
    })

    it('calls onClose when overlay is clicked', () => {
      renderModal({ 'data-testid': 'modal' })
      fireEvent.click(screen.getByTestId('modal-overlay'))
      expect(mockOnClose).toHaveBeenCalledTimes(1)
    })

    it('uses the overlay token for the backdrop', () => {
      renderModal({ 'data-testid': 'modal' })
      expect(screen.getByTestId('modal-overlay')).toHaveStyle({
        backgroundColor: tokens.semantic.surface.scrim,
      })
    })

    it('puts the backdrop and dialog on the modal layer, backdrop first', () => {
      renderModal({ 'data-testid': 'modal' })
      const backdrop = screen.getByTestId('modal-overlay')
      const dialog = screen.getByRole('dialog')
      const { modal } = tokens.semantic.layer
      expect(backdrop).toHaveStyle({ zIndex: modal })
      expect(dialog).toHaveStyle({ zIndex: modal })
      // Same z-index: the dialog paints above the backdrop because it comes later in the DOM
      expect(backdrop.compareDocumentPosition(dialog) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    })

    it('does not call onClose on overlay click when closeOnOverlayClick is false', () => {
      renderModal({ closeOnOverlayClick: false, 'data-testid': 'modal' })
      fireEvent.click(screen.getByTestId('modal-overlay'))
      expect(mockOnClose).not.toHaveBeenCalled()
    })

    it('calls onClose on Escape key', () => {
      renderModal()
      fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
      expect(mockOnClose).toHaveBeenCalledTimes(1)
    })

    it('does not call onClose on Escape when closeOnEscape is false', () => {
      renderModal({ closeOnEscape: false })
      fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
      expect(mockOnClose).not.toHaveBeenCalled()
    })
  })

  // -------------------------------------------------------------------------
  // Size variants
  // -------------------------------------------------------------------------
  describe('Sizes', () => {
    it('applies data-testid correctly for each size', () => {
      const { rerender } = render(
        <Modal {...defaultProps} size="small" data-testid="modal" />,
      )
      expect(screen.getByTestId('modal')).toBeInTheDocument()

      rerender(<Modal {...defaultProps} size="medium" data-testid="modal" />)
      expect(screen.getByTestId('modal')).toBeInTheDocument()

      rerender(<Modal {...defaultProps} size="large" data-testid="modal" />)
      expect(screen.getByTestId('modal')).toBeInTheDocument()
    })
  })

  // -------------------------------------------------------------------------
  // Accessibility
  // -------------------------------------------------------------------------
  describe('Accessibility', () => {
    it('sets role="dialog" and aria-modal="true"', () => {
      renderModal()
      const dialog = screen.getByRole('dialog')
      expect(dialog).toHaveAttribute('aria-modal', 'true')
    })

    it('has aria-label defaulting to the title', () => {
      renderModal()
      expect(screen.getByRole('dialog')).toHaveAttribute('aria-label', 'Test Modal')
    })

    it('accepts a custom aria-label', () => {
      renderModal({ 'aria-label': 'Custom label' })
      expect(screen.getByRole('dialog')).toHaveAttribute('aria-label', 'Custom label')
    })

    it('has aria-labelledby pointing to the title element', () => {
      renderModal({ 'data-testid': 'a11y-modal' })
      const dialog = screen.getByRole('dialog')
      expect(dialog).toHaveAttribute('aria-labelledby', 'a11y-modal-title')
    })

    it('accepts aria-describedby', () => {
      renderModal({ 'aria-describedby': 'desc-id' })
      expect(screen.getByRole('dialog')).toHaveAttribute('aria-describedby', 'desc-id')
    })

    it('locks body scroll when open', () => {
      renderModal()
      expect(document.body.style.overflow).toBe('hidden')
    })

    it('restores body scroll when closed', () => {
      const { rerender } = render(<Modal {...defaultProps} isOpen={true} />)
      expect(document.body.style.overflow).toBe('hidden')

      rerender(<Modal {...defaultProps} isOpen={false} />)
      expect(document.body.style.overflow).toBe('')
    })

    it('should have no axe violations', async () => {
      const { container } = renderModal({ actions: defaultActions })
      const results = await axe(container)
      expect(results).toHaveNoViolations()
    })
  })

  // -------------------------------------------------------------------------
  // data-testid propagation
  // -------------------------------------------------------------------------
  describe('data-testid', () => {
    it('propagates data-testid to sub-elements', () => {
      renderModal({ 'data-testid': 'dt', actions: defaultActions })
      expect(screen.getByTestId('dt')).toBeInTheDocument()
      expect(screen.getByTestId('dt-overlay')).toBeInTheDocument()
      expect(screen.getByTestId('dt-close')).toBeInTheDocument()
      expect(screen.getByTestId('dt-body')).toBeInTheDocument()
      expect(screen.getByTestId('dt-footer')).toBeInTheDocument()
      expect(screen.getByTestId('dt-action-0')).toBeInTheDocument()
      expect(screen.getByTestId('dt-action-1')).toBeInTheDocument()
    })
  })
})

describe('Modal exit', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())

  const ui = (isOpen: boolean) => <Modal isOpen={isOpen} onClose={() => {}} title="Exit" data-testid="exit-modal">Body</Modal>

  it('stays mounted, faded and hidden from assistive technology while it exits', () => {
    const { rerender } = render(ui(true))
    rerender(ui(false))
    const exiting = screen.getByTestId('exit-modal')
    expect(exiting).toHaveAttribute('aria-hidden', 'true')
    // inert takes the exiting panel's controls out of the tab order
    expect(exiting).toHaveAttribute('inert')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    act(() => jest.advanceTimersByTime(EXIT_DURATION_MS))
    expect(screen.queryByTestId('exit-modal')).not.toBeInTheDocument()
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
        <Modal isOpen={isOpen} onClose={() => {}} title="Exit" data-testid="exit-modal">Body</Modal>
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
    const Harness = ({ isOpen }: { isOpen: boolean }) => <Modal isOpen={isOpen} onClose={onClose} title="Exit" data-testid="exit-modal">Body</Modal>
    const { rerender } = render(<Harness isOpen={true} />)
    rerender(<Harness isOpen={false} />)
    const backdrop = screen.getByTestId('exit-modal-overlay')
    // The backdrop stays hit-testable so clicks can't reach the page behind it
    expect(getComputedStyle(backdrop).pointerEvents).not.toBe('none')
    fireEvent.click(backdrop)
    expect(onClose).not.toHaveBeenCalled()
  })
})

// #452: keys reach the modal from the moment it opens, wherever focus is
describe('Modal keys as it opens', () => {
  const Harness = ({ isOpen, onClose, inner }: { isOpen: boolean; onClose: () => void; inner?: ReactNode }) => (
    <>
      <button>Trigger</button>
      <Modal isOpen={isOpen} onClose={onClose} title="Keys">
        <button>Inside</button>
        {inner}
      </Modal>
    </>
  )

  afterEach(() => {
    document.body.style.overflow = ''
  })

  it('moves focus in as it opens, with no wait', () => {
    const { rerender } = render(<Harness isOpen={false} onClose={() => {}} />)
    screen.getByText('Trigger').focus()
    rerender(<Harness isOpen={true} onClose={() => {}} />)
    expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement)
  })

  it('closes on Escape pressed the moment it opens, while focus is still on the trigger', () => {
    const onClose = jest.fn()
    const { rerender } = render(<Harness isOpen={false} onClose={onClose} />)
    const trigger = screen.getByText('Trigger')
    trigger.focus()
    rerender(<Harness isOpen={true} onClose={onClose} />)
    fireEvent.keyDown(trigger, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('brings focus back in when Tab is pressed from the page behind it', () => {
    render(<Harness isOpen={true} onClose={() => {}} />)
    const trigger = screen.getByText('Trigger')
    trigger.focus()
    fireEvent.keyDown(trigger, { key: 'Tab' })
    expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement)
  })

  it('stays open when a control inside handles Escape itself', () => {
    const onClose = jest.fn()
    const inner = <input aria-label="Handles Escape" onKeyDown={e => e.key === 'Escape' && e.preventDefault()} />
    render(<Harness isOpen={true} onClose={onClose} inner={inner} />)
    fireEvent.keyDown(screen.getByLabelText('Handles Escape'), { key: 'Escape' })
    expect(onClose).not.toHaveBeenCalled()
  })

  it('stops listening once it closes', () => {
    const onClose = jest.fn()
    const { rerender } = render(<Harness isOpen={true} onClose={onClose} />)
    rerender(<Harness isOpen={false} onClose={onClose} />)
    fireEvent.keyDown(document.body, { key: 'Escape' })
    expect(onClose).not.toHaveBeenCalled()
  })
})

// #452: with one overlay opened over another, only the top one answers keys
describe('Modal over a Sheet', () => {
  const Stacked = ({ modalOpen, onSheetClose, onModalClose }: { modalOpen: boolean; onSheetClose: () => void; onModalClose: () => void }) => (
    <>
      <Sheet isOpen onClose={onSheetClose} title="Sheet">
        <button>In sheet</button>
      </Sheet>
      <Modal isOpen={modalOpen} onClose={onModalClose} title="Confirm">
        <button>First in modal</button>
        <button>Second in modal</button>
      </Modal>
    </>
  )

  afterEach(() => {
    document.body.style.overflow = ''
  })

  it('closes only the modal on Escape', () => {
    const onSheetClose = jest.fn()
    const onModalClose = jest.fn()
    const { rerender } = render(<Stacked modalOpen={false} onSheetClose={onSheetClose} onModalClose={onModalClose} />)
    rerender(<Stacked modalOpen onSheetClose={onSheetClose} onModalClose={onModalClose} />)
    fireEvent.keyDown(document.activeElement as Element, { key: 'Escape' })
    expect(onModalClose).toHaveBeenCalledTimes(1)
    expect(onSheetClose).not.toHaveBeenCalled()
  })

  it('keeps Tab inside the modal, not the sheet below it', () => {
    const { rerender } = render(<Stacked modalOpen={false} onSheetClose={() => {}} onModalClose={() => {}} />)
    rerender(<Stacked modalOpen onSheetClose={() => {}} onModalClose={() => {}} />)
    const first = screen.getByText('First in modal')
    first.focus()
    // Tab from the first control is the browser's to move, so nothing may cancel it or move focus
    expect(fireEvent.keyDown(first, { key: 'Tab' })).toBe(true)
    expect(document.activeElement).toBe(first)
  })

  it('counts a modal rendered inside the sheet as above it, when both open in the same render', () => {
    const onSheetClose = jest.fn()
    const onModalClose = jest.fn()
    render(
      <Sheet isOpen onClose={onSheetClose} title="Sheet">
        <button>In sheet</button>
        <Modal isOpen onClose={onModalClose} title="Nested">
          <button>In modal</button>
        </Modal>
      </Sheet>,
    )
    fireEvent.keyDown(document.body, { key: 'Escape' })
    expect(onModalClose).toHaveBeenCalledTimes(1)
    expect(onSheetClose).not.toHaveBeenCalled()
  })

  it('gives the keys back to the sheet once the modal closes', () => {
    const onSheetClose = jest.fn()
    const { rerender } = render(<Stacked modalOpen onSheetClose={onSheetClose} onModalClose={() => {}} />)
    rerender(<Stacked modalOpen={false} onSheetClose={onSheetClose} onModalClose={() => {}} />)
    fireEvent.keyDown(document.body, { key: 'Escape' })
    expect(onSheetClose).toHaveBeenCalledTimes(1)
  })
})
