import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe, toHaveNoViolations } from 'jest-axe'
import { SidebarNavItem, type SidebarNavItemProps } from './SidebarNavItem'
import { SidebarNavContext, type SidebarNavContextValue } from './SidebarNavContext'
import { pseudoClassDeclarations } from '@/test-utils/contrast'
import tokens from '@/styles/tokens.json'

expect.extend(toHaveNoViolations)

const renderItem = (props: Partial<SidebarNavItemProps> = {}, context: Partial<SidebarNavContextValue> = {}) =>
  render(
    <SidebarNavContext.Provider value={{ collapsed: false, glide: false, ...context }}>
      <ul>
        <SidebarNavItem label="Home" icon="home" url="/home" {...props} />
      </ul>
    </SidebarNavContext.Provider>
  )

// A stand-in router link: renders an <a> and marks it, as Next's or React Router's Link would
const RouterLink = React.forwardRef<HTMLAnchorElement, React.AnchorHTMLAttributes<HTMLAnchorElement>>(
  ({ children, ...props }, ref) => (
    <a ref={ref} data-router="" {...props}>
      {children}
    </a>
  )
)
RouterLink.displayName = 'RouterLink'

describe('SidebarNavItem', () => {
  describe('links and buttons', () => {
    it('is a link with a url, in a list item', () => {
      renderItem()
      const link = screen.getByRole('link', { name: 'Home' })
      expect(link).toHaveAttribute('href', '/home')
      expect(link.closest('li')).not.toBeNull()
    })

    it('marks the current page and gives it the selected treatment (0016, 0030)', () => {
      renderItem({ current: true })
      const link = screen.getByRole('link', { name: 'Home' })
      expect(link).toHaveAttribute('aria-current', 'page')
      expect(link).toHaveStyle({ backgroundColor: tokens.semantic.color.fill['accent-muted'] })
    })

    it('uses the linkComponent from SidebarNav for internal URLs, relative ones included (0008)', () => {
      const internal = ['/home', 'settings', './chats', '#top']
      internal.forEach((url) => {
        const { unmount } = renderItem({ url }, { linkComponent: RouterLink })
        expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('data-router')
        unmount()
      })
      ;['https://example.com', '//cdn.example.com', 'mailto:hello@example.com'].forEach((url) => {
        const { unmount } = renderItem({ url }, { linkComponent: RouterLink })
        expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('data-router')
        unmount()
      })
    })

    it('is a button without a url', async () => {
      const user = userEvent.setup()
      const onClick = jest.fn()
      renderItem({ url: undefined, label: 'New chat', icon: 'edit', onClick })
      await user.click(screen.getByRole('button', { name: 'New chat' }))
      expect(onClick).toHaveBeenCalledTimes(1)
    })

    it("doesn't mark a button item as the current page", () => {
      renderItem({ url: undefined, label: 'New chat', icon: 'edit', current: true })
      expect(screen.getByRole('button', { name: 'New chat' })).not.toHaveAttribute('aria-current')
    })
  })

  describe('content', () => {
    it('shows meta as quiet text at the end', () => {
      renderItem({ label: 'Invite users', meta: '3/10' })
      expect(screen.getByText('3/10')).toHaveStyle({ color: tokens.semantic.color.text.muted })
    })

    it('shows a badge count at the end of the row and adds it to the name (0045)', () => {
      renderItem({ label: 'Chats', badge: 3, badgeLabel: '3 unread' })
      const link = screen.getByRole('link', { name: 'Chats, 3 unread' })
      const count = screen.getByText('3')
      // After the label, not on the icon, so it can't reach the rows above or below
      expect(screen.getByText('Chats').compareDocumentPosition(count) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
      expect(link.querySelector('svg')?.parentElement?.contains(count)).toBe(false)
    })

    it('names a dot badge "new" by default, and shows nothing for a zero count', () => {
      const { unmount } = renderItem({ label: 'Chats', badge: 'dot' })
      expect(screen.getByRole('link', { name: 'Chats, new' })).toBeInTheDocument()
      unmount()
      renderItem({ label: 'Chats', badge: 0 })
      expect(screen.getByRole('link', { name: 'Chats' })).toBeInTheDocument()
    })

    it('truncates a long label to one line; the full label stays its name', () => {
      const label = 'Urgent to-dos this morning before the supplier call'
      renderItem({ label })
      expect(screen.getByText(label)).toHaveStyle({ whiteSpace: 'nowrap', textOverflow: 'ellipsis' })
      expect(screen.getByRole('link', { name: label })).toBeInTheDocument()
    })

    it('takes its height from the medium control height, which follows density (0059)', () => {
      renderItem()
      expect(screen.getByRole('link', { name: 'Home' })).toHaveStyle({ minHeight: tokens.semantic.size.control.md })
    })

    it('takes its gap from space.200 and its right padding from the inset that follows density', () => {
      renderItem()
      expect(screen.getByRole('link', { name: 'Home' })).toHaveStyle({
        gap: tokens.semantic.space[200],
        paddingRight: tokens.semantic.space.inset.md,
      })
    })

    it('takes its text from the interim token that follows density (0060)', () => {
      renderItem()
      expect(screen.getByRole('link', { name: 'Home' })).toHaveStyle({ font: tokens.component.sidebarNav.item.typography })
    })
  })

  describe('in the rail', () => {
    it('shows the icon only, named by its label, with the label in a tooltip', async () => {
      const user = userEvent.setup()
      renderItem({}, { collapsed: true })
      const link = screen.getByRole('link', { name: 'Home' })
      expect(link).toHaveAttribute('aria-label', 'Home')
      // The label stays in place, faded out and hidden, so collapsing never remounts the row
      expect(screen.getByText('Home')).not.toBeVisible()
      await user.tab()
      // Now the tooltip shows the label too, hidden from assistive technology
      const tooltip = screen.getAllByText('Home').find((el) => el.getAttribute('aria-hidden') === 'true')
      expect(tooltip).toBeVisible()
    })

    it('keeps the same row element when it collapses, so focus and transitions survive', () => {
      const { rerender } = renderItem()
      const link = screen.getByRole('link', { name: 'Home' })
      link.focus()
      rerender(
        <SidebarNavContext.Provider value={{ collapsed: true, glide: false }}>
          <ul>
            <SidebarNavItem label="Home" icon="home" url="/home" />
          </ul>
        </SidebarNavContext.Provider>
      )
      expect(screen.getByRole('link', { name: 'Home' })).toBe(link)
      expect(link).toHaveFocus()
    })

    it('keeps its badge as a dot on the icon corner, and says the count in its name', () => {
      renderItem({ label: 'Chats', badge: 2, badgeLabel: '2 unread' }, { collapsed: true })
      const link = screen.getByRole('link', { name: 'Chats, 2 unread' })
      expect(screen.getByText('2')).not.toBeVisible()
      // The dot's anchor is the icon's top-right corner; Badge centres the dot on it (0045)
      const corner = link.querySelector('[role="status"]')?.parentElement?.parentElement as HTMLElement
      expect(corner).toHaveStyle({ position: 'absolute', top: '0px', right: '0px' })
    })

    it('hides an item without an icon', () => {
      renderItem({ icon: undefined, label: 'Supplier records' }, { collapsed: true })
      expect(screen.queryByRole('link')).not.toBeInTheDocument()
    })
  })

  it("leaves hover to SidebarNav's gliding highlight when it draws one (0053)", () => {
    const { unmount } = renderItem({}, { glide: true })
    expect(pseudoClassDeclarations(screen.getByRole('link', { name: 'Home' }), ':hover:not(:active)')).toContain(
      'background-color:transparent;'
    )
    unmount()
    renderItem({ current: true }, { glide: true })
    expect(pseudoClassDeclarations(screen.getByRole('link', { name: 'Home' }), ':hover:not(:active)')).toBe('')
  })

  it('has no axe violations, expanded or in the rail', async () => {
    const { container, unmount } = renderItem({ current: true, meta: '3/10', badge: 4 })
    expect(await axe(container)).toHaveNoViolations()
    unmount()
    const rail = renderItem({}, { collapsed: true })
    expect(await axe(rail.container)).toHaveNoViolations()
  })
})
