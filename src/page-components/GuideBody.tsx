import Link from 'next/link'
import { Fragment } from 'react'
import styled from 'styled-components'
import { CodeBlock, Stack, Typography } from '../components'
import type { GuideBlock, GuideInline } from '../lib/guides'
import { guideExamples } from './guideExamples'
import tokens from '@/lib/cssTokens'

const { semantic } = tokens

const TextLink = styled(Link)`
  color: ${semantic.color.text.accent};
  text-decoration: underline;
`

// A long path breaks where it must, so it never widens a phone's page
const InlineCode = styled.code`
  overflow-wrap: anywhere;
`

const GuideList = styled.ul`
  margin: 0;
  padding-left: ${semantic.space[600]};
  display: grid;
  gap: ${semantic.space[200]};
  font: ${semantic.typography.body};
  color: ${semantic.color.text.muted};
`

// The table scrolls sideways on narrow screens instead of squeezing its columns
const TableScroll = styled.div`
  /* Positioned, so a component's visually hidden text scrolls with its cell instead of widening the page */
  position: relative;
  overflow-x: auto;
  /* A flex child: without these it grows to the table's width and gets clipped instead */
  min-width: 0;
  max-width: 100%;

  &:focus-visible {
    outline: ${semantic.border.focus};
    outline-offset: ${semantic.border.focusOffset};
  }
`

const Table = styled.table`
  /* As wide as its columns need, up to the limit each cell sets, and never narrower than the page */
  width: max-content;
  min-width: 100%;
  border-collapse: collapse;
  font: ${semantic.typography.small};
  color: ${semantic.color.text.default};

  th,
  td {
    max-width: ${semantic.size[5600]};
    text-align: left;
    vertical-align: middle;
    padding: ${semantic.space[300]} ${semantic.space[200]};
    border-bottom: ${semantic.border.default};
  }

  th {
    font: ${semantic.typography.labelMedium};
    color: ${semantic.color.text.muted};
  }
`

const textOf = (nodes: GuideInline[]): string => nodes.map((n) => ('children' in n ? textOf(n.children) : n.text)).join('')

function Inline({ nodes }: { nodes: GuideInline[] }) {
  return (
    <>
      {nodes.map((node, i) => {
        switch (node.type) {
          case 'text':
            return <Fragment key={i}>{node.text}</Fragment>
          case 'code':
            return <InlineCode key={i}>{node.text}</InlineCode>
          case 'strong':
            return <strong key={i}><Inline nodes={node.children} /></strong>
          case 'em':
            return <em key={i}><Inline nodes={node.children} /></em>
          case 'link':
            return <TextLink key={i} href={node.href}><Inline nodes={node.children} /></TextLink>
          case 'example':
            return <Fragment key={i}>{guideExamples[node.id]}</Fragment>
        }
      })}
    </>
  )
}

function Block({ block }: { block: GuideBlock }) {
  switch (block.type) {
    case 'heading':
      // A guide's sections are h2 under its title, one text style smaller than their level
      return (
        <div id={block.id}>
          <Typography variant={block.depth === 2 ? 'h3' : 'h5'} as={`h${block.depth}` as 'h2'}>{block.text}</Typography>
        </div>
      )
    case 'paragraph':
      return <Typography variant="body" color="subdued"><Inline nodes={block.children} /></Typography>
    case 'code':
      return <CodeBlock>{block.text}</CodeBlock>
    case 'list':
      return (
        <GuideList as={block.ordered ? 'ol' : 'ul'}>
          {block.items.map((item, i) => <li key={i}><Inline nodes={item} /></li>)}
        </GuideList>
      )
    case 'table':
      return (
        // Focusable, so it scrolls from the keyboard in every browser
        <TableScroll role="group" aria-label={`Table: ${block.header.map(textOf).join(', ')}`} tabIndex={0}>
          <Table>
            <thead>
              <tr>{block.header.map((cell, i) => <th key={i} scope="col"><Inline nodes={cell} /></th>)}</tr>
            </thead>
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, i) => (i === 0 ? <th key={i} scope="row"><Inline nodes={cell} /></th> : <td key={i}><Inline nodes={cell} /></td>))}
                </tr>
              ))}
            </tbody>
          </Table>
        </TableScroll>
      )
    case 'example':
      return <>{guideExamples[block.id]}</>
  }
}

/** A guide's content (decision 0070), from the tree scripts/guides/guides.cjs builds. */
export function GuideBody({ blocks }: { blocks: GuideBlock[] }) {
  return (
    <Stack direction="column" gap="lg">
      {blocks.map((block, i) => <Block key={i} block={block} />)}
    </Stack>
  )
}
