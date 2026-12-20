import fs from 'fs'
import path from 'path'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import tokens from '@/styles/tokens.json'
import componentTokenSource from '@/tokens/component/index.json'
import { effectiveFontProperty } from '@/test-utils/effectiveFontWeight'
import { Alert } from './molecules/Alert'
import { TabBar } from './molecules/TabBar'
import { SearchField } from './molecules/SearchField'
import { Breadcrumbs } from './molecules/Breadcrumbs'
import { CodeBlock } from './molecules/CodeBlock'
import { Avatar } from './atoms/Avatar'
import { Badge } from './atoms/Badge'
import { Button } from './atoms/Button'
import { Typography } from './atoms/Typography'

// Text styles are atoms (decision 0062): components use them unchanged, and a style carries its
// own tracking and case through textStyle()
const { typography, letterSpacing } = tokens.semantic

const sourceFiles = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return sourceFiles(full)
    return /\.tsx?$/.test(entry.name) && !/\.(test|docs)\.tsx?$/.test(entry.name) ? [full] : []
  })

describe('text styles are atoms', () => {
  it('no component sets a part of a text style on its own', () => {
    const departures = sourceFiles(__dirname).flatMap((file) =>
      fs
        .readFileSync(file, 'utf8')
        .split('\n')
        .map((line, i) => ({ line: line.trim(), at: `${path.relative(__dirname, file)}:${i + 1}` }))
        .filter(({ line }) => /^(font-weight|font-size|font-family|line-height|letter-spacing|text-transform)\s*:/.test(line))
        .map(({ line, at }) => `${at} ${line}`)
    )
    expect(departures).toEqual([])
  })

  it('a component text token only names a text style', () => {
    const texts: Array<[string, string]> = []
    const walk = (node: Record<string, unknown>, at: string) => {
      for (const [key, value] of Object.entries(node)) {
        if (key.startsWith('$') || typeof value !== 'object' || value === null) continue
        const entry = value as Record<string, unknown>
        if ('$value' in entry) {
          if (/font|typography|letterSpacing|lineHeight/i.test(`${at}.${key}`)) texts.push([`${at}.${key}`, String(entry.$value)])
        } else walk(entry, `${at}.${key}`)
      }
    }
    walk(componentTokenSource.component as Record<string, unknown>, 'component')
    expect(texts.filter(([, value]) => !/^\{semantic\.typography\.\w+\}$/.test(value))).toEqual([])
  })

  it.each([
    ['small', 'labelSmall'],
    ['medium', 'labelMedium'],
    ['large', 'labelLarge'],
  ] as const)('a %s Button takes %s', (size, style) => {
    render(<Button size={size}>Save</Button>)
    expect(screen.getByRole('button', { name: 'Save' })).toHaveStyle({ font: typography[style] })
  })

  it('Alert takes labelLarge for its title and small for its message', () => {
    render(<Alert title="Title">Message</Alert>)
    expect(screen.getByText('Title')).toHaveStyle({ font: typography.labelLarge })
    expect(screen.getByText('Message')).toHaveStyle({ font: typography.small })
  })

  it("TabBar's count takes labelSmall", () => {
    render(<TabBar tabs={[{ id: 'a', label: 'All', badge: 7 }]} activeTab="a" onTabChange={() => {}} />)
    expect(screen.getByText('7')).toHaveStyle({ font: typography.labelSmall })
  })

  it("SearchField's section header is an overline: uppercase with wide tracking", async () => {
    render(<SearchField value="" onChange={() => {}} showRecentSearches recentSearches={['shoes']} />)
    fireEvent.focus(screen.getByRole('combobox'))
    await waitFor(() => expect(screen.getByText('Recent Searches')).toBeInTheDocument())
    expect(screen.getByText('Recent Searches')).toHaveStyle({
      font: typography.overline,
      letterSpacing: letterSpacing.wide,
      textTransform: 'uppercase',
    })
  })

  it.each([
    ['xs', 'labelSmall'],
    ['sm', 'labelMedium'],
    ['md', 'labelLarge'],
    ['lg', 'h6'],
    ['xl', 'h5'],
  ] as const)('%s Avatar initials take %s, in capitals from the code', (size, style) => {
    render(<Avatar name="ada lovelace" size={size} />)
    expect(screen.getByText('AL')).toHaveStyle({ font: typography[style], textTransform: 'none' })
  })

  it('CodeBlock takes code', () => {
    const { container } = render(<CodeBlock>const a = 1</CodeBlock>)
    expect(container.querySelector('pre')).toHaveStyle({ font: typography.code })
  })

  it("Badge's count takes caption, with no capitals added", () => {
    render(<Badge count={3}><button>Inbox</button></Badge>)
    const count = screen.getByText('3')
    expect(count).toHaveStyle({ font: typography.caption })
    expect(count).not.toHaveStyle({ textTransform: 'uppercase' })
    expect(screen.getByRole('status')).not.toHaveStyle({ textTransform: 'uppercase' })
  })

  it('Breadcrumbs are caption, in sentence case', () => {
    render(<Breadcrumbs breadcrumbs={[{ label: 'Home', url: '/' }, { label: 'Settings', url: '/settings' }]} />)
    const crumb = screen.getByText('Settings')
    expect(crumb).toHaveStyle({ font: typography.caption, textTransform: 'none' })
    expect(crumb.closest('li')).not.toHaveStyle({ textTransform: 'uppercase' })
  })

  it.each([
    ['display', 'tighter'],
    ['h1', 'tighter'],
    ['h2', 'tight'],
    ['h3', 'tight'],
    ['h4', 'tight'],
    ['h5', 'normal'],
    ['h6', 'normal'],
    ['body', 'normal'],
    ['caption', 'normal'],
    ['overline', 'wide'],
  ] as const)('Typography %s carries its style with %s tracking', (variant, step) => {
    render(<Typography variant={variant}>Text</Typography>)
    expect(screen.getByText('Text')).toHaveStyle({ font: typography[variant], letterSpacing: letterSpacing[step] })
  })

  it.each([
    ['overline', 'uppercase'],
    ['caption', 'none'],
    ['body', 'none'],
  ] as const)('Typography %s is %s', (variant, transform) => {
    render(<Typography variant={variant}>Text</Typography>)
    expect(screen.getByText('Text')).toHaveStyle({ textTransform: transform })
  })

  it.each([
    ['label', 'labelMedium'],
    ['button1', 'labelLarge'],
    ['button2', 'labelMedium'],
    ['button3', 'labelSmall'],
  ] as const)('Typography %s renders %s', (variant, style) => {
    render(<Typography variant={variant}>Text</Typography>)
    expect(screen.getByText('Text')).toHaveStyle({ font: typography[style] })
  })

  it.each(['labelSmall', 'labelMedium', 'labelLarge'] as const)('%s is medium weight', (style) => {
    render(<Typography variant={style === 'labelMedium' ? 'label' : style === 'labelSmall' ? 'button3' : 'button1'}>Text</Typography>)
    expect(effectiveFontProperty(screen.getByText('Text'), 'font-weight')).toBe(tokens.semantic.fontWeight.medium)
  })
})
