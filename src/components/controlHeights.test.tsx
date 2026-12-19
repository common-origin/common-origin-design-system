import { fireEvent, render, screen } from '@testing-library/react'
import tokens from '@/styles/tokens.json'
import { TextField } from './molecules/TextField'
import { PasswordField } from './molecules/PasswordField'
import { NumberInput } from './molecules/NumberInput'
import { SearchField } from './molecules/SearchField'
import { Dropdown } from './molecules/Dropdown'
import { AgentInput } from './molecules/AgentInput'
import { Button } from './atoms/Button'
import { IconButton } from './atoms/IconButton'
import { Chip, FilterChip, InputChip } from './atoms/Chip'
import { TabBar } from './molecules/TabBar'
import { Checkbox } from './molecules/Checkbox'

// Controls take their height from size.control as a minimum, including the border, and
// centre their content (decision 0034). Fields are size.control.lg; Button and IconButton
// take sm / md / lg by size.
const { lg } = tokens.semantic.size.control

function expectControlHeight(element: HTMLElement) {
  const style = getComputedStyle(element)
  expect(style.minHeight).toBe(lg)
  expect(style.boxSizing).toBe('border-box')
}

describe('control heights', () => {
  it('TextField, PasswordField and NumberInput inputs are size.control.lg', () => {
    render(
      <>
        <TextField label="Name" />
        <PasswordField label="Password" />
        <NumberInput label="Quantity" />
      </>
    )
    expectControlHeight(screen.getByLabelText('Name'))
    expectControlHeight(screen.getByLabelText('Password'))
    expectControlHeight(screen.getByLabelText('Quantity'))
  })

  it("SearchField's field is size.control.lg", () => {
    render(<SearchField value="" onChange={() => {}} placeholder="Search" />)
    // The border and padding sit on the wrapper around the input
    expectControlHeight(screen.getByPlaceholderText('Search').parentElement as HTMLElement)
  })

  it("Dropdown's trigger and options are size.control.lg", () => {
    render(
      <Dropdown
        label="Fruit"
        value=""
        onChange={() => {}}
        options={[{ id: 'apple', label: 'Apple' }, { id: 'pear', label: 'Pear' }]}
      />
    )
    const trigger = document.querySelector('[aria-haspopup="listbox"]') as HTMLElement
    expectControlHeight(trigger)
    fireEvent.click(trigger)
    screen.getAllByRole('option').forEach(expectControlHeight)
  })

  it("AgentInput's text input has the size.control.lg minimum", () => {
    // AgentInput reads prefers-reduced-motion, which jsdom doesn't implement
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: jest.fn().mockImplementation((media: string) => ({
        matches: false,
        media,
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
      })),
    })
    render(<AgentInput onSubmit={jest.fn().mockResolvedValue(undefined)} />)
    expect(getComputedStyle(screen.getByRole('textbox')).minHeight).toBe(lg)
  })
})

describe('Button and IconButton heights', () => {
  const sizes = [
    ['small', tokens.semantic.size.control.sm],
    ['medium', tokens.semantic.size.control.md],
    ['large', tokens.semantic.size.control.lg],
  ] as const

  it.each(sizes)('a %s Button has the size.control minimum and no vertical padding', (size, height) => {
    render(<Button size={size}>Save</Button>)
    const style = getComputedStyle(screen.getByRole('button'))
    expect(style.minHeight).toBe(height)
    expect(style.boxSizing).toBe('border-box')
    expect(style.paddingTop).toBe('0px')
    expect(style.paddingBottom).toBe('0px')
  })

  it('a Button link has the same minimum', () => {
    render(<Button purpose="link" url="/docs">Docs</Button>)
    expect(getComputedStyle(screen.getByRole('link')).minHeight).toBe(lg)
  })

  it.each(sizes)('a %s IconButton has the size.control minimum width and height', (size, height) => {
    render(<IconButton variant="primary" size={size} iconName="close" aria-label="Close" />)
    const style = getComputedStyle(screen.getByRole('button'))
    expect(style.minHeight).toBe(height)
    expect(style.minWidth).toBe(height)
    expect(style.boxSizing).toBe('border-box')
  })
})

// Chips have one size, 24px, with or without a close button; the deprecated `size` prop is
// ignored (decisions 0034 and 0035).
describe('chip heights', () => {
  const { medium } = tokens.semantic.size.label

  function expectChipHeight(element: HTMLElement) {
    const style = getComputedStyle(element)
    expect(style.minHeight).toBe(medium)
    expect(style.paddingTop).toBe('0px')
    expect(style.paddingBottom).toBe('0px')
  }

  it('every chip is size.label.medium', () => {
    render(
      <>
        <Chip data-testid="chip">Tag</Chip>
        <FilterChip selected onClick={() => {}} data-testid="boolean">Filter</FilterChip>
        <InputChip data-testid="input">Value</InputChip>
        <InputChip onDismiss={() => {}} data-testid="dismissible">Value</InputChip>
      </>
    )
    expectChipHeight(screen.getByTestId('chip'))
    expectChipHeight(screen.getByTestId('boolean'))
    expectChipHeight(screen.getByTestId('input'))
    expectChipHeight(screen.getByTestId('dismissible'))
  })
})

// Rows and controls share one height scale, a step for each job, and nothing on it has vertical
// padding that could make a single line taller than its step (decision 0061).
describe('one height scale (decision 0061)', () => {
  const { sm } = tokens.semantic.size.control

  function expectStep(element: HTMLElement, step: string) {
    const style = getComputedStyle(element)
    expect(style.minHeight).toBe(step)
    expect(style.paddingTop).toBe('0px')
    expect(style.paddingBottom).toBe('0px')
  }

  it("Dropdown's trigger has no vertical padding, and its options keep a little padding under their step", () => {
    render(
      <Dropdown
        label="Fruit"
        value=""
        onChange={() => {}}
        options={[{ id: 'apple', label: 'Apple' }]}
      />
    )
    const trigger = document.querySelector('[aria-haspopup="listbox"]') as HTMLElement
    expectStep(trigger, lg)
    fireEvent.click(trigger)
    // An option can wrap, so it keeps inset.sm above and below, under its step with the separator
    screen.getAllByRole('option').forEach((option) => {
      const style = getComputedStyle(option)
      expect(style.minHeight).toBe(lg)
      expect(style.paddingTop).toBe(tokens.semantic.space.inset.sm)
      expect(style.paddingBottom).toBe(tokens.semantic.space.inset.sm)
    })
  })

  it("SearchField's field has no vertical padding", () => {
    render(<SearchField value="" onChange={() => {}} placeholder="Search" />)
    expectStep(screen.getByPlaceholderText('Search').parentElement as HTMLElement, lg)
  })

  it('TabBar tabs are size.control.lg', () => {
    render(
      <TabBar
        tabs={[{ id: 'a', label: 'One' }, { id: 'b', label: 'Two' }]}
        activeTab="a"
        onTabChange={() => {}}
      />
    )
    screen.getAllByRole('tab').forEach((tab) => expectStep(tab, lg))
  })

  it('Checkbox rows are size.control.sm', () => {
    render(<Checkbox label="Remember me" />)
    const row = screen.getByLabelText('Remember me').closest('label') as HTMLElement
    expect(getComputedStyle(row).minHeight).toBe(sm)
  })
})
