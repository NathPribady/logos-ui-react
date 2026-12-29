import * as React from "react";
import { clamp, cx, flag, useControllable } from "../utils";
import { useLocale } from "../locale";

export interface SliderProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue" | "onChange" | "min" | "max" | "step"> {
  /** Lowest value. */
  min?: number;
  /** Highest value. */
  max?: number;
  /** Distance between the values that can be chosen. */
  step?: number;
  /** The value (controlled). */
  value?: number;
  /** The value to begin with. */
  defaultValue?: number;
  /** Called with the value as the thumb moves. */
  onValueChange?: (value: number) => void;
  /** How the value is announced and, with `showValue`, displayed: e.g. (v) => `${v}%`. */
  valueFormat?: (value: number) => string;
  /** Show the current value beside the track. */
  showValue?: boolean;
}

/** A native range input: keyboard, touch and screen-reader support are built in. Give it a label through <Field> or aria-label. */
export const Slider = /* @__PURE__ */ React.forwardRef<HTMLInputElement, SliderProps>(function Slider(
  { min = 0, max = 100, step = 1, value, defaultValue, onValueChange, valueFormat, showValue, className, style, ...rest },
  ref,
) {
  const [v, set] = useControllable<number>(value, defaultValue ?? min, onValueChange);
  const ratio = max > min ? (v - min) / (max - min) : 0;
  const input = (
    <input
      ref={ref}
      type="range"
      className={cx("lg-slider", !showValue && className)}
      min={min}
      max={max}
      step={step}
      value={v}
      aria-valuetext={valueFormat?.(v)}
      onChange={(e) => set(Number(e.target.value))}
      style={{ ...(showValue ? undefined : style), "--lg-slider-ratio": ratio } as React.CSSProperties}
      {...rest}
    />
  );
  if (!showValue) return input;
  return (
    <span className={cx("lg-slider-wrap", className)} style={style}>
      {input}
      <output className="lg-slider__value" aria-hidden="true">
        {valueFormat ? valueFormat(v) : v}
      </output>
    </span>
  );
});

export interface RangeSliderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Names the pair of thumbs for assistive technology, e.g. "Year". */
  label: string;
  /** Lowest value. */
  min?: number;
  /** Highest value. */
  max?: number;
  /** Distance between the values that can be chosen. */
  step?: number;
  /** The lower and upper value (controlled). */
  value?: [number, number];
  /** The range to begin with. Defaults to the whole track. */
  defaultValue?: [number, number];
  /** Called with both values as either thumb moves. */
  onValueChange?: (value: [number, number]) => void;
  /** Smallest allowed gap between the two thumbs. */
  minDistance?: number;
  /** How values are announced and, with `showValues`, displayed. */
  valueFormat?: (value: number) => string;
  /** Show the selected range as text above the track. */
  showValues?: boolean;
  /**
   * Counts per equal-width bucket across min–max, drawn as bars above the
   * track so people can see where the data is before narrowing the range.
   */
  histogram?: number[];
  /** Both thumbs are shown but cannot be moved. */
  disabled?: boolean;
  /** Form field names for the lower and upper value. */
  names?: [string, string];
}

/**
 * Two thumbs selecting a span, such as a range of years. Built from two
 * native range inputs, so each thumb is keyboard- and touch-operable and
 * announces its own value.
 */
export function RangeSlider({
  label, min = 0, max = 100, step = 1, value, defaultValue, onValueChange, minDistance = 0, valueFormat, showValues, histogram, disabled, names, className, style, ...rest
}: RangeSliderProps) {
  const { t } = useLocale();
  const [[from, to], set] = useControllable<[number, number]>(value, defaultValue ?? [min, max], onValueChange);
  const span = max - min || 1;
  const fmt = (n: number) => (valueFormat ? valueFormat(n) : String(n));
  const peak = histogram ? Math.max(1, ...histogram) : 1;
  // A press on the track brings the nearer thumb there, so nobody has to drag (WCAG 2.5.7).
  const press = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled || (e.target as Element).tagName === "INPUT") return;
    const track = e.currentTarget.getBoundingClientRect();
    const thumb = parseFloat(getComputedStyle(e.currentTarget).getPropertyValue("--_t")) || 20;
    const raw = min + clamp((e.clientX - track.left - thumb / 2) / (track.width - thumb), 0, 1) * span;
    const at = Number((min + Math.round((raw - min) / step) * step).toFixed(6));
    const low = Math.abs(at - from) < Math.abs(at - to) || (from === to && at < from);
    e.currentTarget.querySelectorAll("input")[low ? 0 : 1]!.focus();
    set(low ? [clamp(at, min, to - minDistance), to] : [from, clamp(at, from + minDistance, max)]);
  };
  const vars = { ...style, "--lg-range-from": (from - min) / span, "--lg-range-to": (to - min) / span } as React.CSSProperties;

  return (
    <div role="group" aria-label={label} className={cx("lg-range", className)} data-disabled={flag(disabled)} style={vars} {...rest}>
      {showValues && (
        <div className="lg-range__values" aria-hidden="true">
          <span>{fmt(from)}</span>
          <span>{fmt(to)}</span>
        </div>
      )}
      {histogram && (
        <div className="lg-range__hist" aria-hidden="true">
          {histogram.map((n, i) => {
            const mid = min + ((i + 0.5) / histogram.length) * span;
            return <span key={i} className="lg-range__bar" data-in={flag(mid >= from && mid <= to)} style={{ height: `${(n / peak) * 100}%` }} />;
          })}
        </div>
      )}
      <div className="lg-range__track" onClick={press}>
        <span className="lg-range__fill" />
        <input
          type="range"
          className="lg-range__input"
          aria-label={`${label}: ${t.minimum}`}
          aria-valuetext={fmt(from)}
          name={names?.[0]}
          min={min}
          max={max}
          step={step}
          value={from}
          disabled={disabled}
          data-top={flag(from > min + span / 2)}
          onChange={(e) => set([clamp(Number(e.target.value), min, to - minDistance), to])}
        />
        <input
          type="range"
          className="lg-range__input"
          aria-label={`${label}: ${t.maximum}`}
          aria-valuetext={fmt(to)}
          name={names?.[1]}
          min={min}
          max={max}
          step={step}
          value={to}
          disabled={disabled}
          onChange={(e) => set([from, clamp(Number(e.target.value), from + minDistance, max)])}
        />
      </div>
    </div>
  );
}
