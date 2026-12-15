import * as React from "react";
import { cx } from "../utils";

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  /** `lg` is the tall search-box size. */
  size?: "sm" | "md" | "lg";
  /** Marks the field as invalid. <Field error> sets this for you. */
  invalid?: boolean;
}

/** A single-line text field. Pair it with <Field> for its label. */
export const Input = /* @__PURE__ */ React.forwardRef<HTMLInputElement, InputProps>(function Input({ size = "md", invalid, className, ...rest }, ref) {
  return <input ref={ref} className={cx("lg-input", className)} data-size={size} {...rest} aria-invalid={invalid ? "true" : rest["aria-invalid"]} />;
});

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Marks the field as wrong: a red border and aria-invalid. */
  invalid?: boolean;
  /** Grow with the content instead of scrolling. */
  autoResize?: boolean;
}

/** A multi-line text field. */
export const Textarea = /* @__PURE__ */ React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea({ invalid, autoResize, className, onInput, ...rest }, ref) {
  const handle: React.FormEventHandler<HTMLTextAreaElement> = (e) => {
    (onInput as React.FormEventHandler<HTMLTextAreaElement> | undefined)?.(e);
    if (autoResize) {
      const el = e.currentTarget;
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight + 2}px`;
    }
  };
  return <textarea ref={ref} className={cx("lg-input lg-textarea", className)} onInput={handle} {...rest} aria-invalid={invalid ? "true" : rest["aria-invalid"]} />;
});

const FIELD_WIRING = ["id", "required", "aria-describedby", "aria-invalid", "onInvalid", "onInput"];

/**
 * Joins an input with text or buttons on either side. Inside a <Field>, the
 * label, hint and error are passed on to the input, where they belong.
 */
export function InputGroup({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  const own = rest as Record<string, unknown>;
  let items = children;
  if (typeof own.onInvalid === "function" && own.id) {
    // These props came from <Field>: move them from the box to the first control in it.
    const wiring: Record<string, unknown> = {};
    for (const key of FIELD_WIRING) {
      if (own[key] !== undefined) wiring[key] = own[key];
      delete own[key];
    }
    let done = false;
    items = React.Children.map(children, (child) => {
      if (done || !React.isValidElement(child) || child.type === InputAddon) return child;
      done = true;
      const props = child.props as Record<string, unknown>;
      const chain = (name: "onInvalid" | "onInput") => (e: unknown) => {
        (props[name] as ((e: unknown) => void) | undefined)?.(e);
        (wiring[name] as (e: unknown) => void)(e);
      };
      return React.cloneElement(child as React.ReactElement<Record<string, unknown>>, { ...wiring, required: wiring.required ?? props.required, onInvalid: chain("onInvalid"), onInput: chain("onInput") });
    });
  }
  return (
    <div className={cx("lg-input-group", className)} {...rest}>
      {items}
    </div>
  );
}

/** Static text attached to an input inside <InputGroup>, such as a unit or URL prefix. */
export function InputAddon({ className, ...rest }: React.HTMLAttributes<HTMLSpanElement>) {
  return <span className={cx("lg-input-group__addon", className)} {...rest} />;
}

export interface NativeSelectOption {
  /** The value submitted for this option. */
  value: string;
  /** The option's text. */
  label: string;
  /** The option is shown but cannot be chosen. */
  disabled?: boolean;
}

export interface NativeSelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  /** Height of the control: 32, 40 or 48 px. */
  size?: "sm" | "md" | "lg";
  /** Marks the control as wrong: a red border and aria-invalid. */
  invalid?: boolean;
  /** The choices. Or pass `<option>` elements as children. */
  options?: NativeSelectOption[];
  /** Shown as the first, empty choice. */
  placeholder?: string;
}

/**
 * The browser's own <select>, styled. It opens the platform picker, which is
 * the best experience on phones; reach for <Select> only when options need
 * icons or descriptions.
 */
export const NativeSelect = /* @__PURE__ */ React.forwardRef<HTMLSelectElement, NativeSelectProps>(function NativeSelect(
  { size = "md", invalid, options, placeholder, className, children, ...rest },
  ref,
) {
  return (
    <select
      ref={ref}
      className={cx("lg-input lg-select", className)}
      data-size={size}
      // With a placeholder and no value yet, start on the placeholder rather than the first real option.
      defaultValue={placeholder !== undefined && rest.value === undefined && rest.defaultValue === undefined ? "" : undefined}
      {...rest}
      aria-invalid={invalid ? "true" : rest["aria-invalid"]}
    >
      {placeholder !== undefined && (
        <option value="" disabled={rest.required} hidden={rest.required}>
          {placeholder}
        </option>
      )}
      {options?.map((o) => (
        <option key={o.value} value={o.value} disabled={o.disabled}>
          {o.label}
        </option>
      ))}
      {children}
    </select>
  );
});
