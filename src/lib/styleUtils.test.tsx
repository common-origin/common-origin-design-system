import { render } from '@testing-library/react'
import styled from 'styled-components'
import { prefersReducedMotion, reducedMotion } from './styleUtils'

// The motion mode's reduced context (#226): the user's setting, or data-co-motion="reduced" on
// the element or an ancestor. jsdom doesn't evaluate media queries, so the CSS is read as text.

const injectedCss = () => Array.from(document.querySelectorAll('style')).map((s) => s.textContent).join('')

describe('reducedMotion', () => {
  const Moving = styled.div<{ $fade: boolean }>`
    transition: transform 200ms;
    ${reducedMotion<{ $fade: boolean }>`
      transition: ${({ $fade }) => ($fade ? 'opacity 200ms' : 'none')};
    `}
  `

  it('applies the same styles under the media query and in a data-co-motion="reduced" region', () => {
    const { container } = render(<Moving $fade={false} />)
    const cls = Array.from((container.firstChild as Element).classList).find((c) => injectedCss().includes(`.${c}{`)) as string
    const css = injectedCss()
    expect(css).toContain(`@media (prefers-reduced-motion: reduce){.${cls}{transition:none;}}`)
    // On the element itself or any ancestor, at the element's own specificity
    expect(css).toContain(`.${cls}:where([data-co-motion="reduced"]),:where([data-co-motion="reduced"]) .${cls}{transition:none;}`)
  })

  it('passes props through to the styles', () => {
    const { container } = render(<Moving $fade />)
    const cls = Array.from((container.firstChild as Element).classList).find((c) => injectedCss().includes(`.${c}{`)) as string
    expect(injectedCss()).toContain(`:where([data-co-motion="reduced"]) .${cls}{transition:opacity 200ms;}`)
  })
})

describe('prefersReducedMotion', () => {
  const mockMedia = (matches: boolean) => {
    window.matchMedia = ((query: string) => ({ matches: matches && query === '(prefers-reduced-motion: reduce)', media: query })) as unknown as typeof window.matchMedia
  }
  afterEach(() => {
    delete (window as { matchMedia?: unknown }).matchMedia
  })

  it('follows the user setting', () => {
    mockMedia(true)
    expect(prefersReducedMotion(document.body)).toBe(true)
    mockMedia(false)
    expect(prefersReducedMotion(document.body)).toBe(false)
  })

  it('is true inside a data-co-motion="reduced" region, or on the element itself', () => {
    mockMedia(false)
    const { getByTestId } = render(
      <div data-co-motion="reduced">
        <span data-testid="inside" />
      </div>
    )
    expect(prefersReducedMotion(getByTestId('inside'))).toBe(true)
    expect(prefersReducedMotion(getByTestId('inside').parentElement)).toBe(true)
  })

  it('is false with no element, no region and no matchMedia', () => {
    expect(prefersReducedMotion()).toBe(false)
    expect(prefersReducedMotion(document.body)).toBe(false)
  })
})
