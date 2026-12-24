import React, { forwardRef, useId, InputHTMLAttributes } from 'react'
import styled from 'styled-components'
import tokens from '@/lib/cssTokens'
import { forcedColors, reducedMotion } from '../../../lib/styleUtils'
import { StyledCheckboxContainer, StyledCheckboxLabel } from '../Checkbox/SelectableInputBase'

const { semantic, component } = tokens

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'role'> {
  /**
   * The visible label: the setting the switch turns on and off
   */
  label: string
  /**
   * Whether the switch is on
   */
  checked?: boolean
  /**
   * Position of the label relative to the switch
   * @default 'right'
   */
  labelPosition?: 'left' | 'right'
  /**
   * Helper text displayed below the switch
   */
  helperText?: string
  /**
   * Whether the switch is disabled
   */
  disabled?: boolean
  /**
   * Called when the switch is turned on or off, with the input's change event. Read
   * `event.target.checked` for the new state, and apply it at once
   */
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void
  /**
   * Additional ARIA description for accessibility
   */
  'aria-describedby'?: string
}

// The track matches Checkbox's box in height, so the two line up in a row (P5)
const TRACK_WIDTH = semantic.size[800]
const TRACK_HEIGHT = semantic.size[500]
const THUMB = semantic.size[400]
const BORDER = component.input.default.borderWidth
// The thumb sits centred in the track's height, inside its border
const INSET = `calc((${TRACK_HEIGHT} - ${THUMB}) / 2 - ${BORDER})`
const TRAVEL = `calc(${TRACK_WIDTH} - ${TRACK_HEIGHT})`

const HiddenSwitchInput = styled.input`
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
  pointer-events: none;
`

const StyledTrack = styled.span.withConfig({
  shouldForwardProp: (prop) => !prop.startsWith('$'),
})<{ $checked: boolean; $disabled: boolean }>`
  position: relative;
  display: inline-block;
  box-sizing: border-box;
  flex-shrink: 0;
  width: ${TRACK_WIDTH};
  height: ${TRACK_HEIGHT};
  border-radius: ${semantic.radius.full};
  border: ${BORDER} solid;
  /* Off: a neutral fill with the input edge, which meets 3:1 (decision 0025), and a thumb in the
     emphasis fill. On: the inverse fill a checked Checkbox takes, its edge clear so the fill shows
     through, and a thumb in the raised surface, like Slider's */
  background-color: ${({ $checked }) => ($checked ? semantic.color.fill.inverse : semantic.color.fill.default)};
  border-color: ${({ $checked }) => ($checked ? semantic.color.border.none : component.input.default.borderColor)};
  /* Disabled dims the whole switch, as Slider does, so on and off stay readable */
  opacity: ${({ $disabled }) => ($disabled ? semantic.opacity.disabled : semantic.opacity.full)};
  cursor: ${({ $disabled }) => ($disabled ? 'not-allowed' : 'pointer')};
  transition: background-color ${semantic.motion.duration.fast} ${semantic.motion.easing.decelerate},
    border-color ${semantic.motion.duration.fast} ${semantic.motion.easing.decelerate},
    ${semantic.motion.transition.focus};

  &::after {
    content: '';
    position: absolute;
    top: ${INSET};
    left: ${INSET};
    width: ${THUMB};
    height: ${THUMB};
    border-radius: ${semantic.radius.full};
    background-color: ${({ $checked }) => ($checked ? semantic.surface.raised : semantic.color.fill.emphasis)};
    transform: translateX(${({ $checked }) => ($checked ? TRAVEL : '0')});
    transition: transform ${semantic.motion.duration.fast} ${semantic.motion.easing.decelerate},
      background-color ${semantic.motion.duration.fast} ${semantic.motion.easing.decelerate};
  }

  ${reducedMotion`
    transition: none;
    &::after { transition: none; }
  `}

  ${HiddenSwitchInput}:not(:disabled):hover + & {
    ${({ $checked }) =>
      $checked
        ? ''
        : `background-color: ${semantic.color.fill['default-hover']}; border-color: ${component.input.hover.borderColor};`}
  }

  ${HiddenSwitchInput}:focus-visible + & {
    outline: ${component.input.focus.outline};
    outline-offset: ${semantic.border.focusOffset};
  }

  /* Forced colours drop fills (decision 0038): the track keeps its border, and an on switch takes
     the system selection colour, or GrayText when disabled */
  ${({ $checked, $disabled }) => {
    const edge = $disabled ? 'GrayText' : $checked ? 'Highlight' : 'ButtonText'
    return `${forcedColors} {
      forced-color-adjust: none;
      opacity: 1;
      border-color: ${edge};
      background-color: ${$checked ? edge : 'Canvas'};
      &::after { background-color: ${$checked ? ($disabled ? 'Canvas' : 'HighlightText') : edge}; }
    }`
  }}
`

const StyledFieldContainer = styled.div`
  display: inline-flex;
  flex-direction: column;
  gap: ${semantic.space[100]};
`

const StyledHelperText = styled.span`
  font: ${component.field.helperText.typography};
  color: ${component.field.helperText.color};
  /* Align with the label, after the track and the gap */
  margin-left: calc(${TRACK_WIDTH} + ${semantic.space[300]});
  display: block;
`

/**
 * Switch: turns a setting on or off, taking effect at once. For a choice that's submitted with
 * a form, use Checkbox (#460).
 *
 * It's a native checkbox with `role="switch"`, so Space toggles it, its visible label names it,
 * and screen readers announce it as a switch, on or off.
 *
 * @example
 * ```tsx
 * <Switch label="Use soon" checked={useSoon} onChange={(e) => setUseSoon(e.target.checked)} />
 * ```
 */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(
  (
    {
      label,
      checked = false,
      labelPosition = 'right',
      helperText,
      disabled = false,
      onChange,
      id: providedId,
      'aria-describedby': ariaDescribedby,
      ...rest
    },
    ref
  ) => {
    const generatedId = useId()
    const id = providedId || generatedId
    const helperTextId = `${id}-helper-text`
    const describedBy = [ariaDescribedby, helperText ? helperTextId : undefined].filter(Boolean).join(' ')

    return (
      <StyledFieldContainer>
        <StyledCheckboxContainer $disabled={disabled} $labelPosition={labelPosition}>
          <HiddenSwitchInput
            ref={ref}
            type="checkbox"
            role="switch"
            id={id}
            checked={checked}
            disabled={disabled}
            onChange={onChange}
            aria-describedby={describedBy || undefined}
            {...rest}
          />
          <StyledTrack $checked={checked} $disabled={disabled} aria-hidden="true" />
          <StyledCheckboxLabel $disabled={disabled}>{label}</StyledCheckboxLabel>
        </StyledCheckboxContainer>
        {helperText && <StyledHelperText id={helperTextId}>{helperText}</StyledHelperText>}
      </StyledFieldContainer>
    )
  }
)

Switch.displayName = 'Switch'
