import * as React from "react";
import { cx } from "../utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Colour. Keep the status colours for what they mean, and say the status in the text too. */
  variant?: "primary" | "solid" | "outline" | "neutral" | "success" | "warning" | "danger" | "info";
  /** `sm` fits inside tables and dense lists. */
  size?: "sm" | "md";
  /** `pill` for statuses and counts, `tag` (squarer) for categories and keywords. */
  shape?: "pill" | "tag";
  /** A small dot before the text, for live or status badges. */
  dot?: boolean;
}

/** A short, static label: a status, a count, a category. Not interactive; for filters use <Chip>. */
export function Badge({ variant = "primary", size = "md", shape = "pill", dot, className, children, ...rest }: BadgeProps) {
  return (
    <span className={cx("lg-badge", className)} data-variant={variant} data-size={size} data-shape={shape} {...rest}>
      {dot && <span className="lg-badge__dot" aria-hidden="true" />}
      {children}
    </span>
  );
}
