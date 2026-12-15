import * as React from "react";
import { cx, flag, mergeRefs, useControllable } from "../utils";
import { Fieldset } from "./Field";

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  /** Text beside the box. Without one, give the box an aria-label. */
  label?: React.ReactNode;
  /** Secondary line under the label. */
  description?: React.ReactNode;
  /** Marks the box as wrong: a red border and aria-invalid. */
  invalid?: boolean;
  /** The "some but not all" state of a parent checkbox. */
  indeterminate?: boolean;
  /** Draw the option as a selectable card. */
  card?: boolean;
}

/** A native checkbox with a custom look. */
export const Checkbox = /* @__PURE__ */ React.forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, description, invalid, indeterminate, card, className, disabled, id: idProp, ...rest },
  ref,
) {
  const gen = React.useId();
  const id = idProp ?? gen;
  const inner = React.useRef<HTMLInputElement | null>(null);
  React.useEffect(() => {
    if (inner.current) inner.current.indeterminate = !!indeterminate;
  }, [indeterminate]);
  const descId = description ? `${id}-desc` : undefined;
  return (
    <label htmlFor={id} className={cx("lg-check", className)} data-disabled={flag(disabled)} data-card={flag(card)}>
      <input
        ref={mergeRefs(ref, inner)}
        id={id}
        type="checkbox"
        className="lg-check__input"
        disabled={disabled}
        aria-describedby={descId}
        {...rest}
        aria-invalid={invalid ? "true" : rest["aria-invalid"]}
      />
      {(label || description) && (
        <span className="lg-check__text">
          {label && <span className="lg-check__label">{label}</span>}
          {description && (
            <span id={descId} className="lg-check__desc">
              {description}
            </span>
          )}
        </span>
      )}
    </label>
  );
});

export interface ChoiceOption {
  /** What the group reports when this option is chosen. */
  value: string;
  /** The option's text. */
  label: React.ReactNode;
  /** A secondary line under the label. */
  description?: React.ReactNode;
  /** The option is shown but cannot be chosen. */
  disabled?: boolean;
}

export interface CheckboxGroupProps extends Omit<React.FieldsetHTMLAttributes<HTMLFieldSetElement>, "onChange" | "defaultValue"> {
  /** The question being asked, rendered as the group's legend. */
  label: React.ReactNode;
  /** The choices. */
  options: ChoiceOption[];
  /** Values of the checked boxes (controlled). */
  value?: string[];
  /** Values checked to begin with. */
  defaultValue?: string[];
  /** Called with every checked value when a box is ticked or cleared. */
  onValueChange?: (value: string[]) => void;
  /** Field name for form posts; each checked box submits its value. */
  name?: string;
  /** `horizontal` lays the options out in a row that wraps. */
  orientation?: "vertical" | "horizontal";
  /** `cards` draws each option as a bordered, fully clickable card. */
  variant?: "default" | "cards";
  /** Help text under the legend. */
  hint?: React.ReactNode;
  /** Error message for the whole group. It is announced when it appears. */
  error?: React.ReactNode;
}

/** Several checkboxes answering one question. */
export function CheckboxGroup({ label, options, value, defaultValue = [], onValueChange, name, orientation = "vertical", variant = "default", hint, error, className, ...rest }: CheckboxGroupProps) {
  const [current, set] = useControllable(value, defaultValue, onValueChange);
  return (
    <Fieldset legend={label} hint={hint} error={error} className={className} {...rest}>
      <div className="lg-choices" data-orientation={orientation} data-variant={variant}>
        {options.map((o) => (
          <Checkbox
            key={o.value}
            name={name}
            value={o.value}
            label={o.label}
            description={o.description}
            disabled={o.disabled}
            card={variant === "cards"}
            checked={current.includes(o.value)}
            onChange={(e) => set(e.target.checked ? [...current, o.value] : current.filter((v) => v !== o.value))}
          />
        ))}
      </div>
    </Fieldset>
  );
}

export interface RadioProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  /** Text beside the button. Without one, give the button an aria-label. */
  label?: React.ReactNode;
  /** Secondary line under the label. */
  description?: React.ReactNode;
  /** Marks the button as wrong: a red border and aria-invalid. */
  invalid?: boolean;
  /** Draw the option as a selectable card. */
  card?: boolean;
}

/** A native radio button. Use it through <RadioGroup>. */
export const Radio = /* @__PURE__ */ React.forwardRef<HTMLInputElement, RadioProps>(function Radio({ label, description, invalid, card, className, disabled, id: idProp, ...rest }, ref) {
  const gen = React.useId();
  const id = idProp ?? gen;
  const descId = description ? `${id}-desc` : undefined;
  return (
    <label htmlFor={id} className={cx("lg-check", className)} data-disabled={flag(disabled)} data-card={flag(card)}>
      <input ref={ref} id={id} type="radio" className="lg-check__input" disabled={disabled} aria-describedby={descId} {...rest} aria-invalid={invalid ? "true" : rest["aria-invalid"]} />
      {(label || description) && (
        <span className="lg-check__text">
          {label && <span className="lg-check__label">{label}</span>}
          {description && (
            <span id={descId} className="lg-check__desc">
              {description}
            </span>
          )}
        </span>
      )}
    </label>
  );
});

export interface RadioGroupProps extends Omit<React.FieldsetHTMLAttributes<HTMLFieldSetElement>, "onChange" | "defaultValue"> {
  /** The question being asked, rendered as the group's legend. */
  label: React.ReactNode;
  /** Shared field name; required for the browser's arrow-key navigation. */
  name: string;
  /** The choices. */
  options: ChoiceOption[];
  /** Value of the chosen option (controlled). */
  value?: string;
  /** The option chosen to begin with. */
  defaultValue?: string;
  /** Called with the option's value when one is chosen. */
  onValueChange?: (value: string) => void;
  /** `horizontal` lays the options out in a row that wraps. */
  orientation?: "vertical" | "horizontal";
  /** `cards` draws each option as a bordered, fully clickable card. */
  variant?: "default" | "cards";
  /** One option must be chosen before the form can be sent. */
  required?: boolean;
  /** Help text under the legend. */
  hint?: React.ReactNode;
  /** Error message for the whole group. It is announced when it appears. */
  error?: React.ReactNode;
}

/** One choice from a few. Native radios in a fieldset: arrow keys work without any script. */
export function RadioGroup({ label, name, options, value, defaultValue, onValueChange, orientation = "vertical", variant = "default", required, hint, error, className, ...rest }: RadioGroupProps) {
  const [current, set] = useControllable(value, defaultValue ?? "", onValueChange);
  return (
    <Fieldset legend={label} hint={hint} error={error} className={className} {...rest}>
      <div className="lg-choices" data-orientation={orientation} data-variant={variant}>
        {options.map((o) => (
          <Radio
            key={o.value}
            name={name}
            value={o.value}
            label={o.label}
            description={o.description}
            disabled={o.disabled}
            required={required}
            card={variant === "cards"}
            checked={current === o.value}
            onChange={() => set(o.value)}
          />
        ))}
      </div>
    </Fieldset>
  );
}

export interface SwitchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  /** Text beside the switch. Name what is on when the switch is on. */
  label?: React.ReactNode;
  /** Secondary line under the label. */
  description?: React.ReactNode;
  /** `sm` fits dense settings lists. It still grows to a comfortable size on touch screens. */
  size?: "sm" | "md";
  /** Put the label before the switch and push the switch to the far edge, as in settings lists. */
  labelPosition?: "end" | "start";
}

/** An on/off setting that takes effect immediately. A checkbox with role="switch". */
export const Switch = /* @__PURE__ */ React.forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { label, description, size = "md", labelPosition = "end", className, disabled, id: idProp, ...rest },
  ref,
) {
  const gen = React.useId();
  const id = idProp ?? gen;
  const descId = description ? `${id}-desc` : undefined;
  return (
    <label htmlFor={id} className={cx("lg-switch", className)} data-size={size} data-disabled={flag(disabled)} data-label={labelPosition}>
      <input ref={ref} id={id} type="checkbox" role="switch" className="lg-switch__input" disabled={disabled} aria-describedby={descId} {...rest} />
      {(label || description) && (
        <span className="lg-check__text">
          {label && <span className="lg-check__label">{label}</span>}
          {description && (
            <span id={descId} className="lg-check__desc">
              {description}
            </span>
          )}
        </span>
      )}
    </label>
  );
});
