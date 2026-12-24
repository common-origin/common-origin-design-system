/**
 * Where focus goes when an overlay closes (#459): back to the element that opened it, or, when
 * that element has gone, to its nearest ancestor still on the page.
 */
import React from 'react'
import { render, act } from '@testing-library/react'
import { Modal } from '../components/molecules/Modal/Modal'
import { Sheet } from '../components/molecules/Sheet/Sheet'
import { ActionSheet } from '../components/molecules/ActionSheet/ActionSheet'
import { restoreFocus, saveFocus } from './focusReturn'

type Overlay = (props: { isOpen: boolean; onClose: () => void }) => React.ReactElement
const overlays: Array<[string, Overlay]> = [
  ['Modal', ({ isOpen, onClose }) => <Modal isOpen={isOpen} onClose={onClose} title="Clear the list?">Body</Modal>],
  ['Sheet', ({ isOpen, onClose }) => <Sheet isOpen={isOpen} onClose={onClose} title="Clear the list?">Body</Sheet>],
  ['ActionSheet', ({ isOpen, onClose }) => <ActionSheet isOpen={isOpen} onClose={onClose} actions={[{ id: 'clear', label: 'Clear', onSelect: () => {} }]} />],
]

// The pantry case: a Clear button inside the list it clears
function Page({ Overlay, isOpen, items }: { Overlay: Overlay; isOpen: boolean; items: string[] }) {
  return (
    <main>
      <section aria-label="Pantry" data-testid="pantry">
        {items.length ? (
          <ul>
            {items.map((item) => <li key={item}>{item}</li>)}
            <li><button type="button">Clear</button></li>
          </ul>
        ) : (
          <p>Nothing here</p>
        )}
      </section>
      <Overlay isOpen={isOpen} onClose={() => {}} />
    </main>
  )
}

beforeEach(() => {
  Element.prototype.scrollIntoView = jest.fn()
})

describe.each(overlays)('%s returns focus on close', (_, Overlay) => {
  const open = (items = ['Rice']) => {
    const view = render(<Page Overlay={Overlay} isOpen={false} items={items} />)
    const button = view.getByRole('button', { name: 'Clear' })
    button.focus()
    view.rerender(<Page Overlay={Overlay} isOpen items={items} />)
    return { ...view, button }
  }

  it('to the element that opened it, when it is still there', () => {
    const { rerender, button } = open()
    act(() => rerender(<Page Overlay={Overlay} isOpen={false} items={['Rice']} />))
    expect(document.activeElement).toBe(button)
  })

  it('to the nearest element still on the page, when the one that opened it has gone', () => {
    const { rerender, getByTestId } = open()
    act(() => rerender(<Page Overlay={Overlay} isOpen={false} items={[]} />))
    const pantry = getByTestId('pantry')
    expect(document.activeElement).toBe(pantry)
    expect(pantry).toHaveAttribute('tabindex', '-1')
    // Only while it has focus: the section doesn't stay in the focus order
    act(() => pantry.blur())
    expect(pantry).not.toHaveAttribute('tabindex')
  })
})

describe('restoreFocus', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('falls back to <main> when every ancestor has gone', () => {
    document.body.innerHTML = '<main><div id="region"><button id="trigger">Go</button></div></main>'
    document.getElementById('trigger')!.focus()
    const saved = saveFocus()
    document.querySelector('main')!.replaceChildren()
    restoreFocus(saved)
    expect(document.activeElement).toBe(document.querySelector('main'))
  })

  it('keeps an ancestor that is already focusable as it is', () => {
    document.body.innerHTML = '<main><div id="region" tabindex="0"><button id="trigger">Go</button></div></main>'
    document.getElementById('trigger')!.focus()
    const saved = saveFocus()
    document.getElementById('trigger')!.remove()
    restoreFocus(saved)
    const region = document.getElementById('region')!
    expect(document.activeElement).toBe(region)
    region.blur()
    expect(region).toHaveAttribute('tabindex', '0')
  })

  it('does nothing when nothing had focus', () => {
    document.body.innerHTML = '<main><button id="other">Other</button></main>'
    const saved = saveFocus()
    document.getElementById('other')!.focus()
    restoreFocus(saved)
    expect(document.activeElement).toBe(document.getElementById('other'))
  })
})
