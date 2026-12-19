import React, { useEffect, useId, useState } from 'react'
import styled, { css } from 'styled-components'
import tokens from '@/lib/cssTokens'
// The clip timer needs the resolved duration, not its CSS variable (decision 0041)
// eslint-disable-next-line no-restricted-imports
import tokenValues from '../../../styles/tokens.json'
import { interactiveRow, reducedMotion, rowRadius } from '../../../lib/styleUtils'
import { Icon } from '../../atoms/Icon'
import { useSidebarNav } from '../SidebarNavItem/SidebarNavContext'
import { SidebarNavItem } from '../SidebarNavItem'
import { Fold, ROW_INSET } from '../SidebarNavItem/sidebarNavMotion'

// How long the items take to show or hide: the clip lifts after this even if no transition ran
// (reduced motion, or a background tab)
const COLLAPSE_MS = parseInt(tokenValues.semantic.motion.duration.moderate, 10)

const { semantic, component } = tokens
const { space, color, motion, size, border, typography } = semantic
// The items' icon-to-label gap, an interim token that follows density (issue 396, decision 0060)
const { item } = component.sidebarNav

export interface SidebarNavSectionProps {
  /** The section's visible label, which also names its list */
  label: string
  /** The section's `SidebarNavItem`s */
  children: React.ReactNode
  /**
   * Whether the label is a disclosure button that shows and hides the items.
   * @default false
   */
  collapsible?: boolean
  /** Whether the items are shown (controlled). Use with `onExpandedChange`. */
  expanded?: boolean
  /**
   * Whether the items start shown (uncontrolled).
   * @default true
   */
  defaultExpanded?: boolean
  /** Called when a collapsible section is shown or hidden */
  onExpandedChange?: (expanded: boolean) => void
  /**
   * One action for the section, such as an IconButton for "New chat" or "Search". Hidden in the
   * rail.
   */
  action?: React.ReactElement
  /** Test identifier for the section */
  'data-testid'?: string
}

// The space above a section is the same expanded and in the rail, so the switch never shifts rows;
// only the rule's colour changes: clear when the label separates the section, visible in the rail,
// where there's no label (issue 348)
const Section = styled(Fold).withConfig({
  shouldForwardProp: (prop) => !prop.startsWith('$'),
})<{ $collapsed: boolean }>`
  margin-top: ${space[200]};
  padding-top: ${space[100]};
  border-top: ${border.width.thin} solid ${({ $collapsed }) => ($collapsed ? color.border.default : 'transparent')};

  /* Nothing above to separate it from */
  &:first-child {
    margin-top: 0;
    padding-top: 0;
    border-top: none;
  }
`

const Header = styled.div`
  display: flex;
  align-items: center;
  gap: ${space[100]};
  min-height: ${size.control.sm};
`

// The label's look: quiet, small and muted, so the items lead
const labelText = css`
  font: ${typography.caption};
  color: ${color.text.muted};
`

// The header lines up with the items in every density (0060): it starts at their icon column and
// takes their right padding
const StaticLabel = styled.div`
  ${labelText}
  flex: 1;
  min-width: 0;
  padding: 0 ${space.inset.md} 0 ${ROW_INSET};
`


const Disclosure = styled.button.withConfig({
  shouldForwardProp: (prop) => !prop.startsWith('$'),
})<{ $expanded: boolean }>`
  ${labelText}
  display: flex;
  align-items: center;
  /* The caret is the items' icon size, so with their inset and gap it sits on their icon column and
     the label starts where theirs do */
  gap: ${item.gap};
  flex: 1;
  min-width: 0;
  box-sizing: border-box;
  min-height: ${size.control.sm};
  padding: 0 ${space.inset.md} 0 ${ROW_INSET};
  border: none;
  border-radius: ${rowRadius};
  background: none;
  text-align: left;
  cursor: pointer;
  transition: background-color ${motion.duration.fast} ${motion.easing.decelerate};

  ${interactiveRow()}

  &:focus {
    outline: none;
  }

  &:focus-visible {
    outline: ${border.focus};
    outline-offset: calc(-1 * ${border.focusOffset});
  }

  /* The caret points down when shown and right when hidden */
  & > span:first-child {
    transition: transform ${motion.duration.fast} ${motion.easing.standard};
    transform: rotate(${({ $expanded }) => ($expanded ? '0deg' : '-90deg')});
  }

  ${reducedMotion} {
    & > span:first-child {
      transition: none;
    }
  }
`

// The items' height animates from nothing to their own height with grid rows, so no
// "no limit" max-height is needed. Once hidden, the items leave the keyboard and screen readers.
const Collapse = styled.div.withConfig({
  shouldForwardProp: (prop) => !prop.startsWith('$'),
})<{ $expanded: boolean }>`
  display: grid;
  grid-template-rows: ${({ $expanded }) => ($expanded ? '1fr' : '0fr')};
  opacity: ${({ $expanded }) => ($expanded ? 1 : 0)};
  /* Shown items inherit, so a section folded away in the rail hides them too */
  visibility: ${({ $expanded }) => ($expanded ? 'inherit' : 'hidden')};
  /* The items fold and fade together (issue 348) */
  transition: grid-template-rows ${motion.duration.moderate} ${motion.easing.decelerate},
    opacity ${motion.duration.moderate} ${motion.easing.decelerate},
    visibility ${motion.duration.moderate} ${motion.easing.decelerate};

  ${reducedMotion} {
    transition: opacity ${motion.duration.fast} ${motion.easing.decelerate},
      visibility ${motion.duration.fast} ${motion.easing.decelerate};
  }
`

// Clipped only while hidden or moving: once shown, an item's Badge can overhang its row
const List = styled.ul.withConfig({
  shouldForwardProp: (prop) => !prop.startsWith('$'),
})<{ $clip: boolean }>`
  min-height: 0;
  overflow: ${({ $clip }) => ($clip ? 'hidden' : 'visible')};
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
`

/**
 * A labelled group of SidebarNavItems (#328), optionally collapsible, with one optional action.
 * In the rail its label and action are hidden and a rule separates it from the section above.
 */
export const SidebarNavSection = ({
  label,
  children,
  collapsible = false,
  expanded: expandedProp,
  defaultExpanded = true,
  onExpandedChange,
  action,
  'data-testid': dataTestId,
}: SidebarNavSectionProps) => {
  const { collapsed, inNav } = useSidebarNav()
  const labelId = useId()
  const listId = useId()
  const [uncontrolledExpanded, setUncontrolledExpanded] = useState(defaultExpanded)
  const [animating, setAnimating] = useState(false)
  const isControlled = expandedProp !== undefined
  const userExpanded = isControlled ? expandedProp : uncontrolledExpanded
  // The rail has no disclosure button, so a section always shows its items there
  const expanded = !collapsible || collapsed || userExpanded

  useEffect(() => {
    if (!animating) return
    const timer = setTimeout(() => setAnimating(false), COLLAPSE_MS)
    return () => clearTimeout(timer)
  }, [animating])

  const toggle = () => {
    const next = !expanded
    setAnimating(true)
    if (!isControlled) setUncontrolledExpanded(next)
    onExpandedChange?.(next)
  }

  // The rail shows items by their icons only; a section with none has nothing to show there, so it
  // isn't drawn at all, not even its separating rule. Items wrapped in other components count as
  // showing, since their icons can't be seen from here.
  const showsInRail = React.Children.toArray(children).some(
    (child) => !React.isValidElement(child) || child.type !== SidebarNavItem || Boolean((child.props as { icon?: unknown }).icon)
  )

  // The header stays mounted, folding away in the rail; the list keeps its name from it there
  const header = (
    <Header>
      {collapsible ? (
        <Disclosure
          type="button"
          id={labelId}
          aria-expanded={expanded}
          aria-controls={listId}
          $expanded={expanded}
          onClick={toggle}
        >
          <Icon name="caretDown" size="sm" iconColor="inherit" />
          {label}
        </Disclosure>
      ) : (
        <StaticLabel id={labelId}>{label}</StaticLabel>
      )}
      {action}
    </Header>
  )

  return (
    // In a SidebarNav the body is one list, so the section is one of its items
    // In the rail, a section with nothing to show folds away, rule and all
    <Section
      as={inNav ? 'li' : 'div'}
      $open={!collapsed || showsInRail}
      $collapsed={collapsed}
      data-testid={dataTestId}
    >
      <div>
        <Fold $open={!collapsed}>
          <div>{header}</div>
        </Fold>
        <Collapse
          $expanded={expanded}
          onTransitionEnd={(event) => {
            if (event.target === event.currentTarget && event.propertyName === 'grid-template-rows') setAnimating(false)
          }}
        >
          <List id={listId} aria-labelledby={labelId} $clip={!expanded || animating}>
            {children}
          </List>
        </Collapse>
      </div>
    </Section>
  )
}

SidebarNavSection.displayName = 'SidebarNavSection'
