import * as React from "react";
import { useElementSize } from "../hooks";
import { useLocale } from "../locale";
import { formatNumber, niceTicks, scaleLinear } from "../scale";
import { ChartFrame, ChartTooltip, SeriesLegend, seriesColors, textWidth, useChartCursor, type ChartFrameProps, type ChartSeries } from "./Chart";

type Row = Record<string, unknown>;

export interface CartesianChartProps<T extends Row> extends Omit<ChartFrameProps, "legend" | "table" | "children"> {
  /** One object per position on the x axis. */
  data: T[];
  /** Property of each row used for the horizontal axis: a year, a month, a category. */
  x: keyof T & string;
  /** What to plot. Colours follow this order, so keep it the same across charts. */
  series: ChartSeries[];
  /** Column heading for the x values in the table view. Defaults to the `x` key. */
  xLabel?: string;
  /** Height of the plot in px. */
  height?: number;
  /** Format values in the tooltip and table, e.g. to add a unit. */
  valueFormat?: (value: number) => string;
  /** Format the x values. */
  xFormat?: (value: unknown, row: T) => string;
  /** About how many gridlines to draw. */
  yTicks?: number;
  /** Plain-text name for assistive technology, if `title` is not a string. */
  label?: string;
  /** Offer the numbers as a table (default). Turn off only if the page shows them elsewhere. */
  tableView?: boolean;
}

export interface BarChartProps<T extends Row> extends CartesianChartProps<T> {
  /** Stack the series instead of placing them side by side. Values must not be negative. */
  stacked?: boolean;
  /** Thickest a bar may get, in px. */
  maxBarWidth?: number;
}

const num = (v: unknown) => (typeof v === "number" && isFinite(v) ? v : null);

/** Path for a bar from the baseline (y0) to its value (y1), rounded at the value end only. */
function barPath(x: number, w: number, y0: number, y1: number, round: boolean) {
  const up = y1 < y0 ? 1 : -1;
  const r = round ? Math.min(4, w / 2, Math.abs(y1 - y0)) : 0;
  return `M${x} ${y0}V${y1 + r * up}Q${x} ${y1} ${x + r} ${y1}H${x + w - r}Q${x + w} ${y1} ${x + w} ${y1 + r * up}V${y0}Z`;
}

/**
 * Vertical bars for comparing amounts across categories or years. Bars start
 * at zero, stay thin, and are rounded only at the value end. Hover, tap or use
 * the arrow keys to read exact values; the same numbers are offered as a table.
 */
export function BarChart<T extends Row>({ data, x, series, xLabel, height = 260, valueFormat, xFormat, yTicks = 4, label, tableView = true, stacked, maxBarWidth = 24, title, ...frame }: BarChartProps<T>) {
  const { t, locale } = useLocale();
  const ref = React.useRef<HTMLDivElement>(null);
  const { width } = useElementSize(ref);
  const colors = seriesColors(series);
  const fmt = valueFormat ?? ((v: number) => formatNumber(v, locale));
  const cats = data.map((d) => (xFormat ? xFormat(d[x], d) : String(d[x] ?? "")));
  const name = label ?? (typeof title === "string" ? title : "");
  const describe = (i: number) => `${cats[i]}: ${series.map((s) => `${series.length > 1 ? `${s.label} ` : ""}${fmt(num(data[i]![s.key]) ?? 0)}`).join(", ")}`;
  const { index, setIndex, plotProps, status } = useChartCursor(data.length, name, describe);

  let lo = 0;
  let hi = 0;
  for (const d of data) {
    if (stacked) hi = Math.max(hi, series.reduce((sum, s) => sum + Math.max(0, num(d[s.key]) ?? 0), 0));
    else
      for (const s of series) {
        const v = num(d[s.key]) ?? 0;
        lo = Math.min(lo, v);
        hi = Math.max(hi, v);
      }
  }
  const ticks = niceTicks(lo, hi || 1, yTicks);
  const tickText = ticks.map((v) => formatNumber(v, locale, true));
  const left = Math.ceil(Math.max(...tickText.map(textWidth))) + 10;
  const top = 8;
  const pw = Math.max(0, width - left - 4);
  const ph = Math.max(0, height - top - 26);
  const y = scaleLinear(ticks[0]!, ticks[ticks.length - 1]!, top + ph, top);
  const bw = data.length ? pw / data.length : 0;
  const k = stacked ? 1 : series.length;
  const bar = Math.max(1, Math.min(maxBarWidth, (bw * 0.76 - (k - 1) * 2) / k));
  const group = bar * k + (k - 1) * 2;
  const every = Math.max(1, Math.ceil((Math.max(0, ...cats.map(textWidth)) + 12) / (bw || 1)));
  const at = (e: React.PointerEvent<SVGElement>) => {
    const box = e.currentTarget.ownerSVGElement!.getBoundingClientRect();
    setIndex(Math.max(0, Math.min(data.length - 1, Math.floor((e.clientX - box.left - left) / bw))));
  };

  return (
    <ChartFrame
      title={title}
      legend={<SeriesLegend series={series} />}
      table={tableView ? { columns: [xLabel ?? x, ...series.map((s) => s.label)], rows: data.map((d, i) => [cats[i]!, ...series.map((s) => (num(d[s.key]) === null ? null : fmt(num(d[s.key])!)))]) } : undefined}
      {...frame}
    >
      {data.length === 0 ? (
        <div className="lg-chart__empty" style={{ height }}>
          {t.noData}
        </div>
      ) : (
        <div ref={ref} className="lg-chart__plot" style={{ height }} {...plotProps}>
          {width > 0 && (
            <svg width={width} height={height} aria-hidden="true" focusable="false">
              {index !== null && <rect className="lg-chart__band" x={left + index * bw} y={top} width={bw} height={ph} rx={4} />}
              {ticks.map((v, i) => (
                <g key={v}>
                  <line className={v === 0 ? "lg-chart__axis" : "lg-chart__grid"} x1={left} x2={left + pw} y1={Math.round(y(v))} y2={Math.round(y(v))} />
                  <text className="lg-chart__tick" x={left - 8} y={y(v)} dy="0.32em" textAnchor="end">
                    {tickText[i]}
                  </text>
                </g>
              ))}
              {data.map((d, i) => {
                const x0 = left + i * bw + (bw - group) / 2;
                let acc = 0;
                const last = stacked ? series.reduce((at, s, si) => ((num(d[s.key]) ?? 0) > 0 ? si : at), -1) : -1;
                return (
                  <g key={i}>
                    {series.map((s, si) => {
                      const v = num(d[s.key]);
                      if (v === null || (stacked && v <= 0)) return null;
                      if (!stacked) return <path key={s.key} d={barPath(x0 + si * (bar + 2), bar, y(0), y(v), true)} style={{ fill: colors[si] }} />;
                      const from = y(acc) - (acc > 0 ? 2 : 0); // 2px of surface between stacked segments
                      acc += v;
                      return from - y(acc) < 0.5 ? null : <path key={s.key} d={barPath(x0, bar, from, y(acc), si === last)} style={{ fill: colors[si] }} />;
                    })}
                    {i % every === 0 && (
                      <text className="lg-chart__tick" x={left + (i + 0.5) * bw} y={top + ph + 18} textAnchor="middle">
                        {cats[i]}
                      </text>
                    )}
                  </g>
                );
              })}
              <rect x={left} y={top} width={pw} height={ph} fill="transparent" onPointerMove={at} onPointerDown={at} />
            </svg>
          )}
          {index !== null && width > 0 && (
            <ChartTooltip
              x={left + (index + 0.5) * bw}
              gap={group / 2 + 8}
              width={width}
              title={cats[index]}
              rows={series.map((s, si) => ({ label: s.label, value: num(data[index]![s.key]) === null ? "–" : fmt(num(data[index]![s.key])!), color: colors[si] }))}
            />
          )}
          {status}
        </div>
      )}
    </ChartFrame>
  );
}
