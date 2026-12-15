import * as React from "react";
import { clamp, cx, flag } from "../utils";
import { useLocale } from "../locale";

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  /** 0–max. Leave undefined while the amount of work is unknown. */
  value?: number;
  /** The value that means complete. */
  max?: number;
  /** Thickness of the bar. */
  size?: "sm" | "md" | "lg";
  /** Accessible name, e.g. "Uploading scans". */
  label?: string;
}

/** A linear progress bar for a task with a beginning and an end. */
export function Progress({ value, max = 100, size = "md", label, className, ...rest }: ProgressProps) {
  const { t } = useLocale();
  const indeterminate = value === undefined;
  const pct = indeterminate ? 0 : clamp((value / max) * 100, 0, 100);
  return (
    <div
      role="progressbar"
      aria-label={label ?? t.loading}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={indeterminate ? undefined : value}
      aria-valuetext={indeterminate ? undefined : `${Math.round(pct)}%`}
      className={cx("lg-progress", className)}
      data-size={size}
      data-indeterminate={flag(indeterminate)}
      {...rest}
    >
      <div className="lg-progress__bar" style={indeterminate ? undefined : { width: `${pct}%` }} />
    </div>
  );
}

export interface ProgressRingProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** 0–max. Leave undefined while the amount of work is unknown. */
  value?: number;
  /** The value that means complete. */
  max?: number;
  /** Diameter in px. */
  size?: number;
  /** Width of the ring's stroke in px. */
  thickness?: number;
  /** Accessible name, e.g. "Uploading scans". */
  label?: string;
  /** Content for the centre, such as the percentage. */
  children?: React.ReactNode;
}

/** Circular progress, for compact spots such as cards and buttons. */
export function ProgressRing({ value, max = 100, size = 48, thickness = 4, label, className, children, style, ...rest }: ProgressRingProps) {
  const { t } = useLocale();
  const indeterminate = value === undefined;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const ratio = indeterminate ? 0.25 : clamp(value / max, 0, 1);
  return (
    <div
      role="progressbar"
      aria-label={label ?? t.loading}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={indeterminate ? undefined : value}
      className={cx("lg-ring", className)}
      data-indeterminate={flag(indeterminate)}
      style={{ ...style, width: size, height: size }}
      {...rest}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle className="lg-ring__track" cx={size / 2} cy={size / 2} r={r} strokeWidth={thickness} />
        <circle className="lg-ring__bar" cx={size / 2} cy={size / 2} r={r} strokeWidth={thickness} strokeDasharray={`${c * ratio} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      {children != null && <span className="lg-ring__label">{children}</span>}
    </div>
  );
}

export interface MeterProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** What is being measured. */
  label: React.ReactNode;
  /** The measurement. */
  value: number;
  /** The lowest possible value. */
  min?: number;
  /** The highest possible value. */
  max?: number;
  /** The figure shown beside the label and announced, e.g. "7.2 GB of 10 GB". Defaults to a percentage. */
  valueLabel?: string;
  /** Colour carries severity; the label and figure carry the meaning. */
  tone?: "primary" | "success" | "warning" | "danger";
  /** Thickness of the bar. */
  size?: "sm" | "md";
}

/** A known quantity within a range: storage used, a quota, a score. Not for task progress; use <Progress>. */
export function Meter({ label, value, min = 0, max = 100, valueLabel, tone = "primary", size = "md", className, ...rest }: MeterProps) {
  const id = React.useId();
  const ratio = clamp((value - min) / (max - min || 1), 0, 1);
  const text = valueLabel ?? `${Math.round(ratio * 100)}%`;
  return (
    <div className={cx("lg-meter", className)} data-tone={tone} data-size={size} {...rest}>
      <div className="lg-meter__head">
        <span id={id} className="lg-meter__label">
          {label}
        </span>
        <span className="lg-meter__value">{text}</span>
      </div>
      <div role="meter" aria-labelledby={id} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={text} className="lg-meter__track">
        <div className="lg-meter__bar" style={{ width: `${ratio * 100}%` }} />
      </div>
    </div>
  );
}
