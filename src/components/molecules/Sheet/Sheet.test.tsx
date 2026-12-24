import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import type { ReactNode } from 'react'
import { axe, toHaveNoViolations } from 'jest-axe'
import userEvent from '@testing-library/user-event'
import { Sheet } from './Sheet'
import tokens from '@/styles/tokens.json'
import { EXIT_DURATION_MS } from '../../../lib/usePresence'

expect.extend(toHaveNoViolations)

describe('Sheet', () => {
  const mockOnClose = jest.fn()
  
  beforeEach(() => {
    mockOnClose.mockClear()
    // Reset body overflow
    document.body.style.overflow = ''
  })
  
  afterEach(() => {
    // Clean up body overflow
    document.body.style.overflow = ''
  })
  
  describe('Basic Rendering', () => {
    it('should render when isOpen is true', () => {
      render(
        <Sheet isOpen={true} onClose={mockOnClose}>
          <div>Sheet Content</div>
        </Sheet>
      )
      
      expect(screen.getByRole('dialog')).toBeInTheDocument()
      expect(screen.getByText('Sheet Content')).toBeInTheDocument()
    })
    
    it('should not render when isOpen is false', () => {
      render(
        <Sheet isOpen={false} onClose={mockOnClose}>
          <div>Sheet Content</div>
        </Sheet>
      )
      
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    
    it('should render overlay when open', () => {
      render(
        <Sheet isOpen={true} onClose={mockOnClose} data-testid="sheet">
          Content
        </Sheet>
      )
      
      expect(screen.getByTestId('sheet-overlay')).toBeInTheDocument()
    })

    it('puts the backdrop and panel on the overlay layer, backdrop first', () => {
      render(
        <Sheet isOpen={true} onClose={mockOnClose} data-testid="sheet">
          Content
        </Sheet>
      )
      const backdrop = screen.getByTestId('sheet-overlay')
      const panel = screen.getByRole('dialog')
      const { overlay } = tokens.semantic.layer
      expect(backdrop).toHaveStyle({ zIndex: overlay })
      expect(panel).toHaveStyle({ zIndex: overlay })
      expect(backdrop.compareDocumentPosition(panel) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
      // The overlay layer pairs with the overlay elevation (decision 0013). jsdom can't
      // compute multi-part box-shadows, so read the rule styled-components injected.
      const css = Array.from(document.querySelectorAll('style'))
        .map((style) => style.textContent)
        .join('')
        .replace(/\s+/g, '')
      const shadow = tokens.semantic.elevation.overlay.replace(/\s+/g, '')
      const panelHasShadow = Array.from(panel.classList).some((cls) =>
        new RegExp(`\\.${cls}\\{[^}]*box-shadow:${shadow.replace(/[().,-]/g, '\\$&')}`).test(css)
      )
      expect(panelHasShadow).toBe(true)
    })

    it('uses the overlay token for the backdrop', () => {
      render(
        <Sheet isOpen={true} onClose={mockOnClose} data-testid="sheet">
          Content
        </Sheet>
      )

      expect(screen.getByTestId('sheet-overlay')).toHaveStyle({
        backgroundColor: tokens.semantic.surface.scrim,
      })
    })
    
    it('should apply data-testid correctly', () => {
      render(
        <Sheet isOpen={true} onClose={mockOnClose} data-testid="custom-sheet">
          Content
        </Sheet>
      )
      
      expect(screen.getByTestId('custom-sheet')).toBeInTheDocument()
      expect(screen.getByTestId('custom-sheet-overlay')).toBeInTheDocument()
    })
    
    it('should render with title', () => {
      render(
        <Sheet isOpen={true} onClose={mockOnClose} title="My Sheet">
          Content
        </Sheet>
      )
      
      const dialog = screen.getByRole('dialog')
      expect(dialog).toHaveAttribute('aria-label', 'My Sheet')
    })
  })
  
  describe('Positioning', () => {
    it('should render in right position by default', () => {
      const { container } = render(
        <Sheet isOpen={true} onClose={mockOnClose}>
          Content
        </Sheet>
      )
      
      const dialog = screen.getByRole('dialog')
      const styles = window.getComputedStyle(dialog)
      expect(styles.position).toBe('fixed')
    })
    
    it('should render in left position', () => {
      render(
        <Sheet isOpen={true} onClose={mockOnClose} position="left">
          Content
        </Sheet>
      )
      
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })
    
    it('should render in top position', () => {
      render(
        <Sheet isOpen={true} onClose={mockOnClose} position="top">
          Content
        </Sheet>
      )
      
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })
    
    it('should render in bottom position', () => {
      render(
        <Sheet isOpen={true} onClose={mockOnClose} position="bottom">
          Content
        </Sheet>
      )
      
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })
  })
  
  describe('Variants', () => {
    it('should render sheet variant by default', () => {
      render(
        <Sheet isOpen={true} onClose={mockOnClose}>
          Content
        </Sheet>
      )
      
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })
    
    it('should render drawer variant', () => {
      render(
        <Sheet isOpen={true} onClose={mockOnClose} variant="drawer">
          Content
        </Sheet>
      )
      
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })
  })
  
  describe('Size Configuration', () => {
    it('should apply custom width for side positions', () => {
      render(
        <Sheet 
          isOpen={true} 
          onClose={mockOnClose} 
          position="right"
          width="500px"
        >
          Content
        </Sheet>
      )
      
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })
    
    it('should apply custom height for top/bottom positions', () => {
      render(
        <Sheet 
          isOpen={true} 
          onClose={mockOnClose} 
          position="bottom"
          height="300px"
        >
          Content
        </Sheet>
      )
      
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })
  })
  
  describe('Overlay Click Behavior', () => {
    it('should close on overlay click by default', () => {
      render(
        <Sheet isOpen={true} onClose={mockOnClose} data-testid="sheet">
          Content
        </Sheet>
      )
      
      const overlay = screen.getByTestId('sheet-overlay')
      fireEvent.click(overlay)
      
      expect(mockOnClose).toHaveBeenCalledTimes(1)
    })
    
    it('should not close on overlay click when closeOnOverlayClick is false', () => {
      render(
        <Sheet 
          isOpen={true} 
          onClose={mockOnClose} 
          closeOnOverlayClick={false}
          data-testid="sheet"
        >
          Content
        </Sheet>
      )
      
      const overlay = screen.getByTestId('sheet-overlay')
      fireEvent.click(overlay)
      
      expect(mockOnClose).not.toHaveBeenCalled()
    })
    
    it('should not close when clicking inside the sheet', () => {
      render(
        <Sheet isOpen={true} onClose={mockOnClose}>
          <button>Inside Button</button>
        </Sheet>
      )
      
      const button = screen.getByText('Inside Button')
      fireEvent.click(button)
      
      expect(mockOnClose).not.toHaveBeenCalled()
    })
  })
  
  describe('Keyboard Interactions', () => {
    it('should close on Escape key by default', () => {
      render(
        <Sheet isOpen={true} onClose={mockOnClose}>
          Content
        </Sheet>
      )
      
      const dialog = screen.getByRole('dialog')
      fireEvent.keyDown(dialog, { key: 'Escape' })
      
      expect(mockOnClose).toHaveBeenCalledTimes(1)
    })
    
    it('should not close on Escape when closeOnEscape is false', () => {
      render(
        <Sheet 
          isOpen={true} 
          onClose={mockOnClose}
          closeOnEscape={false}
        >
          Content
        </Sheet>
      )
      
      const dialog = screen.getByRole('dialog')
      fireEvent.keyDown(dialog, { key: 'Escape' })
      
      expect(mockOnClose).not.toHaveBeenCalled()
    })
    
    it('should not close on other keys', () => {
      render(
        <Sheet isOpen={true} onClose={mockOnClose}>
          Content
        </Sheet>
      )
      
      const dialog = screen.getByRole('dialog')
      fireEvent.keyDown(dialog, { key: 'Enter' })
      fireEvent.keyDown(dialog, { key: 'Space' })
      
      expect(mockOnClose).not.toHaveBeenCalled()
    })
  })
  
  describe('Focus Management', () => {
    it('should focus the sheet when opened', async () => {
      const { rerender } = render(
        <Sheet isOpen={false} onClose={mockOnClose}>
          Content
        </Sheet>
      )
      
      rerender(
        <Sheet isOpen={true} onClose={mockOnClose}>
          Content
        </Sheet>
      )
      
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toHaveFocus()
      }, { timeout: 200 })
    })
    
    it('should trap focus within sheet with Tab key', () => {
      render(
        <Sheet isOpen={true} onClose={mockOnClose}>
          <button>First</button>
          <button>Second</button>
          <button>Third</button>
        </Sheet>
      )
      
      const buttons = screen.getAllByRole('button')
      const dialog = screen.getByRole('dialog')
      
      // Focus first button
      buttons[0].focus()
      expect(buttons[0]).toHaveFocus()
      
      // Tab from last button should cycle to first
      buttons[2].focus()
      fireEvent.keyDown(dialog, { key: 'Tab' })
      
      expect(buttons[0]).toHaveFocus()
    })
    
    it('should trap focus with Shift+Tab', () => {
      render(
        <Sheet isOpen={true} onClose={mockOnClose}>
          <button>First</button>
          <button>Second</button>
          <button>Third</button>
        </Sheet>
      )
      
      const buttons = screen.getAllByRole('button')
      const dialog = screen.getByRole('dialog')
      
      // Shift+Tab from first button should cycle to last
      buttons[0].focus()
      fireEvent.keyDown(dialog, { key: 'Tab', shiftKey: true })
      
      expect(buttons[2]).toHaveFocus()
    })
    
    it('should restore focus to previous element when closed', async () => {
      const trigger = document.createElement('button')
      trigger.textContent = 'Open Sheet'
      document.body.appendChild(trigger)
      trigger.focus()
      
      const { rerender } = render(
        <Sheet isOpen={true} onClose={mockOnClose}>
          Content
        </Sheet>
      )
      
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toHaveFocus()
      }, { timeout: 200 })
      
      rerender(
        <Sheet isOpen={false} onClose={mockOnClose}>
          Content
        </Sheet>
      )
      
      await waitFor(() => {
        expect(trigger).toHaveFocus()
      })
      
      document.body.removeChild(trigger)
    })
  })
  
  describe('Body Scroll Prevention', () => {
    it('should prevent body scroll when open', () => {
      render(
        <Sheet isOpen={true} onClose={mockOnClose}>
          Content
        </Sheet>
      )
      
      expect(document.body.style.overflow).toBe('hidden')
    })
    
    it('should restore body scroll when closed', () => {
      const { rerender } = render(
        <Sheet isOpen={true} onClose={mockOnClose}>
          Content
        </Sheet>
      )
      
      expect(document.body.style.overflow).toBe('hidden')
      
      rerender(
        <Sheet isOpen={false} onClose={mockOnClose}>
          Content
        </Sheet>
      )
      
      expect(document.body.style.overflow).toBe('')
    })
    
    it('should restore body scroll on unmount', () => {
      const { unmount } = render(
        <Sheet isOpen={true} onClose={mockOnClose}>
          Content
        </Sheet>
      )
      
      expect(document.body.style.overflow).toBe('hidden')
      
      unmount()
      
      expect(document.body.style.overflow).toBe('')
    })
  })
  
  describe('ARIA Attributes', () => {
    it('should have correct dialog role', () => {
      render(
        <Sheet isOpen={true} onClose={mockOnClose}>
          Content
        </Sheet>
      )
      
      const dialog = screen.getByRole('dialog')
      expect(dialog).toHaveAttribute('role', 'dialog')
    })
    
    it('should have aria-modal true', () => {
      render(
        <Sheet isOpen={true} onClose={mockOnClose}>
          Content
        </Sheet>
      )
      
      const dialog = screen.getByRole('dialog')
      expect(dialog).toHaveAttribute('aria-modal', 'true')
    })
    
    it('should use title for aria-label', () => {
      render(
        <Sheet isOpen={true} onClose={mockOnClose} title="Settings">
          Content
        </Sheet>
      )
      
      const dialog = screen.getByRole('dialog')
      expect(dialog).toHaveAttribute('aria-label', 'Settings')
    })
    
    it('should use custom aria-label', () => {
      render(
        <Sheet 
          isOpen={true} 
          onClose={mockOnClose} 
          aria-label="Custom Label"
        >
          Content
        </Sheet>
      )
      
      const dialog = screen.getByRole('dialog')
      expect(dialog).toHaveAttribute('aria-label', 'Custom Label')
    })
    
    it('should use default aria-label when none provided', () => {
      render(
        <Sheet isOpen={true} onClose={mockOnClose}>
          Content
        </Sheet>
      )
      
      const dialog = screen.getByRole('dialog')
      expect(dialog).toHaveAttribute('aria-label', 'Sheet dialog')
    })
    
    it('should support aria-describedby', () => {
      render(
        <>
          <div id="description">Sheet description</div>
          <Sheet 
            isOpen={true} 
            onClose={mockOnClose}
            aria-describedby="description"
          >
            Content
          </Sheet>
        </>
      )
      
      const dialog = screen.getByRole('dialog')
      expect(dialog).toHaveAttribute('aria-describedby', 'description')
    })
  })
  
  describe('Accessibility with jest-axe', () => {
    it('should not have accessibility violations in default state', async () => {
      const { container } = render(
        <Sheet isOpen={true} onClose={mockOnClose} title="Accessible Sheet">
          <h2>Content Title</h2>
          <p>Some content</p>
        </Sheet>
      )
      
      const results = await axe(container)
      expect(results).toHaveNoViolations()
    })
    
    it('should not have violations with right position', async () => {
      const { container } = render(
        <Sheet 
          isOpen={true} 
          onClose={mockOnClose} 
          position="right"
          title="Right Sheet"
        >
          Content
        </Sheet>
      )
      
      const results = await axe(container)
      expect(results).toHaveNoViolations()
    })
    
    it('should not have violations with left position', async () => {
      const { container } = render(
        <Sheet 
          isOpen={true} 
          onClose={mockOnClose} 
          position="left"
          title="Left Sheet"
        >
          Content
        </Sheet>
      )
      
      const results = await axe(container)
      expect(results).toHaveNoViolations()
    })
    
    it('should not have violations with top position', async () => {
      const { container } = render(
        <Sheet 
          isOpen={true} 
          onClose={mockOnClose} 
          position="top"
          title="Top Sheet"
        >
          Content
        </Sheet>
      )
      
      const results = await axe(container)
      expect(results).toHaveNoViolations()
    })
    
    it('should not have violations with bottom position', async () => {
      const { container } = render(
        <Sheet 
          isOpen={true} 
          onClose={mockOnClose} 
          position="bottom"
          title="Bottom Sheet"
        >
          Content
        </Sheet>
      )
      
      const results = await axe(container)
      expect(results).toHaveNoViolations()
    })
    
    it('should not have violations in drawer variant', async () => {
      const { container } = render(
        <Sheet 
          isOpen={true} 
          onClose={mockOnClose} 
          variant="drawer"
          title="Drawer"
        >
          Content
        </Sheet>
      )
      
      const results = await axe(container)
      expect(results).toHaveNoViolations()
    })
    
    it('should not have violations with interactive content', async () => {
      const { container } = render(
        <Sheet isOpen={true} onClose={mockOnClose} title="Interactive Sheet">
          <button>Close</button>
          <input type="text" aria-label="Search" />
          <a href="#test">Link</a>
        </Sheet>
      )
      
      const results = await axe(container)
      expect(results).toHaveNoViolations()
    })
  })
  
  describe('Edge Cases', () => {
    it('should handle rapid open/close transitions', () => {
      const { rerender } = render(
        <Sheet isOpen={false} onClose={mockOnClose}>
          Content
        </Sheet>
      )
      
      rerender(<Sheet isOpen={true} onClose={mockOnClose}>Content</Sheet>)
      rerender(<Sheet isOpen={false} onClose={mockOnClose}>Content</Sheet>)
      rerender(<Sheet isOpen={true} onClose={mockOnClose}>Content</Sheet>)
      
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })
    
    it('should handle empty content', () => {
      render(
        <Sheet isOpen={true} onClose={mockOnClose} title="Empty Sheet">
          {/* empty */}
        </Sheet>
      )
      
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })
    
    it('should handle complex nested content', () => {
      render(
        <Sheet isOpen={true} onClose={mockOnClose} title="Complex Sheet">
          <div>
            <div>
              <div>
                <button>Nested Button</button>
              </div>
            </div>
          </div>
        </Sheet>
      )
      
      expect(screen.getByText('Nested Button')).toBeInTheDocument()
    })
  })
})

describe('Sheet exit', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())

  const ui = (isOpen: boolean) => <Sheet isOpen={isOpen} onClose={() => {}} data-testid="exit-sheet">Body</Sheet>

  it('stays mounted, faded and hidden from assistive technology while it exits', () => {
    const { rerender } = render(ui(true))
    rerender(ui(false))
    const exiting = screen.getByTestId('exit-sheet')
    expect(exiting).toHaveAttribute('aria-hidden', 'true')
    // inert takes the exiting panel's controls out of the tab order
    expect(exiting).toHaveAttribute('inert')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    act(() => jest.advanceTimersByTime(EXIT_DURATION_MS))
    expect(screen.queryByTestId('exit-sheet')).not.toBeInTheDocument()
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
        <Sheet isOpen={isOpen} onClose={() => {}} data-testid="exit-sheet">Body</Sheet>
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
    const Harness = ({ isOpen }: { isOpen: boolean }) => <Sheet isOpen={isOpen} onClose={onClose} data-testid="exit-sheet">Body</Sheet>
    const { rerender } = render(<Harness isOpen={true} />)
    rerender(<Harness isOpen={false} />)
    const backdrop = screen.getByTestId('exit-sheet-overlay')
    // The backdrop stays hit-testable so clicks can't reach the page behind it
    expect(getComputedStyle(backdrop).pointerEvents).not.toBe('none')
    fireEvent.click(backdrop)
    expect(onClose).not.toHaveBeenCalled()
  })
})

// #452: keys reach the sheet from the moment it opens, wherever focus is
describe('Sheet keys as it opens', () => {
  const Harness = ({ isOpen, onClose, inner }: { isOpen: boolean; onClose: () => void; inner?: ReactNode }) => (
    <>
      <button>Trigger</button>
      <Sheet isOpen={isOpen} onClose={onClose} title="Keys">
        <button>Inside</button>
        {inner}
      </Sheet>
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
