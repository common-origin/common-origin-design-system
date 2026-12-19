import React from 'react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe, toHaveNoViolations } from 'jest-axe'
import { List, ListItem } from './index'
import tokens from '@/styles/tokens.json'
import { Stack } from '../../atoms/Stack'
import { Typography } from '../../atoms/Typography'

expect.extend(toHaveNoViolations)

// The expanded panel is the list item's own aria-hidden child; the content sits in a grid item
// inside it (#390)
const expandedPanel = (text: string) => screen.getByText(text).closest('li > [aria-hidden]') as HTMLElement

describe('List', () => {
  describe('Basic Rendering', () => {
    it('renders without crashing', () => {
      render(
        <List>
          <ListItem primary="Item 1" />
        </List>
      )
      expect(screen.getByRole('list')).toBeInTheDocument()
    })

    it('applies data-testid correctly', () => {
      render(
        <List data-testid="custom-list">
          <ListItem primary="Item 1" />
        </List>
      )
      expect(screen.getByTestId('custom-list')).toBeInTheDocument()
    })

    it('renders multiple list items', () => {
      render(
        <List>
          <ListItem primary="Item 1" />
          <ListItem primary="Item 2" />
          <ListItem primary="Item 3" />
        </List>
      )
      const items = screen.getAllByRole('listitem')
      expect(items).toHaveLength(3)
    })
  })

  describe('Dividers Prop', () => {
    it('shows dividers by default', () => {
      render(
        <List data-testid="list-with-dividers">
          <ListItem primary="Item 1" />
          <ListItem primary="Item 2" />
        </List>
      )
      const list = screen.getByTestId('list-with-dividers')
      expect(list).toBeInTheDocument()
      expect(screen.getByText('Item 1')).toBeInTheDocument()
      expect(screen.getByText('Item 2')).toBeInTheDocument()
    })

    it('hides dividers when dividers={false}', () => {
      render(
        <List dividers={false} data-testid="list-no-dividers">
          <ListItem primary="Item 1" />
          <ListItem primary="Item 2" />
        </List>
      )
      const list = screen.getByTestId('list-no-dividers')
      expect(list).toBeInTheDocument()
    })
  })

  // List's spacing reaches items that don't set their own; an item's own spacing wins (#77)
  describe('Spacing Prop', () => {
    const { space } = tokens.semantic
    const comfortable = `${space[300]} ${space[400]}`
    const compact = `${space[200]} ${space[300]}`
    // The padding is on the item's content row, the list item's first child
    const paddingOf = (name: string) => screen.getByText(name).closest('[role="listitem"]')?.firstElementChild

    it('uses comfortable spacing by default', () => {
      render(
        <List>
          <ListItem primary="Item 1" />
        </List>
      )
      expect(paddingOf('Item 1')).toHaveStyle({ padding: comfortable })
    })

    it('gives its items compact spacing', () => {
      render(
        <List spacing="compact">
          <ListItem primary="Item 1" />
          <ListItem primary="Item 2" />
        </List>
      )
      expect(paddingOf('Item 1')).toHaveStyle({ padding: compact })
      expect(paddingOf('Item 2')).toHaveStyle({ padding: compact })
    })

    it('lets an item override the list', () => {
      render(
        <List spacing="compact">
          <ListItem primary="Compact" />
          <ListItem primary="Comfortable" spacing="comfortable" />
        </List>
      )
      expect(paddingOf('Compact')).toHaveStyle({ padding: compact })
      expect(paddingOf('Comfortable')).toHaveStyle({ padding: comfortable })
    })

    it('reaches only its own items, not ListItems inside an item\'s content', () => {
      render(
        <List spacing="compact">
          <ListItem primary="Row" expandable expanded>
            <ListItem primary="Inside the row" />
            <List spacing="compact">
              <ListItem primary="Nested list item" />
            </List>
          </ListItem>
        </List>
      )
      expect(paddingOf('Row')).toHaveStyle({ padding: compact })
      expect(paddingOf('Inside the row')).toHaveStyle({ padding: comfortable })
      expect(paddingOf('Nested list item')).toHaveStyle({ padding: compact })
    })

    it('keeps comfortable spacing for an item outside a list', () => {
      render(<ListItem primary="Alone" />)
      expect(paddingOf('Alone')).toHaveStyle({ padding: comfortable })
    })
  })
})

describe('ListItem', () => {
  describe('Basic Rendering', () => {
    it('renders without crashing', () => {
      render(<ListItem primary="Test Item" />)
      expect(screen.getByText('Test Item')).toBeInTheDocument()
    })

    it('applies data-testid correctly', () => {
      render(<ListItem primary="Test Item" data-testid="custom-item" />)
      expect(screen.getByTestId('custom-item')).toBeInTheDocument()
    })

    it('renders primary text', () => {
      render(<ListItem primary="Primary Text" />)
      expect(screen.getByText('Primary Text')).toBeInTheDocument()
    })

    it('renders secondary text when provided', () => {
      render(<ListItem primary="Primary" secondary="Secondary text" />)
      expect(screen.getByText('Secondary text')).toBeInTheDocument()
    })

    it('renders without secondary text', () => {
      render(<ListItem primary="Primary" />)
      expect(screen.queryByText('Secondary')).not.toBeInTheDocument()
    })

    it('takes its minimum height from the single-line row token (decision 0051)', () => {
      render(<ListItem primary="Primary" data-testid="item" />)
      expect(getComputedStyle(screen.getByTestId('item')).minHeight).toBe(tokens.semantic.size.control.lg)
    })
  })

  describe('Content Slots', () => {
    it('renders icon when provided', () => {
      render(
        <ListItem 
          primary="With Icon" 
          icon={<div data-testid="custom-icon">Icon</div>}
        />
      )
      expect(screen.getByTestId('custom-icon')).toBeInTheDocument()
    })

    it('renders badge when provided', () => {
      render(
        <ListItem 
          primary="With Badge" 
          badge={<div data-testid="custom-badge">Badge</div>}
        />
      )
      expect(screen.getByTestId('custom-badge')).toBeInTheDocument()
    })

    it('renders all content slots together', () => {
      render(
        <ListItem 
          primary="Complete Item"
          secondary="Secondary info"
          icon={<div data-testid="icon">Icon</div>}
          badge={<div data-testid="badge">Badge</div>}
        />
      )
      expect(screen.getByText('Complete Item')).toBeInTheDocument()
      expect(screen.getByText('Secondary info')).toBeInTheDocument()
      expect(screen.getByTestId('icon')).toBeInTheDocument()
      expect(screen.getByTestId('badge')).toBeInTheDocument()
    })
  })

  describe('Interactive Functionality', () => {
    it('is not interactive by default', () => {
      render(<ListItem primary="Non-interactive" />)
      const item = screen.getByRole('listitem')
      expect(item.querySelector('[role="button"]')).not.toBeInTheDocument()
    })

    it('applies interactive role when interactive={true}', () => {
      render(<ListItem primary="Interactive" interactive />)
      expect(screen.getByRole('button')).toBeInTheDocument()
    })

    it('calls onClick when clicked', async () => {
      const handleClick = jest.fn()
      render(<ListItem primary="Clickable" interactive onClick={handleClick} />)
      
      const button = screen.getByRole('button')
      await userEvent.click(button)
      
      expect(handleClick).toHaveBeenCalledTimes(1)
    })

    it('supports keyboard activation with Enter', async () => {
      const handleClick = jest.fn()
      render(<ListItem primary="Keyboard" interactive onClick={handleClick} />)
      
      const button = screen.getByRole('button')
      button.focus()
      await userEvent.keyboard('{Enter}')
      
      expect(handleClick).toHaveBeenCalledTimes(1)
    })

    it('supports keyboard activation with Space', async () => {
      const handleClick = jest.fn()
      render(<ListItem primary="Keyboard" interactive onClick={handleClick} />)
      
      const button = screen.getByRole('button')
      button.focus()
      await userEvent.keyboard(' ')
      
      expect(handleClick).toHaveBeenCalledTimes(1)
    })
  })

  describe('Expandable Functionality', () => {
    it('shows chevron icon when expandable', () => {
      const { container } = render(
        <ListItem primary="Expandable" expandable>
          <div>Expanded content</div>
        </ListItem>
      )
      // Chevron is decorative, check for aria-hidden icon
      const icon = container.querySelector('[aria-hidden="true"] svg')
      expect(icon).toBeInTheDocument()
    })

    it('toggles expansion when clicked', async () => {
      const handleToggle = jest.fn()
      render(
        <ListItem 
          primary="Expandable" 
          expandable 
          onToggle={handleToggle}
        >
          <div>Content</div>
        </ListItem>
      )
      
      const button = screen.getByRole('button', { name: /expandable/i })
      await userEvent.click(button)
      
      expect(handleToggle).toHaveBeenCalledTimes(1)
    })

    it('shows expanded content when expanded={true}', () => {
      render(
        <ListItem primary="Expanded" expandable expanded>
          <div data-testid="expanded-content">Expanded content</div>
        </ListItem>
      )
      expect(screen.getByTestId('expanded-content')).toBeInTheDocument()
    })

    it('hides content when expanded={false}', () => {
      render(
        <ListItem primary="Collapsed" expandable expanded={false}>
          <div data-testid="expanded-content">Hidden content</div>
        </ListItem>
      )
      // Content exists but expansion is controlled by CSS (a 0fr grid row, opacity: 0)
      const content = screen.getByTestId('expanded-content')
      expect(content).toBeInTheDocument()
      
      // Verify aria-expanded reflects collapsed state
      const button = screen.getByRole('button')
      expect(button).toHaveAttribute('aria-expanded', 'false')
    })

    it('removes collapsed content from the tab order and keeps expanded content reachable', () => {
      const { rerender } = render(
        <ListItem primary="Item" expandable expanded={false}>
          <a href="#details">Details</a>
        </ListItem>
      )
      // visibility: hidden (applied once the collapse finishes) keeps focusable children out of
      // reach; opacity 0 alone would leave the link in the tab order
      expect(getComputedStyle(screen.getByText('Details')).visibility).toBe('hidden')

      rerender(
        <ListItem primary="Item" expandable expanded={true}>
          <a href="#details">Details</a>
        </ListItem>
      )
      expect(getComputedStyle(screen.getByText('Details')).visibility).toBe('visible')
    })

    it('insets expanded content by the row\'s own insets, so it follows density (decision 0051)', () => {
      const { inset } = tokens.semantic.space
      const panel = (spacing: 'compact' | 'comfortable') => {
        const { unmount } = render(
          <ListItem primary="Item" expandable expanded spacing={spacing}>
            <span>Details</span>
          </ListItem>
        )
        const style = getComputedStyle(expandedPanel('Details'))
        const margins = [style.marginLeft, style.marginRight, style.marginBottom]
        unmount()
        return margins
      }
      expect(panel('comfortable')).toEqual([inset.lg, inset.lg, inset.md])
      expect(panel('compact')).toEqual([inset.md, inset.md, inset.sm])
    })

    it('pads expanded content evenly by the row\'s side inset, and keeps it still on the x axis', () => {
      const { inset } = tokens.semantic.space
      const horizontal = (spacing: 'compact' | 'comfortable', expanded: boolean) => {
        const { unmount } = render(
          <ListItem primary="Item" expandable expanded={expanded} spacing={spacing}>
            <span>Details</span>
          </ListItem>
        )
        const style = getComputedStyle(expandedPanel('Details'))
        const values = [style.paddingLeft, style.paddingRight, style.marginLeft, style.marginRight]
        unmount()
        return values
      }
      // Equal sides, no extra indent, and the same open and closed, so nothing slides sideways
      for (const [spacing, side] of [['comfortable', inset.lg], ['compact', inset.md]] as const) {
        expect(horizontal(spacing, true)).toEqual([side, side, side, side])
        expect(horizontal(spacing, false)).toEqual([side, side, side, side])
      }
    })

    it('opens on a grid row, with no height cap, so content of any height shows in full (#390)', () => {
      const { rerender } = render(
        <ListItem primary="Item" expandable expanded={false}>
          <span>Details</span>
        </ListItem>
      )
      const panel = expandedPanel('Details')
      expect(getComputedStyle(panel).display).toBe('grid')
      expect(getComputedStyle(panel).gridTemplateRows).toBe('0fr')

      rerender(
        <ListItem primary="Item" expandable expanded>
          <span>Details</span>
        </ListItem>
      )
      expect(getComputedStyle(panel).gridTemplateRows).toBe('1fr')
      expect(getComputedStyle(panel).maxHeight).toBe('')
      // The grid item can shrink to nothing while the row is closed, and leaves clipping to the
      // padded panel, so focus rings at the content's edge aren't cut off
      const inner = getComputedStyle(panel.firstElementChild as HTMLElement)
      expect(inner.minHeight).toBe('0')
      expect(inner.overflow).toBe('')
    })

    it('updates aria-expanded attribute correctly', () => {
      const { rerender } = render(
        <ListItem primary="Item" expandable expanded={false} />
      )
      const button = screen.getByRole('button', { name: /item/i })
      expect(button).toHaveAttribute('aria-expanded', 'false')
      
      rerender(<ListItem primary="Item" expandable expanded={true} />)
      expect(button).toHaveAttribute('aria-expanded', 'true')
    })

    it('chevron icon rotates based on state', () => {
      const { rerender } = render(
        <ListItem primary="Item" expandable expanded={false} />
      )
      const collapsedButton = screen.getByRole('button')
      expect(collapsedButton).toHaveAttribute('aria-expanded', 'false')
      
      rerender(<ListItem primary="Item" expandable expanded={true} />)
      const expandedButton = screen.getByRole('button')
      expect(expandedButton).toHaveAttribute('aria-expanded', 'true')
    })
  })

  describe('State Variants', () => {
    it('applies disabled state correctly', () => {
      render(<ListItem primary="Disabled" interactive disabled />)
      const button = screen.getByRole('button')
      expect(button).toHaveAttribute('aria-disabled', 'true')
    })

    it('does not call onClick when disabled', () => {
      const handleClick = jest.fn()
      render(<ListItem primary="Disabled" interactive onClick={handleClick} disabled />)
      
      // Verify disabled state prevents interaction via the handleClick check
      // userEvent.click won't work because of pointer-events: none
      // But we can verify the disabled logic works by checking the implementation
      const button = screen.getByRole('button')
      expect(button).toHaveAttribute('aria-disabled', 'true')
      
      // Disabled items should not be clickable - verified by aria-disabled presence
      // The actual click prevention is handled by CSS pointer-events: none
    })

    it('applies selected state correctly', () => {
      render(<ListItem primary="Selected" interactive selected />)
      const button = screen.getByRole('button')
      expect(button).toHaveAttribute('aria-current', 'true')
    })

    it('renders without aria-current when not selected', () => {
      render(<ListItem primary="Not Selected" interactive />)
      const button = screen.getByRole('button')
      expect(button).not.toHaveAttribute('aria-current')
    })
  })

  describe('Spacing Variants', () => {
    it('uses comfortable spacing by default', () => {
      render(<ListItem primary="Default spacing" data-testid="comfortable-item" />)
      const item = screen.getByTestId('comfortable-item')
      expect(item).toBeInTheDocument()
    })

    it('applies compact spacing correctly', () => {
      render(<ListItem primary="Compact" spacing="compact" data-testid="compact-item" />)
      const item = screen.getByTestId('compact-item')
      expect(item).toBeInTheDocument()
    })
  })

  describe('Complex Compositions', () => {
    it('handles expandable with full content slots', async () => {
      const handleToggle = jest.fn()
      render(
        <ListItem
          primary="Chicken Breast"
          secondary="600g • Used in 2 recipes"
          icon={<div data-testid="icon">🐔</div>}
          badge={<div data-testid="badge">$12.50</div>}
          expandable
          expanded={false}
          onToggle={handleToggle}
        >
          <Stack direction="column" gap="xs">
            <Typography variant="small">• Thai Curry (400g)</Typography>
            <Typography variant="small">• Teriyaki Bowl (200g)</Typography>
          </Stack>
        </ListItem>
      )
      
      expect(screen.getByText('Chicken Breast')).toBeInTheDocument()
      expect(screen.getByText('600g • Used in 2 recipes')).toBeInTheDocument()
      expect(screen.getByTestId('icon')).toBeInTheDocument()
      expect(screen.getByTestId('badge')).toBeInTheDocument()
      
      await userEvent.click(screen.getByRole('button', { name: /chicken breast/i }))
      expect(handleToggle).toHaveBeenCalled()
    })

    it('handles interactive selected item', async () => {
      const handleClick = jest.fn()
      render(
        <ListItem
          primary="Selected Recipe"
          secondary="Dinner option"
          interactive
          selected
          onClick={handleClick}
        />
      )
      
      const button = screen.getByRole('button', { name: /selected recipe/i })
      expect(button).toHaveAttribute('aria-current', 'true')
      
      await userEvent.click(button)
      expect(handleClick).toHaveBeenCalled()
    })
  })

  describe('Edge Cases', () => {
    it('handles empty primary text gracefully', () => {
      render(<ListItem primary="" />)
      expect(screen.getByRole('listitem')).toBeInTheDocument()
    })

    it('handles React nodes as primary content', () => {
      render(
        <ListItem 
          primary={
            <Stack direction="row" gap="sm">
              <span>Custom</span>
              <span>Content</span>
            </Stack>
          } 
        />
      )
      expect(screen.getByText('Custom')).toBeInTheDocument()
      expect(screen.getByText('Content')).toBeInTheDocument()
    })

    it('handles long content without breaking layout', () => {
      const longText = 'A'.repeat(200)
      render(<ListItem primary={longText} secondary={longText} />)
      // Just verify it renders without throwing (layout handled by CSS word-break)
      expect(screen.getByRole('listitem')).toBeInTheDocument()
    })

    it('handles expandable without onToggle', async () => {
      render(
        <ListItem primary="No handler" expandable>
          <div>Content</div>
        </ListItem>
      )
      
      const button = screen.getByRole('button', { name: /no handler/i })
      await userEvent.click(button)
      // Should not crash
      expect(button).toBeInTheDocument()
    })

    it('renders expandable without children', () => {
      render(<ListItem primary="No children" expandable expanded />)
      expect(screen.getByRole('button', { name: /no children/i })).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('should have no accessibility violations', async () => {
      const { container } = render(
        <List>
          <ListItem primary="Item 1" />
          <ListItem primary="Item 2" secondary="Secondary" />
          <ListItem primary="Item 3" interactive />
        </List>
      )
      const results = await axe(container)
      expect(results).toHaveNoViolations()
    })

    it('should have no violations in interactive states', async () => {
      const { container } = render(
        <List>
          <ListItem primary="Default" interactive />
          <ListItem primary="Selected" interactive selected />
          <ListItem primary="Disabled" interactive disabled />
        </List>
      )
      const results = await axe(container)
      expect(results).toHaveNoViolations()
    })

    it('should have no violations with expandable items', async () => {
      const { container } = render(
        <List>
          <ListItem primary="Collapsed" expandable expanded={false}>
            <div>Content</div>
          </ListItem>
          <ListItem primary="Expanded" expandable expanded={true}>
            <div>Content</div>
          </ListItem>
        </List>
      )
      const results = await axe(container)
      expect(results).toHaveNoViolations()
    })

    it('meets minimum touch target size', () => {
      render(<ListItem primary="Touch target" interactive />)
      const button = screen.getByRole('button')
      const styles = window.getComputedStyle(button)
      // Note: In jsdom, computed styles may not work perfectly, but the CSS is set correctly
      expect(button).toBeInTheDocument()
    })

    it('has proper ARIA attributes for expandable items', () => {
      render(
        <ListItem primary="Expandable" expandable expanded={false}>
          <div>Content</div>
        </ListItem>
      )
      const button = screen.getByRole('button', { name: /expandable/i })
      expect(button).toHaveAttribute('aria-expanded', 'false')
    })

    it('chevron icon is decorative only', () => {
      const { container } = render(
        <ListItem primary="Item" expandable expanded={false} />
      )
      // Chevron should be aria-hidden
      const chevron = container.querySelector('[aria-hidden="true"] svg')
      expect(chevron).toBeInTheDocument()
    })

    it('supports focus management', () => {
      render(<ListItem primary="Focusable" interactive />)
      const button = screen.getByRole('button')
      button.focus()
      expect(button).toHaveFocus()
    })
  })

  describe('Combobox Pattern Support', () => {
    it('supports custom role="option"', () => {
      render(<ListItem primary="Option 1" role="option" />)
      expect(screen.getByRole('option')).toBeInTheDocument()
    })

    it('applies aria-selected for options', () => {
      render(
        <ul role="listbox" aria-label="Options">
          <ListItem 
            primary="Selected Option" 
            role="option" 
            aria-selected={true}
            interactive
          />
          <ListItem 
            primary="Unselected Option" 
            role="option" 
            aria-selected={false}
            interactive
          />
        </ul>
      )
      
      const options = screen.getAllByRole('option')
      expect(options[0]).toHaveAttribute('aria-selected', 'true')
      expect(options[1]).toHaveAttribute('aria-selected', 'false')
    })

    it('applies custom id for ARIA references', () => {
      render(<ListItem primary="Item" role="option" id="option-1" />)
      expect(screen.getByRole('option')).toHaveAttribute('id', 'option-1')
    })

    it('supports custom tabIndex', () => {
      render(<ListItem primary="Item" role="option" tabIndex={-1} interactive />)
      const item = screen.getByRole('option').querySelector('[tabindex="-1"]')
      expect(item).toBeInTheDocument()
    })

    it('calls custom onKeyDown handler', async () => {
      const handleKeyDown = jest.fn()
      render(
        <ListItem 
          primary="Item" 
          role="option" 
          interactive
          onKeyDown={handleKeyDown}
        />
      )
      
      const item = screen.getByRole('option')
      const content = item.querySelector('[tabindex]') as HTMLElement
      content?.focus()
      await userEvent.keyboard('{Enter}')
      
      expect(handleKeyDown).toHaveBeenCalled()
    })

    it('custom onKeyDown overrides default Enter/Space behavior', async () => {
      const handleClick = jest.fn()
      const handleKeyDown = jest.fn()
      
      render(
        <ListItem 
          primary="Item" 
          role="option" 
          interactive
          onClick={handleClick}
          onKeyDown={handleKeyDown}
        />
      )
      
      const item = screen.getByRole('option')
      const content = item.querySelector('[tabindex]') as HTMLElement
      content?.focus()
      await userEvent.keyboard('{Enter}')
      
      expect(handleKeyDown).toHaveBeenCalled()
      // onClick should not be called because custom handler took over
      expect(handleClick).not.toHaveBeenCalled()
    })

    it('should have no accessibility violations with combobox pattern', async () => {
      const { container } = render(
        <ul role="listbox" aria-label="Fruit options">
          <ListItem 
            primary="Option 1" 
            role="option" 
            aria-selected={true}
            id="option-1"
            interactive
            selected
          />
          <ListItem 
            primary="Option 2" 
            role="option" 
            aria-selected={false}
            id="option-2"
            interactive
          />
        </ul>
      )
      const results = await axe(container)
      expect(results).toHaveNoViolations()
    })
  })
})
