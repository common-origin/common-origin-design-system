import { useState } from 'react'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe, toHaveNoViolations } from 'jest-axe'
import { Popover } from './Popover'
import { Button } from '../../atoms/Button'

expect.extend(toHaveNoViolations)

const closed = () => waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

function Example({ label, onOpenChange }: { label?: string; onOpenChange?: (open: boolean) => void }) {
  return (
    <>
      <button type="button">Before</button>
      <Popover
        trigger={<Button variant="secondary">Details</Button>}
        label={label}
        onOpenChange={onOpenChange}
        data-testid="popover"
      >
        <p>Swapped in a fish dish because you asked for more variety.</p>
        <a href="#prefs">Change preferences</a>
      </Popover>
      <button type="button">After</button>
      <p data-testid="outside">Outside</p>
    </>
  )
}

const trigger = () => screen.getByRole('button', { name: 'Details' })

describe('Popover', () => {
  describe('the trigger', () => {
    it('announces the dialog it controls', async () => {
      const user = userEvent.setup()
      render(<Example />)
      expect(trigger()).toHaveAttribute('aria-haspopup', 'dialog')
      expect(trigger()).toHaveAttribute('aria-expanded', 'false')
      expect(trigger()).not.toHaveAttribute('aria-controls')

      await user.click(trigger())
      const dialog = screen.getByRole('dialog')
      expect(trigger()).toHaveAttribute('aria-expanded', 'true')
      expect(trigger()).toHaveAttribute('aria-controls', dialog.id)
    })

    it('opens on a click and closes on a second click', async () => {
      const user = userEvent.setup()
      const onOpenChange = jest.fn()
      render(<Example onOpenChange={onOpenChange} />)
      await user.click(trigger())
      expect(screen.getByRole('dialog')).toBeInTheDocument()
      await user.click(trigger())
      await closed()
      expect(onOpenChange.mock.calls).toEqual([[true], [false]])
    })

    it.each(['{Enter}', ' '])('opens from the keyboard with %s', async (key) => {
      const user = userEvent.setup()
      render(<Example />)
      trigger().focus()
      await user.keyboard(key)
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })
  })

  describe('the panel', () => {
    it('is a non-modal dialog named by its trigger', async () => {
      const user = userEvent.setup()
      render(<Example />)
      await user.click(trigger())
      const dialog = screen.getByRole('dialog', { name: 'Details' })
      expect(dialog).not.toHaveAttribute('aria-modal')
    })

    it('takes its name from label when one is given', async () => {
      const user = userEvent.setup()
      render(<Example label="Why this was suggested" />)
      await user.click(trigger())
      expect(screen.getByRole('dialog', { name: 'Why this was suggested' })).toBeInTheDocument()
    })

    it('takes focus when it opens, so the content is read', async () => {
      const user = userEvent.setup()
      render(<Example />)
      trigger().focus()
      await user.keyboard('{Enter}')
      expect(screen.getByRole('dialog')).toHaveFocus()
    })

    it('leaves focus alone when it opens without the trigger', () => {
      render(
        <Popover trigger={<button type="button">Details</button>} defaultOpen>
          Content
        </Popover>
      )
      expect(screen.getByRole('dialog')).toBeInTheDocument()
      expect(screen.getByRole('dialog')).not.toHaveFocus()
    })

    it('follows the open prop when controlled', () => {
      function Controlled() {
        const [open, setOpen] = useState(false)
        return (
          <>
            <button type="button" onClick={() => setOpen(true)}>
              Show
            </button>
            <Popover trigger={<button type="button">Details</button>} open={open} onOpenChange={setOpen}>
              Content
            </Popover>
          </>
        )
      }
      render(<Controlled />)
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      fireEvent.click(screen.getByRole('button', { name: 'Show' }))
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })

    it('keeps a click inside it from closing it', async () => {
      const user = userEvent.setup()
      render(<Example />)
      await user.click(trigger())
      await user.click(screen.getByText(/Swapped in a fish dish/))
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })
  })

  describe('closing', () => {
    it('closes on Escape and returns focus to the trigger', async () => {
      const user = userEvent.setup()
      render(<Example />)
      await user.click(trigger())
      await user.tab()
      expect(screen.getByRole('link', { name: 'Change preferences' })).toHaveFocus()
      await user.keyboard('{Escape}')
      await closed()
      expect(trigger()).toHaveFocus()
    })

    it('closes on Escape while focus is on the trigger', async () => {
      const user = userEvent.setup()
      render(<Example />)
      await user.click(trigger())
      trigger().focus()
      await user.keyboard('{Escape}')
      await closed()
      expect(trigger()).toHaveFocus()
    })

    it('does not swallow Escape when it is closed', () => {
      const onKeyDown = jest.fn()
      document.addEventListener('keydown', onKeyDown)
      try {
        render(<Example />)
        fireEvent.keyDown(trigger(), { key: 'Escape' })
        expect(onKeyDown).toHaveBeenCalled()
      } finally {
        document.removeEventListener('keydown', onKeyDown)
      }
    })

    it('closes on a press outside, and focus goes where the press put it', async () => {
      const user = userEvent.setup()
      render(<Example />)
      await user.click(trigger())
      await user.click(screen.getByRole('button', { name: 'After' }))
      await closed()
      expect(screen.getByRole('button', { name: 'After' })).toHaveFocus()
    })

    it('returns focus to the trigger when a press outside lands on nothing focusable', async () => {
      jest.useFakeTimers()
      try {
        render(<Example />)
        fireEvent.click(trigger())
        expect(screen.getByRole('dialog')).toHaveFocus()
        fireEvent.pointerDown(screen.getByTestId('outside'))
        // The browser blurs to the body when a press lands on plain content
        ;(document.activeElement as HTMLElement).blur()
        act(() => {
          jest.runOnlyPendingTimers()
        })
        expect(trigger()).toHaveFocus()
      } finally {
        jest.useRealTimers()
      }
    })

    it('returns focus from the panel to the trigger when the trigger closes it', () => {
      render(<Example />)
      fireEvent.click(trigger())
      expect(screen.getByRole('dialog')).toHaveFocus()
      // Safari doesn't focus a button on a press, so focus is still in the panel at the click
      fireEvent.click(trigger())
      expect(trigger()).toHaveFocus()
    })

    it('scrolls inside itself rather than running past the viewport', async () => {
      const user = userEvent.setup()
      render(<Example />)
      await user.click(trigger())
      const style = getComputedStyle(screen.getByRole('dialog'))
      expect(style.overflowY).toBe('auto')
      expect(style.maxHeight).toMatch(/100vh/)
      expect(style.maxHeight).toContain('--co-floating-available-height')
    })

    it('fits the room between the trigger and the viewport edge on its side', async () => {
      const user = userEvent.setup()
      const rect = (top: number, height: number) =>
        ({ top, bottom: top + height, left: 100, right: 200, width: 100, height, x: 100, y: top, toJSON: () => ({}) }) as DOMRect
      render(<Example />)
      jest.spyOn(trigger(), 'getBoundingClientRect').mockReturnValue(rect(400, 32))
      jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
        return this.getAttribute('role') === 'dialog' ? rect(0, 600) : rect(400, 32)
      })
      Object.defineProperty(window, 'innerHeight', { configurable: true, value: 800 })
      try {
        await user.click(trigger())
        const dialog = screen.getByRole('dialog')
        // 600px doesn't fit below (360px) and there's more room above, so it flips: 400px above the
        // trigger, less the 4px gap and the 8px margin
        expect(dialog.dataset.side).toBe('top')
        expect(dialog.style.getPropertyValue('--co-floating-available-height')).toBe('388px')
      } finally {
        jest.restoreAllMocks()
      }
    })

    it('closes when focus moves past its content', async () => {
      const user = userEvent.setup()
      render(<Example />)
      await user.click(trigger())
      await user.tab() // the link
      await user.tab() // After
      await closed()
      expect(screen.getByRole('button', { name: 'After' })).toHaveFocus()
    })

    it('stays open when Shift+Tab moves focus from the panel to the trigger', async () => {
      const user = userEvent.setup()
      render(<Example />)
      await user.click(trigger())
      await user.tab({ shift: true })
      expect(trigger()).toHaveFocus()
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })

    it('closes when the page scrolls, returning focus that was inside it', async () => {
      const user = userEvent.setup()
      render(<Example />)
      await user.click(trigger())
      fireEvent.scroll(window)
      await closed()
      expect(trigger()).toHaveFocus()
    })
  })

  it('has no accessibility violations, closed or open', async () => {
    const user = userEvent.setup()
    const { container } = render(<Example />)
    expect(await axe(container)).toHaveNoViolations()
    await user.click(trigger())
    expect(await axe(container)).toHaveNoViolations()
  })
})
