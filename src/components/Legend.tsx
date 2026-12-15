import * as React from "react";
import { cx } from "../utils";

/** The categorical colour for a series position (0-based). Positions past the sixth share the neutral colour: fold them into "Other". */
export const chartColor = (index: number) => (index < 6 ? `var(--lg-chart-${index + 1})` : "var(--lg-chart-muted)");

/** The sequential ramp, light to dark. */
export const sequentialColors = [1, 2, 3, 4, 5, 6].map((n) => `var(--lg-seq-${n})`);

export interface LegendItem {
  /** Name of the series or category. */
  label: React.ReactNode;
  /** Any CSS colour. Defaults to the categorical colour for the item's position. */
  color?: string;
  /** Match the mark: `square` for bars and areas, `line` for lines, `dot` for points. */
  shape?: "square" | "line" | "dashed" | "dot";
  /** A value shown after the label. */
  value?: React.ReactNode;
}

export interface LegendProps extends React.HTMLAttributes<HTMLUListElement> {
  /** One entry per series or category, in the order they are drawn. */
  items: LegendItem[];
  /** `vertical` lists one entry per line. */
  orientation?: "horizontal" | "vertical";
}

/** A key for chart and map colours. Labels stay in text colour; only the swatch carries the series colour. */
export function Legend({ items, orientation = "horizontal", className, ...rest }: LegendProps) {
  return (
    <ul className={cx("lg-legend", className)} data-orientation={orientation} {...rest}>
      {items.map((it, i) => (
        <li key={i} className="lg-legend__item">
          <span className="lg-legend__swatch" data-shape={it.shape ?? "square"} style={{ color: it.color ?? chartColor(i) }} aria-hidden="true" />
          <span className="lg-legend__label">{it.label}</span>
          {it.value != null && <span className="lg-legend__value">{it.value}</span>}
        </li>
      ))}
    </ul>
  );
}

export interface LegendRampProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** What the colour measures, e.g. "Events per regency". */
  title?: React.ReactNode;
  /** Colours from low to high. Defaults to the sequential ramp. */
  colors?: string[];
  /** Labels for the boundaries: one more than the number of colours, or just the two ends. */
  ticks: React.ReactNode[];
  /** Adds a swatch for regions without data. */
  noData?: React.ReactNode;
}

/** A stepped colour scale for choropleth maps and heatmaps. */
export function LegendRamp({ title, colors = sequentialColors, ticks, noData, className, ...rest }: LegendRampProps) {
  const ends = ticks.length !== colors.length + 1;
  return (
    <div className={cx("lg-ramp", className)} {...rest}>
      {title && <div className="lg-ramp__title">{title}</div>}
      <div className="lg-ramp__row">
        <div className="lg-ramp__scale">
          <div className="lg-ramp__steps" aria-hidden="true">
            {colors.map((c, i) => (
              <span key={i} style={{ background: c }} />
            ))}
          </div>
          <div className="lg-ramp__ticks" data-ends={ends || undefined}>
            {(ends ? [ticks[0], ticks[ticks.length - 1]] : ticks).map((tick, i) => (
              <span key={i}>{tick}</span>
            ))}
          </div>
        </div>
        {noData && (
          <div className="lg-legend__item lg-ramp__nodata">
            <span className="lg-legend__swatch" data-shape="square" style={{ color: "var(--lg-bg-active)" }} aria-hidden="true" />
            <span className="lg-legend__label">{noData}</span>
          </div>
        )}
      </div>
    </div>
  );
}
