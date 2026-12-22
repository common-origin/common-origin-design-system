import React from 'react'
import styled, { css } from 'styled-components'
import tokens from '../../../lib/cssTokens'
import { Icon } from '../../atoms/Icon'
import { Popover } from '../Popover'

const { semantic } = tokens
const { color, typography, size, border, radius } = semantic

export type AILabelKind = 'suggested' | 'removal'
export type AILabelSize = 'small' | 'medium'

export interface AILabelProps {
  /**
   * What the agent proposes for the item: a change or addition ("Suggested"), or its removal
   * ("Will be removed"). The wording is fixed so it reads the same in every product (decision 0046).
   * @default 'suggested'
   */
  kind?: AILabelKind
  /**
   * Size on the label scale (decision 0018): small (20px) for dense lists, medium (24px) elsewhere.
   * @default 'medium'
   */
  size?: AILabelSize
  /**
   * What the agent did and why, supplied by the product. When it's set, the label is a button that
   * opens it in a Popover; without it, the label is plain text (#414).
   */
  explanation?: React.ReactNode
  /** Test identifier for automated testing */
  'data-testid'?: string
}

const labels: Record<AILabelKind, string> = {
  suggested: 'Suggested',
  removal: 'Will be removed',
}

const sizeConfig = {
  small: { font: typography.caption, gap: semantic.space[100], icon: 'xs' as const },
  medium: { font: typography.small, gap: semantic.space[200], icon: 'sm' as const },
}

const StyledAILabel = styled.span.withConfig({
  shouldForwardProp: (prop) => !prop.startsWith('$')
})<{ $size: AILabelSize; $interactive?: boolean }>`
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  min-height: ${({ $size }) => size.label[$size]};
  gap: ${({ $size }) => sizeConfig[$size].gap};
  font: ${({ $size }) => sizeConfig[$size].font};
  color: ${color.text.ai};
  white-space: nowrap;

  /* With an explanation it's a button that looks like the label: hover underlines it as a link is,
     focus shows the system's ring, and the hit area is at least the pointer target (0051) */
  ${({ $interactive }) => $interactive && css`
    position: relative;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: ${radius.sm};
    background: none;
    text-align: start;
    cursor: pointer;

    &::after {
      content: '';
      position: absolute;
      inset: 50% 0 auto;
      min-height: ${size.pointerTarget};
      transform: translateY(-50%);
    }

    &:hover {
      text-decoration: underline;
    }

    &:focus {
      outline: none;
    }

    &:focus-visible {
      outline: ${border.focus};
      outline-offset: ${border.focusOffset};
    }
  `}
`

const StyledIcon = styled.span`
  display: inline-flex;
  color: ${color.icon.ai};
`

/**
 * AILabel marks content an agent has proposed but the user hasn't accepted (decision 0046): the AI
 * icon and a fixed label in the AI colour, never colour alone (decision 0043). It isn't a status
 * (use StatusLabel) or a category (use CategoryLabel), and it doesn't label AI features in general.
 * With an `explanation`, it opens the product's account of what the agent did in a Popover.
 *
 * @example
 * ```tsx
 * <AILabel />                  // "Suggested"
 * <AILabel kind="removal" />   // "Will be removed"
 * <AILabel explanation={<p>Swapped in a fish dish: you asked for more variety.</p>} />
 * ```
 */
export const AILabel: React.FC<AILabelProps> = ({
  kind = 'suggested',
  size: labelSize = 'medium',
  explanation,
  'data-testid': dataTestId,
}) => {
  const content = (
    <>
      {/* Decorative: the label says it (decision 0028) */}
      <StyledIcon aria-hidden="true">
        <Icon name="ai" size={sizeConfig[labelSize].icon} iconColor="inherit" />
      </StyledIcon>
      {labels[kind]}
    </>
  )

  if (explanation === undefined || explanation === null || explanation === false) {
    return (
      <StyledAILabel $size={labelSize} data-testid={dataTestId}>
        {content}
      </StyledAILabel>
    )
  }

  return (
    <Popover
      trigger={
        <StyledAILabel as="button" type="button" $size={labelSize} $interactive data-testid={dataTestId}>
          {content}
        </StyledAILabel>
      }
    >
      {explanation}
    </Popover>
  )
}

AILabel.displayName = 'AILabel'
