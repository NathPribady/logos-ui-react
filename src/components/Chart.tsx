import * as React from "react";
import { clamp, cx, flag } from "../utils";
import { useLocale } from "../locale";
import { Legend, chartColor, type LegendItem } from "./Legend";
import { Table } from "./Table";

/** One measure plotted on a chart. */
export interface ChartSeries {
  /** Property of each data row that holds this series' number. */
  key: string;
  /** Name shown in the legend, tooltip and table. */
  label: string;
  /** Any CSS colour. Defaults to the categorical palette, by position. */
  color?: string;
}

export interface ChartTableData {
  /** Column headings. */
  columns: string[];
  /** One array per row, in the order of `columns`. */
  rows: Array<Array<string | number | null>>;
}

export interface ChartFrameProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** The chart's heading. It also names the figure for assistive technology. */
  title: React.ReactNode;
  /** One sentence on what the chart shows or how to read it. */
  description?: React.ReactNode;
  /** Heading level of the title, to fit the page outline. */
  titleLevel?: 2 | 3 | 4 | 5;
  /** Keep the title for screen readers only. */
  titleHidden?: boolean;
  /** Usually a <Legend>. */
  legend?: React.ReactNode;
  /** The numbers behind the chart. Adds a "View as table" switch and gives screen readers the data. */
  table?: ChartTableData;
  /** Controls shown beside the title: a period switch, a download button. */
  actions?: React.ReactNode;
  /** Source or method note under the chart. */
  footer?: React.ReactNode;
}

function TableParts({ table, caption }: { table: ChartTableData; caption?: React.ReactNode }) {
  return (
    <>
      {caption != null && <caption>{caption}</caption>}
      <thead>
        <tr>
          {table.columns.map((c, i) => (
            <th key={i} scope="col" data-numeric={flag(i > 0)}>
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {table.rows.map((row, r) => (
          <tr key={r}>
            {row.map((cell, i) =>
              i === 0 ? (
                <th key={i} scope="row">
                  {cell}
                </th>
              ) : (
                <td key={i} data-numeric="true">
                  {cell ?? "–"}
                </td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </>
  );
}

/**
 * The shell around every chart and map: title, description, legend, a switch
 * to read the same numbers as a table, and a source line. Charts in this
 * library render it themselves; use it directly around custom graphics.
 */
export function ChartFrame({ title, description, titleLevel = 3, titleHidden, legend, table, actions, footer, className, children, ...rest }: ChartFrameProps) {
  const { t } = useLocale();
  const [asTable, setAsTable] = React.useState(false);
  const id = React.useId();
  const Title = `h${titleLevel}` as "h3";
  return (
    <figure className={cx("lg-chart", className)} aria-labelledby={`${id}-title`} {...rest}>
      <figcaption className="lg-chart__header" data-hidden={flag(titleHidden && !description && !actions && !table)}>
        <div className="lg-chart__heading">
          <Title id={`${id}-title`} className={titleHidden ? "lg-sr-only" : "lg-chart__title"}>
            {title}
          </Title>
          {description && <p className="lg-chart__desc">{description}</p>}
        </div>
        {(actions || table) && (
          <div className="lg-chart__actions">
            {actions}
            {table && (
              <button type="button" className="lg-btn" data-variant="ghost" data-size="sm" onClick={() => setAsTable((v) => !v)}>
                {asTable ? t.viewAsChart : t.viewAsTable}
              </button>
            )}
          </div>
        )}
      </figcaption>
      {legend && !asTable && <div className="lg-chart__legend">{legend}</div>}
      <div className="lg-chart__body" hidden={asTable}>
        {children}
      </div>
      {table &&
        (asTable ? (
          <Table caption={title} captionHidden density="compact" maxHeight={420} stickyHeader>
            <TableParts table={table} />
          </Table>
        ) : (
          // A table ignores the 1px size of the visually-hidden class, so the wrapper carries it.
          <div className="lg-sr-only">
            <table>
              <TableParts table={table} caption={title} />
            </table>
          </div>
        ))}
      {footer && <p className="lg-chart__footer">{footer}</p>}
    </figure>
  );
}

export interface ChartTooltipRow {
  /** Name of the series. */
  label: React.ReactNode;
  /** Its value, already formatted. */
  value: React.ReactNode;
  /** The series colour, drawn as a small mark before the label. */
  color?: string;
  /** Shape of that mark. Match the legend. */
  shape?: LegendItem["shape"];
}

export interface ChartTooltipProps {
  /** Anchor point inside the plot, in px. */
  x: number;
  /** Distance from the top of the plot, in px. */
  y?: number;
  /** Width of the plot, to decide which side of the anchor has room. */
  width: number;
  /** Distance kept from the anchor, in px. */
  gap?: number;
  /** Heading of the tooltip, usually the x value. */
  title?: React.ReactNode;
  /** One row per series. */
  rows: ChartTooltipRow[];
}

/** The hover card of a chart. Values are in text colour; the swatch carries the series colour. */
export function ChartTooltip({ x, y = 8, width, gap = 12, title, rows }: ChartTooltipProps) {
  const right = x > width / 2;
  return (
    <div className="lg-chart-tip" style={{ top: Math.max(0, y), ...(right ? { right: clamp(width - x + gap, 0, width) } : { left: clamp(x + gap, 0, width) }) }}>
      {title != null && <div className="lg-chart-tip__title">{title}</div>}
      {rows.map((r, i) => (
        <div key={i} className="lg-chart-tip__row">
          {r.color && <span className="lg-legend__swatch" data-shape={r.shape ?? "square"} style={{ color: r.color }} />}
          <span className="lg-chart-tip__label">{r.label}</span>
          <span className="lg-chart-tip__value">{r.value}</span>
        </div>
      ))}
    </div>
  );
}

/**
 * Hover and keyboard state for a chart with `count` positions along its axis.
 * Spread `plotProps` on the element that wraps the SVG: it becomes one tab
 * stop where the arrow keys step through the data and each value is announced.
 */
export function useChartCursor(count: number, label: string, describe: (index: number) => string) {
  const { t } = useLocale();
  const [index, setIndex] = React.useState<number | null>(null);
  const [spoken, setSpoken] = React.useState("");
  const go = (to: number) => {
    const next = clamp(to, 0, count - 1);
    setIndex(next);
    setSpoken(describe(next));
  };
  const plotProps = {
    tabIndex: count ? 0 : undefined,
    role: "group",
    "aria-label": `${label}. ${t.chartKeyboardHelp}`,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (!count) return;
      if (e.key === "ArrowRight") go((index ?? -1) + 1);
      else if (e.key === "ArrowLeft") go((index ?? count) - 1);
      else if (e.key === "Home") go(0);
      else if (e.key === "End") go(count - 1);
      else if (e.key === "Escape" && index !== null) setIndex(null);
      else return;
      e.preventDefault();
    },
    onFocus: (e: React.FocusEvent<HTMLElement>) => {
      if (index === null && count && e.currentTarget.matches(":focus-visible")) go(0);
    },
    onBlur: () => setIndex(null),
    onPointerLeave: () => setIndex(null),
  };
  const status = (
    <span role="status" className="lg-sr-only">
      {spoken}
    </span>
  );
  return { index, setIndex, plotProps, status };
}

/** Resolve series colours once: explicit colour, else the palette by position. */
export const seriesColors = (series: ChartSeries[]) => series.map((s, i) => s.color ?? chartColor(i));

/** A legend for a list of series. One series needs none: the title names it. */
export function SeriesLegend({ series, shape = "square" }: { series: ChartSeries[]; shape?: LegendItem["shape"] }) {
  if (series.length < 2) return null;
  return <Legend items={series.map((s, i) => ({ label: s.label, color: s.color ?? chartColor(i), shape }))} />;
}

/** Approximate width of a tick label at 12px, without measuring the DOM. */
export const textWidth = (s: string) => s.length * 6.6;
