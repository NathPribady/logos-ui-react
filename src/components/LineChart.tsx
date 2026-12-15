import * as React from "react";
import { useElementSize } from "../hooks";
import { useLocale } from "../locale";
import { formatNumber, niceTicks, scaleLinear } from "../scale";
import type { CartesianChartProps } from "./BarChart";
import { ChartFrame, ChartTooltip, SeriesLegend, seriesColors, textWidth, useChartCursor } from "./Chart";

type Row = Record<string, unknown>;

export interface LineChartProps<T extends Row> extends CartesianChartProps<T> {
  /** Tint the area under the line. Best with a single series. */
  area?: boolean;
  /** `point` spaces rows evenly; `linear` places them by their numeric x value, so gaps in the data stay visible. */
  xScale?: "point" | "linear";
  /** Start the value axis at zero (default). Turn off only when small changes around a large value are the story. */
  zeroBased?: boolean;
}

const num = (v: unknown) => (typeof v === "number" && isFinite(v) ? v : null);

/**
 * Lines for change over time. Missing values leave a gap rather than a guess,
 * a crosshair reads every series at one position, and the numbers are offered
 * as a table.
 */
export function LineChart<T extends Row>({ data, x, series, xLabel, height = 260, valueFormat, xFormat, yTicks = 4, label, tableView = true, area, xScale = "point", zeroBased = true, title, ...frame }: LineChartProps<T>) {
  const { t, locale } = useLocale();
  const ref = React.useRef<HTMLDivElement>(null);
  const { width } = useElementSize(ref);
  const colors = seriesColors(series);
  const fmt = valueFormat ?? ((v: number) => formatNumber(v, locale));
  const cats = data.map((d) => (xFormat ? xFormat(d[x], d) : String(d[x] ?? "")));
  const name = label ?? (typeof title === "string" ? title : "");
  const n = data.length;
  const describe = (i: number) =>
    `${cats[i]}: ${series
      .map((s) => `${series.length > 1 ? `${s.label} ` : ""}${num(data[i]![s.key]) === null ? t.noData : fmt(num(data[i]![s.key])!)}`)
      .join(", ")}`;
  const { index, setIndex, plotProps, status } = useChartCursor(n, name, describe);

  let lo = Infinity;
  let hi = -Infinity;
  for (const d of data)
    for (const s of series) {
      const v = num(d[s.key]);
      if (v === null) continue;
      lo = Math.min(lo, v);
      hi = Math.max(hi, v);
    }
  if (!isFinite(lo)) lo = hi = 0;
  if (zeroBased) {
    lo = Math.min(0, lo);
    hi = Math.max(0, hi);
  }
  const ticks = niceTicks(lo, hi === lo ? lo + 1 : hi, yTicks);
  const tickText = ticks.map((v) => formatNumber(v, locale, true));
  const left = Math.ceil(Math.max(...tickText.map(textWidth))) + 10;
  const right = Math.max(8, Math.ceil(textWidth(cats[n - 1] ?? "") / 2) + 2);
  const top = 8;
  const pw = Math.max(0, width - left - right);
  const ph = Math.max(0, height - top - 26);
  const y = scaleLinear(ticks[0]!, ticks[ticks.length - 1]!, top + ph, top);
  const xs = xScale === "linear" ? data.map((d) => Number(d[x])) : null;
  const xAt = xs ? scaleLinear(Math.min(...xs), Math.max(...xs), left, left + pw) : null;
  const px = (i: number) => (xAt ? xAt(xs![i]!) : n < 2 ? left + pw / 2 : left + (i * pw) / (n - 1));
  const step = n > 1 ? pw / (n - 1) : pw;
  const every = Math.max(1, Math.ceil((Math.max(0, ...cats.map(textWidth)) + 16) / (step || 1)));
  const base = y(Math.max(ticks[0]!, Math.min(0, ticks[ticks.length - 1]!)));

  const at = (e: React.PointerEvent<SVGElement>) => {
    const pos = e.clientX - e.currentTarget.ownerSVGElement!.getBoundingClientRect().left;
    let best = 0;
    for (let i = 1; i < n; i++) if (Math.abs(px(i) - pos) < Math.abs(px(best) - pos)) best = i;
    setIndex(best);
  };

  const paths = series.map((s) => {
    let line = "";
    let fill = "";
    let run: number[] = [];
    const close = () => {
      if (run.length > 1) fill += `M${px(run[0]!).toFixed(1)} ${base}${run.map((i) => `L${px(i).toFixed(1)} ${y(num(data[i]![s.key])!).toFixed(1)}`).join("")}L${px(run[run.length - 1]!).toFixed(1)} ${base}Z`;
      run = [];
    };
    data.forEach((d, i) => {
      const v = num(d[s.key]);
      if (v === null) return close();
      line += `${run.length ? "L" : "M"}${px(i).toFixed(1)} ${y(v).toFixed(1)}`;
      run.push(i);
    });
    close();
    return { line, fill };
  });

  return (
    <ChartFrame
      title={title}
      legend={<SeriesLegend series={series} shape="line" />}
      table={tableView ? { columns: [xLabel ?? x, ...series.map((s) => s.label)], rows: data.map((d, i) => [cats[i]!, ...series.map((s) => (num(d[s.key]) === null ? null : fmt(num(d[s.key])!)))]) } : undefined}
      {...frame}
    >
      {n === 0 ? (
        <div className="lg-chart__empty" style={{ height }}>
          {t.noData}
        </div>
      ) : (
        <div ref={ref} className="lg-chart__plot" style={{ height }} {...plotProps}>
          {width > 0 && (
            <svg width={width} height={height} aria-hidden="true" focusable="false">
              {ticks.map((v, i) => (
                <g key={v}>
                  <line className={v === 0 ? "lg-chart__axis" : "lg-chart__grid"} x1={left} x2={left + pw} y1={Math.round(y(v))} y2={Math.round(y(v))} />
                  <text className="lg-chart__tick" x={left - 8} y={y(v)} dy="0.32em" textAnchor="end">
                    {tickText[i]}
                  </text>
                </g>
              ))}
              {cats.map(
                (c, i) =>
                  (i % every === 0 || (i === n - 1 && (n - 1) % every >= every / 2)) && (
                    <text key={i} className="lg-chart__tick" x={px(i)} y={top + ph + 18} textAnchor="middle">
                      {c}
                    </text>
                  ),
              )}
              {index !== null && <line className="lg-chart__cursor" x1={Math.round(px(index))} x2={Math.round(px(index))} y1={top} y2={top + ph} />}
              {paths.map((p, si) => (
                <g key={series[si]!.key}>
                  {area && <path d={p.fill} style={{ fill: colors[si], opacity: 0.12 }} />}
                  <path className="lg-chart__line" d={p.line} style={{ stroke: colors[si] }} />
                  {data.map((d, i) => {
                    const v = num(d[series[si]!.key]);
                    const lone = v !== null && num(data[i - 1]?.[series[si]!.key]) === null && num(data[i + 1]?.[series[si]!.key]) === null;
                    return v !== null && (i === index || n <= 12 || lone) ? <circle key={i} className="lg-chart__dot" cx={px(i)} cy={y(v)} r={i === index ? 5 : 4} style={{ fill: colors[si] }} /> : null;
                  })}
                </g>
              ))}
              <rect x={0} y={top} width={width} height={ph} fill="transparent" onPointerMove={at} onPointerDown={at} />
            </svg>
          )}
          {index !== null && width > 0 && (
            <ChartTooltip
              x={px(index)}
              width={width}
              title={cats[index]}
              rows={series.map((s, si) => ({ label: s.label, value: num(data[index]![s.key]) === null ? "–" : fmt(num(data[index]![s.key])!), color: colors[si], shape: "line" as const }))}
            />
          )}
          {status}
        </div>
      )}
    </ChartFrame>
  );
}
