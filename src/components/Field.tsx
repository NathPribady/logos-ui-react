import * as React from "react";
import { cx, flag } from "../utils";
import { useLocale, type Messages } from "../locale";

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  /** Adds the required marker. The control itself must also be `required`. */
  required?: boolean;
  /** Adds "(optional)" after the label. */
  optional?: boolean;
}

/** A form label. Use it through <Field> unless you are wiring ids by hand. */
export function Label({ required, optional, className, children, ...rest }: LabelProps) {
  const { t } = useLocale();
  return (
    <label className={cx("lg-label", className)} {...rest}>
      {children}
      {required && (
        <span className="lg-label__mark" aria-hidden="true">
          {" "}
          *
        </span>
      )}
      {optional && <span className="lg-label__optional"> ({t.optional})</span>}
    </label>
  );
}

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** Translate the browser's validity state into a message in the page's language. */
export function validationMessage(el: Control, t: Messages["validation"]): string {
  const v = el.validity;
  if (!v || v.valid) return "";
  if (v.customError) return el.validationMessage;
  if (v.valueMissing) return t.valueMissing;
  if (v.typeMismatch) return t.typeMismatch;
  if (v.tooShort) return t.tooShort((el as HTMLInputElement).minLength);
  if (v.tooLong) return t.tooLong((el as HTMLInputElement).maxLength);
  if (v.rangeUnderflow) return t.rangeUnderflow((el as HTMLInputElement).min);
  if (v.rangeOverflow) return t.rangeOverflow((el as HTMLInputElement).max);
  if (v.patternMismatch) return el.title || t.patternMismatch;
  if (v.stepMismatch) return t.stepMismatch;
  if (v.badInput) return t.badInput;
  return el.validationMessage;
}

export interface FieldProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** The control's visible label. */
  label?: React.ReactNode;
  /** Help text, linked to the control with aria-describedby. */
  hint?: React.ReactNode;
  /** Error message. Sets aria-invalid on the control and is announced. */
  error?: React.ReactNode;
  /** Marks the control as required and adds the marker to the label. */
  required?: boolean;
  /** Adds "(optional)" to the label. */
  optional?: boolean;
  /** Keep the label for screen readers but hide it visually. */
  labelHidden?: boolean;
  /** The control: any single input-like element. It receives id and aria attributes automatically. */
  children: React.ReactElement<Record<string, unknown>>;
}

/**
 * Wires a label, hint and error to one control (WCAG 1.3.1, 3.3.1, 3.3.2).
 * It also shows the browser's own validation result as an inline message in
 * the page's language: mark the control `required`, give it a `type` or
 * `pattern`, and wrap the fields in <Form>.
 */
export function Field({ label, hint, error, required, optional, labelHidden, children, className, id: idProp, ...rest }: FieldProps) {
  const { t } = useLocale();
  const gen = React.useId();
  const p = children.props;
  const id = idProp ?? (p.id as string | undefined) ?? gen;
  const [nativeError, setNativeError] = React.useState("");
  const message = error ?? (nativeError || undefined);
  const hintId = hint ? `${id}-hint` : undefined;
  const errId = message ? `${id}-error` : undefined;
  const describedBy = [p["aria-describedby"], errId, hintId].filter(Boolean).join(" ") || undefined;

  const control = React.cloneElement(children, {
    id,
    required: required ?? (p.required as boolean | undefined),
    "aria-describedby": describedBy,
    "aria-invalid": message ? "true" : p["aria-invalid"],
    onInvalid: (e: React.InvalidEvent<Control>) => {
      (p.onInvalid as ((e: React.InvalidEvent<Control>) => void) | undefined)?.(e);
      e.preventDefault(); // replace the browser's bubble with the inline message
      setNativeError(validationMessage(e.currentTarget, t.validation));
    },
    onInput: (e: React.FormEvent<Control>) => {
      (p.onInput as ((e: React.FormEvent<Control>) => void) | undefined)?.(e);
      if (nativeError) setNativeError(validationMessage(e.currentTarget, t.validation));
    },
  });

  return (
    <div className={cx("lg-field", className)} data-invalid={flag(message)} {...rest}>
      {label && (
        <Label htmlFor={id} required={required} optional={optional} className={labelHidden ? "lg-sr-only" : undefined}>
          {label}
        </Label>
      )}
      {control}
      {message && (
        <p id={errId} className="lg-field__error" role={error ? "alert" : undefined}>
          {message}
        </p>
      )}
      {hint && (
        <p id={hintId} className="lg-field__hint">
          {hint}
        </p>
      )}
    </div>
  );
}

export interface FieldsetProps extends Omit<React.FieldsetHTMLAttributes<HTMLFieldSetElement>, "children"> {
  /** The group's label, rendered as <legend>. */
  legend: React.ReactNode;
  /** Help text under the legend. */
  hint?: React.ReactNode;
  /** Error message for the whole group. It is announced when it appears. */
  error?: React.ReactNode;
  /** Keep the legend for screen readers but hide it visually. */
  legendHidden?: boolean;
  /** The controls in the group. */
  children?: React.ReactNode;
}

/** Groups related controls under one legend (radio groups, address blocks). */
export function Fieldset({ legend, hint, error, legendHidden, className, children, ...rest }: FieldsetProps) {
  const id = React.useId();
  const describedBy = [error ? `${id}-error` : null, hint ? `${id}-hint` : null].filter(Boolean).join(" ") || undefined;
  return (
    <fieldset className={cx("lg-fieldset", className)} aria-describedby={describedBy} data-invalid={flag(error)} {...rest}>
      <legend className={legendHidden ? "lg-sr-only" : "lg-label"}>{legend}</legend>
      {hint && (
        <p id={`${id}-hint`} className="lg-field__hint">
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p id={`${id}-error`} className="lg-field__error" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}

export interface FormProps extends Omit<React.FormHTMLAttributes<HTMLFormElement>, "onSubmit"> {
  /** Called only when every field is valid. Receives the form's data. Omit it to let the browser submit normally. */
  onSubmit?: (data: FormData, event: React.FormEvent<HTMLFormElement>) => void;
}

/**
 * A <form> that validates with the browser's constraint API but reports
 * through <Field>: on a failed submit each invalid field shows its message and
 * focus moves to the first one, so nobody has to hunt for the problem (WCAG 3.3.1, 3.3.3).
 */
export const Form = /* @__PURE__ */ React.forwardRef<HTMLFormElement, FormProps>(function Form({ onSubmit, className, ...rest }, ref) {
  return (
    <form
      ref={ref}
      noValidate
      className={cx("lg-form", className)}
      onSubmit={(e) => {
        const form = e.currentTarget;
        if (!form.checkValidity()) {
          e.preventDefault();
          form.querySelector<HTMLElement>(":invalid:not(fieldset)")?.focus();
          return;
        }
        if (onSubmit) {
          e.preventDefault();
          onSubmit(new FormData(form), e);
        }
      }}
      {...rest}
    />
  );
});
