import * as React from "react";
import { cx, flag, getElementRef, mergeRefs } from "../utils";

export type ButtonVariant = "primary" | "secondary" | "outline" | "soft" | "ghost" | "danger" | "link";
export type ButtonSize = "sm" | "md" | "lg" | "icon" | "icon-sm";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual weight. `primary` for the main action on a view; one per group. */
  variant?: ButtonVariant;
  /** `icon` and `icon-sm` are square, for buttons that hold only an icon; give those an aria-label. */
  size?: ButtonSize;
  /** Fully rounded ends, as used for filters and share actions. */
  pill?: boolean;
  /** Shows a spinner, sets aria-busy and blocks clicks. */
  loading?: boolean;
  /** Stretch to the container's width. */
  fullWidth?: boolean;
  /** Style the single child element (for example an <a>) as the button instead of rendering a <button>. */
  asChild?: boolean;
}

/**
 * The basic action. A native <button>, so keyboard activation, form submission
 * and focus come for free. Icon-only buttons need an aria-label.
 */
export const Button = /* @__PURE__ */ React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", pill, loading = false, fullWidth, asChild, className, children, disabled, type, ...rest },
  ref,
) {
  const shared = {
    className: cx("lg-btn", className),
    "data-variant": variant,
    "data-size": size,
    "data-pill": flag(pill),
    "data-full": flag(fullWidth),
    "data-loading": flag(loading),
    "aria-busy": loading || undefined,
    ...rest,
  };
  if (asChild && React.isValidElement(children)) {
    const child = children as React.ReactElement<Record<string, unknown>>;
    return React.cloneElement(child, {
      ...shared,
      className: cx(shared.className, child.props.className as string | undefined),
      "aria-disabled": disabled || loading || undefined,
      ref: mergeRefs(ref, getElementRef<HTMLButtonElement>(child)),
    });
  }
  return (
    <button ref={ref} type={type ?? "button"} disabled={disabled || loading} {...shared}>
      {children}
      {loading && (
        <span className="lg-btn__spinner" aria-hidden="true">
          <span className="lg-spinner" data-size="sm" />
        </span>
      )}
    </button>
  );
});

export interface ButtonGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Accessible name for the group. */
  label?: string;
}

/** Joins related buttons into one segmented shape. */
export function ButtonGroup({ label, className, ...rest }: ButtonGroupProps) {
  return <div role="group" aria-label={label} className={cx("lg-btn-group", className)} {...rest} />;
}
