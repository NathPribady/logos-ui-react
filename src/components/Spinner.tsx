import * as React from "react";
import { cx } from "../utils";
import { useLocale } from "../locale";

export interface SpinnerProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** The size follows the text around it: `sm` sits in a line of text, `lg` suits a whole panel. */
  size?: "sm" | "md" | "lg";
  /** Text for screen readers. Defaults to "Loading". */
  label?: string;
}

/** An indeterminate loading indicator with a screen-reader label. */
export function Spinner({ size = "md", label, className, ...rest }: SpinnerProps) {
  const { t } = useLocale();
  return (
    <span role="status" className={cx("lg-spinner", className)} data-size={size} {...rest}>
      <span className="lg-sr-only">{label ?? t.loading}</span>
    </span>
  );
}
