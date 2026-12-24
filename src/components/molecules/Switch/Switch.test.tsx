import React, { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe, toHaveNoViolations } from 'jest-axe'
import { Switch } from './Switch'

expect.extend(toHaveNoViolations)

function Controlled({ initial = false, onToggle }: { initial?: boolean; onToggle?: (on: boolean) => void }) {
  const [on, setOn] = useState(initial)
  return (
    <Switch
      label="Use soon"
      checked={on}
      onChange={(e) => {
        setOn(e.target.checked)
        onToggle?.(e.target.checked)
      }}
    />
  )
}

describe('Switch', () => {
  it('is a switch named by its visible label', () => {
    render(<Switch label="Use soon" />)
    const control = screen.getByRole('switch', { name: 'Use soon' })
    expect(control).toHaveAttribute('type', 'checkbox')
    expect(screen.getByText('Use soon')).toBeVisible()
  })

  it('is off by default and on when checked', () => {
    const { rerender } = render(<Switch label="Use soon" />)
    expect(screen.getByRole('switch')).not.toBeChecked()
    rerender(<Switch label="Use soon" checked />)
    expect(screen.getByRole('switch')).toBeChecked()
  })

  it('turns on and off when its row is clicked', async () => {
    const user = userEvent.setup()
    const onToggle = jest.fn()
    render(<Controlled onToggle={onToggle} />)
    await user.click(screen.getByText('Use soon'))
    expect(screen.getByRole('switch')).toBeChecked()
    await user.click(screen.getByText('Use soon'))
    expect(screen.getByRole('switch')).not.toBeChecked()
    expect(onToggle.mock.calls).toEqual([[true], [false]])
  })

  it('toggles with Space and is reached with Tab', async () => {
    const user = userEvent.setup()
    render(<Controlled />)
    await user.tab()
    expect(screen.getByRole('switch')).toHaveFocus()
    await user.keyboard(' ')
    expect(screen.getByRole('switch')).toBeChecked()
  })

  it('does not change when disabled', async () => {
    const user = userEvent.setup()
    const onChange = jest.fn()
    render(<Switch label="Use soon" disabled onChange={onChange} />)
    expect(screen.getByRole('switch')).toBeDisabled()
    await user.click(screen.getByText('Use soon'))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('describes itself with its helper text', () => {
    render(<Switch label="Use soon" helperText="Moves it to the top of the list" aria-describedby="extra" />)
    const control = screen.getByRole('switch')
    const ids = control.getAttribute('aria-describedby')!.split(' ')
    expect(ids).toContain('extra')
    expect(document.getElementById(ids[1])).toHaveTextContent('Moves it to the top of the list')
  })

  it('passes id, name, data-testid and its ref to the input', () => {
    const ref = React.createRef<HTMLInputElement>()
    render(<Switch label="Use soon" id="use-soon" name="useSoon" data-testid="sw" ref={ref} />)
    const control = screen.getByTestId('sw')
    expect(control).toHaveAttribute('id', 'use-soon')
    expect(control).toHaveAttribute('name', 'useSoon')
    expect(ref.current).toBe(control)
  })

  it('takes an aria-label that tells repeated switches apart', () => {
    render(<Switch label="Use soon" aria-label="Use soon: Rice" />)
    expect(screen.getByRole('switch', { name: 'Use soon: Rice' })).toBeInTheDocument()
  })

  it('can put its label on the left', () => {
    render(<Switch label="Use soon" labelPosition="left" />)
    expect(screen.getByRole('switch', { name: 'Use soon' })).toBeInTheDocument()
  })

  it('has no accessibility violations, on, off and disabled', async () => {
    const { container } = render(
      <div>
        <Switch label="Off" />
        <Switch label="On" checked onChange={() => {}} />
        <Switch label="Disabled" disabled helperText="Not available" />
      </div>
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
