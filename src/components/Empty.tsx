import * as React from "react";
import { cx, flag } from "../utils";
import { IconInbox } from "./icons";

export interface EmptyProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** An icon or small illustration above the title. */
  icon?: React.ReactNode;
  /** What is missing, in plain words. */
  title: React.ReactNode;
  /** What the person can do about it. */
  description?: React.ReactNode;
  /** The action that fills the space. */
  actions?: React.ReactNode;
  /** Drop the dashed frame when the empty state sits inside a card or table. */
  plain?: boolean;
}

/** Shown where content would be when there is none: no results, nothing saved yet. Point to the next step. */
export function Empty({ icon, title, description, actions, plain, className, ...rest }: EmptyProps) {
  return (
    <div className={cx("lg-empty", className)} data-plain={flag(plain)} {...rest}>
      <span className="lg-empty__icon" aria-hidden="true">
        {icon ?? <IconInbox size={36} strokeWidth={1.5} />}
      </span>
      <p className="lg-empty__title">{title}</p>
      {description && <p className="lg-empty__desc">{description}</p>}
      {actions && <div className="lg-empty__actions">{actions}</div>}
    </div>
  );
}

export interface StatProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** The figure. Pass it formatted: "250+", "12.467 – 31.512". */
  value: React.ReactNode;
  /** What the figure counts. */
  label: React.ReactNode;
  /** A qualifying line: the period, the source, the breakdown. */
  description?: React.ReactNode;
  /** Colour of the figure. */
  tone?: "default" | "primary";
  /** `lg` for a headline figure. */
  size?: "md" | "lg";
  /** Draw as a bordered card. */
  card?: boolean;
}

/** A headline figure with its label. Use a row of these instead of a chart when the numbers are the story. */
export function Stat({ value, label, description, tone = "default", size = "md", card, className, ...rest }: StatProps) {
  return (
    <div className={cx("lg-stat", className)} data-tone={tone} data-size={size} data-card={flag(card)} {...rest}>
      <span className="lg-stat__value">{value}</span>
      <span className="lg-stat__label">{label}</span>
      {description && <span className="lg-stat__desc">{description}</span>}
    </div>
  );
}
