import styled from 'styled-components'
import tokens from '@/lib/cssTokens'
import { forcedColors } from '../../../lib/styleUtils'

export type SelectableInputState = 'default' | 'error' | 'disabled'

interface StyledCheckboxInputProps {
  $state: SelectableInputState
  $checked: boolean
  $indeterminate?: boolean
}

/**
 * Hidden native checkbox input for accessibility
 * Maintains keyboard navigation and screen reader support
 */
export const HiddenCheckboxInput = styled.input.withConfig({
  shouldForwardProp: (prop) => !prop.startsWith('$'),
})<StyledCheckboxInputProps>`
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
  pointer-events: none;
`

/**
 * Custom checkbox visual component
 * 24px × 24px for 8px grid alignment
 * Uses component.input.* tokens for consistency with TextField
 */
export const StyledCheckbox = styled.span.withConfig({
  shouldForwardProp: (prop) => !prop.startsWith('$'),
})<StyledCheckboxInputProps>`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: ${tokens.component.checkbox.box.size};
  height: ${tokens.component.checkbox.box.size};
  min-width: ${tokens.component.checkbox.box.size};
  min-height: ${tokens.component.checkbox.box.size};
  border-radius: ${tokens.component.checkbox.box.borderRadius};
  border: ${tokens.component.input.default.borderWidth} solid;
  background-color: ${(props) =>
    props.$checked || props.$indeterminate
      ? tokens.semantic.color.fill.inverse
      : tokens.component.input.default.backgroundColor};
  border-color: ${(props) => {
    if (props.$state === 'error') return tokens.component.input.error.borderColor
    // A checked box's border matches its fill, so the box reads as solid
    if (props.$checked || props.$indeterminate)
      return tokens.semantic.color.fill.inverse
    return tokens.component.input.default.borderColor
  }};
  cursor: ${(props) => (props.$state === 'disabled' ? 'not-allowed' : 'pointer')};
  transition: background-color ${tokens.semantic.motion.duration.fast} ${tokens.semantic.motion.easing.decelerate},
              border-color ${tokens.semantic.motion.duration.fast} ${tokens.semantic.motion.easing.decelerate},
              ${tokens.semantic.motion.transition.focus};
  flex-shrink: 0;

  /* Hover state */
  ${HiddenCheckboxInput}:not(:disabled):hover + & {
    border-color: ${(props) =>
      props.$state === 'error'
        ? tokens.component.input.error.hover.borderColor
        : props.$checked || props.$indeterminate
          ? tokens.semantic.color.fill.inverse
          : tokens.component.input.hover.borderColor};
  }

  /* Focus state */
  ${HiddenCheckboxInput}:focus-visible + & {
    outline: ${tokens.component.input.focus.outline};
    outline-offset: ${tokens.semantic.border.focusOffset};
    border-color: ${(props) =>
      props.$state === 'error'
        ? tokens.component.input.error.focus.borderColor
        : tokens.component.input.focus.borderColor};
  }

  /* Disabled state */
  ${(props) =>
    props.$state === 'disabled' &&
    `
    background-color: ${tokens.component.input.disabled.backgroundColor};
    border-color: ${tokens.component.input.disabled.borderColor};
  `}

  /* Checkmark icon */
  &::after {
    content: '';
    position: absolute;
    display: ${(props) => (props.$checked ? 'block' : 'none')};
    left: 6px;
    top: 3px;
    width: 4px;
    height: 8px;
    border: solid ${tokens.semantic.color.text.inverse};
    border-width: 0 2px 2px 0;
    transform: rotate(45deg);
  }

  /* Indeterminate icon (horizontal line) */
  &::before {
    content: '';
    position: absolute;
    display: ${(props) => (props.$indeterminate ? 'block' : 'none')};
    left: 4px;
    top: 8px;
    width: 10px;
    height: 2px;
    background-color: ${tokens.semantic.color.text.inverse};
  }

  /* Forced colours drop fills (decision 0038): a checked or indeterminate box takes the system
     selection colour, or GrayText when disabled, and its mark the matching text colour. The
     indeterminate dash is a fill, so it needs the same treatment. */
  ${(props) => {
    const on = props.$checked || props.$indeterminate
    const disabled = props.$state === 'disabled'
    if (!on) return disabled ? `${forcedColors} { border-color: GrayText; }` : ''
    const fill = disabled ? 'GrayText' : 'Highlight'
    const mark = disabled ? 'Canvas' : 'HighlightText'
    return `${forcedColors} {
      forced-color-adjust: none;
      background-color: ${fill};
      border-color: ${fill};
      &::after { border-color: ${mark}; }
      &::before { background-color: ${mark}; }
    }`
  }}
`

/**
 * Container for checkbox with proper spacing and alignment
 * The small control height, so the row follows density: 24px in compact, 32px at default
 * (decision 0061)
 */
export const StyledCheckboxContainer = styled.label.withConfig({
  shouldForwardProp: (prop) => !prop.startsWith('$'),
})<{ $disabled: boolean; $labelPosition: 'left' | 'right' }>`
  display: inline-flex;
  align-items: center;
  gap: ${tokens.semantic.space[300]};
  cursor: ${(props) => (props.$disabled ? 'not-allowed' : 'pointer')};
  min-height: ${tokens.semantic.size.control.sm};
  flex-direction: ${(props) => (props.$labelPosition === 'left' ? 'row-reverse' : 'row')};
  user-select: none;
`

/**
 * Label text with proper typography
 */
export const StyledCheckboxLabel = styled.span.withConfig({
  shouldForwardProp: (prop) => !prop.startsWith('$'),
})<{ $disabled: boolean }>`
  font: ${tokens.component.input.default.font};
  color: ${(props) =>
    props.$disabled
      ? tokens.component.input.disabled.textColor
      : tokens.component.input.default.textColor};
`
