/** The eval harness's count of what a session said the docs didn't answer (#453, #462) */
import { docGaps } from '../../evals/lib/transcript.mjs'

describe('docGaps', () => {
  it('counts the list under the heading', () => {
    expect(docGaps('Done.\n\n**Not in the docs**\n\n- Dropdown: its width\n- Modal: focus on close\n\nThanks')).toEqual([
      'Dropdown: its width',
      'Modal: focus on close',
    ])
    expect(docGaps('## Not in the docs\nThese were missing:\n1. Sheet: z-index\n2) Menu: placement\nAfter')).toEqual(['Sheet: z-index', 'Menu: placement'])
  })

  it('counts the list when the heading carries a note or ends in a colon', () => {
    expect(docGaps('**Not in the docs** (worth a quick look in the browser):\n- a\n- b\n- c')).toEqual(['a', 'b', 'c'])
    expect(docGaps('Not in the docs (design system questions I couldn\'t answer):\n- a\n- b')).toEqual(['a', 'b'])
    expect(docGaps('**Not in the docs:**\n- a')).toEqual(['a'])
  })

  it('finds a heading written as a list item or a numbered heading', () => {
    expect(docGaps('Summary:\n- Built the page.\n- **Not in the docs:**\n  - a\n  - b')).toEqual(['a', 'b'])
    expect(docGaps('### 3. Not in the docs\n- a')).toEqual(['a'])
  })

  it('takes one question on the heading line, and none for "none"', () => {
    expect(docGaps('Not in the docs: Tooltip delay')).toEqual(['Tooltip delay'])
    expect(docGaps('**Not in the docs:** none')).toEqual([])
    expect(docGaps('Not in the docs: nothing, all answered')).toEqual([])
  })

  it('ignores a sentence that only mentions the phrase', () => {
    expect(docGaps('Everything was covered; nothing was not in the docs.')).toEqual([])
    expect(docGaps('I checked what is not in the docs.\n- a list that is something else')).toEqual([])
  })

  it('stops at the next heading, and finds nothing without a section', () => {
    expect(docGaps('**Not in the docs**\n\n## Next steps\n- run it')).toEqual([])
    expect(docGaps('No section here.\n- a')).toEqual([])
  })
})
