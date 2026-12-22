import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { AILabel } from './AILabel'

describe('AILabel', () => {
  it('says "Suggested" by default', () => {
    render(<AILabel data-testid="marker" />)
    expect(screen.getByTestId('marker')).toHaveTextContent(/^Suggested$/)
  })

  it('says "Will be removed" for a proposed removal', () => {
    render(<AILabel kind="removal" data-testid="marker" />)
    expect(screen.getByTestId('marker')).toHaveTextContent(/^Will be removed$/)
  })

  it('shows the AI icon, hidden from assistive technology', () => {
    render(<AILabel data-testid="marker" />)
    const svg = screen.getByTestId('marker').querySelector('svg')
    expect(svg).not.toBeNull()
    expect(svg?.closest('[aria-hidden="true"]')).not.toBeNull()
  })

  it('is plain text: not interactive and not a live region', () => {
    render(<AILabel data-testid="marker" />)
    const marker = screen.getByTestId('marker')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(marker).not.toHaveAttribute('aria-live')
  })

  describe('with an explanation', () => {
    const explanation = <p>Swapped in a fish dish because you asked for more variety.</p>

    it('is a button that opens the explanation, and Escape returns focus to it', async () => {
      const user = userEvent.setup()
      render(<AILabel explanation={explanation} data-testid="marker" />)
      const button = screen.getByRole('button', { name: 'Suggested' })
      expect(button).toBe(screen.getByTestId('marker'))
      expect(button).toHaveAttribute('type', 'button')
      expect(button).toHaveAttribute('aria-expanded', 'false')

      button.focus()
      await user.keyboard('{Enter}')
      const dialog = screen.getByRole('dialog', { name: 'Suggested' })
      expect(dialog).toHaveTextContent('Swapped in a fish dish')
      expect(dialog).toHaveFocus()
      expect(button).toHaveAttribute('aria-expanded', 'true')

      await user.keyboard('{Escape}')
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
      expect(button).toHaveFocus()
    })

    it('opens from the pointer', async () => {
      const user = userEvent.setup()
      render(<AILabel kind="removal" explanation={explanation} />)
      await user.click(screen.getByRole('button', { name: 'Will be removed' }))
      expect(screen.getByRole('dialog', { name: 'Will be removed' })).toBeInTheDocument()
    })

    it('stays plain text when the explanation is empty', () => {
      render(<AILabel explanation={null} />)
      expect(screen.queryByRole('button')).not.toBeInTheDocument()
    })

    it('has no accessibility violations, closed or open', async () => {
      const user = userEvent.setup()
      const { container } = render(
        <ul>
          <li>
            Tuesday: Lemon fish <AILabel size="small" explanation={explanation} />
          </li>
        </ul>
      )
      expect(await axe(container)).toHaveNoViolations()
      await user.click(screen.getByRole('button', { name: 'Suggested' }))
      expect(await axe(container)).toHaveNoViolations()
    })
  })

  it.each(['small', 'medium'] as const)('renders at the %s size', (labelSize) => {
    render(<AILabel size={labelSize} data-testid="marker" />)
    expect(screen.getByTestId('marker')).toHaveTextContent('Suggested')
  })

  it('has no accessibility violations for either kind', async () => {
    const { container } = render(
      <ul>
        <li>
          Tuesday: Lemon fish <AILabel />
        </li>
        <li>
          Wednesday: Leftovers <AILabel kind="removal" size="small" />
        </li>
      </ul>
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
