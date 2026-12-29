import * as React from "react";
import { cx, flag } from "../utils";
import { useLocale } from "../locale";
import { formatNumber, scaleLinear } from "../scale";
import { Legend, chartColor } from "./Legend";

export interface SparklineProps extends Omit<React.SVGAttributes<SVGSVGElement>, "type"> {
  /** The values, in order. */
  data: number[];
  /** A text equivalent, e.g. "Visitors, last 12 months: rising from 1,200 to 3,400". */
  label: string;
  /** A `line`, a filled `area`, or one `bar` per value. */
  type?: "line" | "area" | "bar";
  /** Width in px. */
  width?: number;
  /** Height in px. */
  height?: number;
  /** Any CSS colour. */
  color?: string;
}

/** A word-sized trend line for tables and stat tiles. It has no axes, so say the takeaway in `label`. */
export function Sparkline({ data, label, type = "line", width = 96, height = 28, color = "var(--lg-chart-1)", className, ...rest }: SparklineProps) {
  const pad = 4;
  const lo = Math.min(...data, type === "line" ? Infinity : 0);
  const hi = Math.max(...data);
  const y = scaleLinear(lo, hi === lo ? lo + 1 : hi, height - pad, pad);
  const step = data.length > 1 ? (width - pad * 2) / (data.length - 1) : 0;
  const pts = data.map((v, i) => [pad + i * step, y(v)] as const);
  const line = pts.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`).join("");
  const end = pts[pts.length - 1];
  const bw = data.length ? (width - (data.length - 1) * 2) / data.length : 0;
  return (
    <svg role="img" aria-label={label} className={cx("lg-spark", className)} width={width} height={height} viewBox={`0 0 ${width} ${height}`} {...rest}>
      {type === "bar" ? (
        data.map((v, i) => <rect key={i} x={i * (bw + 2)} y={Math.min(y(v), height - pad - 1)} width={Math.max(1, bw)} height={Math.max(1, height - pad - y(v))} rx={1} style={{ fill: color }} />)
      ) : (
        <>
          {type === "area" && end && <path d={`${line}L${end[0].toFixed(1)} ${height - pad}L${pad} ${height - pad}Z`} style={{ fill: color, opacity: 0.14 }} />}
          <path d={line} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" style={{ stroke: color }} />
          {end && <circle cx={end[0]} cy={end[1]} r={3} strokeWidth={1.5} style={{ fill: color, stroke: "var(--lg-bg)" }} />}
        </>
      )}
    </svg>
  );
}

export interface BarListItem {
  /** The row's name. */
  label: string;
  /** The number that sets the length of the bar. */
  value: number;
  /** Makes the label a link. */
  href?: string;
  /** Any CSS colour. Use it to tell categories apart, not to rank. */
  color?: string;
}

export interface BarListProps extends Omit<React.HTMLAttributes<HTMLOListElement>, "color"> {
  /** The rows. */
  items: BarListItem[];
  /** Accessible name of the list, e.g. "Events by regency". */
  label: string;
  /** The value that fills the whole track. Defaults to the largest value. */
  max?: number;
  /** Format the value at the end of each row. */
  valueFormat?: (value: number) => string;
  /** Sort from largest to smallest (default). */
  sorted?: boolean;
  /** Show this many rows, then a "Show all" button. */
  limit?: number;
  /** Number the rows. */
  ranked?: boolean;
  /** Colour for bars without their own. */
  color?: string;
}

/**
 * A ranked list of horizontal bars: the clearest way to compare many named
 * things. Every value is printed, so nothing depends on hover or colour.
 */
export function BarList({ items, label, max, valueFormat, sorted = true, limit, ranked, color, className, ...rest }: BarListProps) {
  const { t, locale } = useLocale();
  const [all, setAll] = React.useState(false);
  const fmt = valueFormat ?? ((v: number) => formatNumber(v, locale));
  const list = sorted ? [...items].sort((a, b) => b.value - a.value) : items;
  const top = max ?? Math.max(1, ...items.map((i) => i.value));
  const shown = limit && !all ? list.slice(0, limit) : list;
  return (
    <>
      <ol aria-label={label} className={cx("lg-barlist", className)} data-rank={flag(ranked)} {...rest}>
        {shown.map((it) => (
          <li key={it.label} className="lg-barlist__item">
            {it.href ? (
              <a href={it.href} className="lg-barlist__label">
                {it.label}
              </a>
            ) : (
              <span className="lg-barlist__label">{it.label}</span>
            )}
            <span className="lg-barlist__value">{fmt(it.value)}</span>
            <span className="lg-barlist__track" aria-hidden="true">
              <span className="lg-barlist__bar" style={{ width: `${Math.max(0, Math.min(100, (it.value / top) * 100))}%`, background: it.color ?? color }} />
            </span>
          </li>
        ))}
      </ol>
      {limit !== undefined && list.length > limit && (
        <button type="button" className="lg-btn" data-variant="link" data-size="sm" aria-expanded={all} onClick={() => setAll((a) => !a)}>
          {all ? t.showLess : t.showAll(list.length)}
        </button>
      )}
    </>
  );
}

export interface SegmentedBarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Accessible name, e.g. "Collection by format". */
  label: string;
  /** The parts, in a fixed order. Keep it to five or fewer; fold the rest into "Other". */
  segments: Array<{ label: string; value: number; color?: string }>;
  /** Format each part's value in the legend. */
  valueFormat?: (value: number) => string;
  /** Show each part's share of the total beside its value (default). */
  showPercent?: boolean;
  /** Thickness of the bar in px. */
  thickness?: number;
  /** `vertical` lists the legend one part per line. */
  legendOrientation?: "horizontal" | "vertical";
}

/**
 * One bar split into parts of a whole. Easier to read than a donut: lengths
 * on a shared line compare directly, and every part is labelled with its value.
 */
export function SegmentedBar({ label, segments, valueFormat, showPercent = true, thickness = 12, legendOrientation = "horizontal", className, ...rest }: SegmentedBarProps) {
  const { locale } = useLocale();
  const fmt = valueFormat ?? ((v: number) => formatNumber(v, locale));
  const total = segments.reduce((sum, s) => sum + Math.max(0, s.value), 0) || 1;
  const pct = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 });
  return (
    <div role="group" aria-label={label} className={cx("lg-segbar", className)} {...rest}>
      <div className="lg-segbar__bar" style={{ height: thickness }} aria-hidden="true">
        {segments.map((s, i) => s.value > 0 && <span key={s.label} className="lg-segbar__seg" style={{ flex: `${s.value} 0 0`, background: s.color ?? chartColor(i) }} />)}
      </div>
      <Legend
        orientation={legendOrientation}
        items={segments.map((s, i) => ({ label: s.label, color: s.color ?? chartColor(i), value: showPercent ? `${fmt(s.value)} (${pct.format(Math.max(0, s.value) / total)})` : fmt(s.value) }))}
      />
    </div>
  );
}
