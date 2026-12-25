/** The eval harness's count of what a session said the docs didn't answer (#453, #462), and of its use of the MCP server (#429) */
import { docGaps, isolationProblems, readTranscript } from '../../evals/lib/transcript.mjs'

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

describe('a session that used the MCP server (#429)', () => {
  const line = (value: object) => JSON.stringify(value)
  const use = (name: string, input: object) => line({ type: 'assistant', message: { content: [{ type: 'tool_use', name, input }] } })
  const transcript = [
    line({ type: 'system', subtype: 'init', skills: [], plugins: [], mcp_servers: [{ name: 'common-origin', status: 'connected' }] }),
    use('ReadMcpResourceTool', { server: 'common-origin', uri: 'common-origin://workflow' }),
    use('mcp__common-origin__search_guidance', { query: 'a list of rows' }),
    use('mcp__common-origin__get_component', { name: 'ListItem' }),
    use('mcp__common-origin__get_tokens', { category: 'space' }),
    use('ReadMcpResourceTool', { server: 'common-origin', uri: 'common-origin://components/Modal' }),
    use('mcp__common-origin__get_component', { name: 'listitem' }),
    use('mcp__common-origin__get_component', { name: 'Table' }),
    use('ReadMcpResourceTool', { server: 'another', uri: 'common-origin://components/Nope' }),
    line({ type: 'result', num_turns: 6, result: 'Done.' }),
  ].join('\n')

  const names = { components: [{ name: 'ListItem', id: 'list-item' }, { name: 'Modal', id: 'modal' }], categories: ['space'] }

  it('counts its calls, and each entry it read through them once, by its own name', () => {
    const session = readTranscript(transcript, names)
    expect(session.mcpCalls).toBe(7)
    // listitem is ListItem again, and there's no Table
    expect(session.entries).toEqual(['components/ListItem', 'components/Modal', 'tokens/space'])
    expect(session.read).toMatchObject({ components: true, tokens: true, skill: true })
  })

  it('records the MCP servers the session started with', () => {
    expect(readTranscript(transcript).loaded?.mcpServers).toEqual(['common-origin:connected'])
  })

  it("flags an arm's server that's missing or didn't connect, and any other server", () => {
    const found = (mcpServers: string[]) => ({ skills: [], plugins: [], mcpServers })
    expect(isolationProblems(found(['common-origin:connected']), [], [], ['common-origin'])).toEqual([])
    expect(isolationProblems(found(['common-origin:failed']), [], [], ['common-origin'])).toEqual([
      "MCP servers it shouldn't have, or that didn't connect: common-origin:failed",
      'MCP servers it should have: common-origin:connected',
    ])
    expect(isolationProblems(found(['common-origin:connected']), [], [])).toEqual([
      "MCP servers it shouldn't have, or that didn't connect: common-origin:connected",
    ])
  })
})
