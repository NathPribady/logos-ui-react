import * as React from "react";
import { cx, flag } from "../utils";
import { useLocale } from "../locale";
import { featureShape, projectedBounds, type GeoFeature } from "../geo";
import { formatNumber, niceTicks } from "../scale";
import { ChartTooltip } from "./Chart";
import { LegendRamp, sequentialColors } from "./Legend";

export interface GeoMapProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  /** What the map shows, e.g. "Events per regency, 2019–2024". */
  label: string;
  /** GeoJSON features with Polygon or MultiPolygon geometry (the `features` array of a FeatureCollection). */
  features: GeoFeature[];
  /** A stable id per feature. Defaults to `feature.id`, then `properties.id`, then its position. */
  getId?: (feature: GeoFeature, index: number) => string;
  /** The region's display name. Defaults to `properties.name`. */
  getName?: (feature: GeoFeature) => string;
  /** The number to colour each region by, keyed by region id. Regions without a number are drawn as "no data". */
  values?: Record<string, number | null | undefined>;
  /** Boundaries between colour steps, low to high. Defaults to round numbers across the data. */
  thresholds?: number[];
  /** Colours from low to high. Defaults to the one-hue sequential ramp. */
  colors?: string[];
  /** Format the values wherever they are shown or read out. */
  valueFormat?: (value: number) => string;
  /** Name of the measure, used in the legend and tooltip. */
  valueLabel?: string;
  /** Id of the selected region. */
  selected?: string | null;
  /** Makes regions selectable by click, tap or Enter. Called with null when the selection is cleared. */
  onSelectedChange?: (id: string | null, feature: GeoFeature | null) => void;
  /** Show the colour scale under the map (default when there are values). */
  legend?: boolean;
  /** Extra tooltip lines for a region. */
  renderTooltip?: (feature: GeoFeature, value: number | null) => React.ReactNode;
}

const W = 1000;

/**
 * A region map (choropleth) drawn from GeoJSON, with no tiles and no map
 * library. Colour runs light to dark on one hue; regions without data are
 * grey, not zero. One tab stop: arrow keys move between neighbouring regions
 * and each name and value is announced. Pair it with a table of the same
 * numbers (see ChartFrame).
 */
export function GeoMap({ label, features, getId, getName, values, thresholds, colors = sequentialColors, valueFormat, valueLabel, selected, onSelectedChange, legend, renderTooltip, className, ...rest }: GeoMapProps) {
  const { t, locale } = useLocale();
  const plot = React.useRef<HTMLDivElement>(null);
  const [active, setActive] = React.useState<number | null>(null);
  const [tip, setTip] = React.useState<{ x: number; y: number; w: number } | null>(null);
  const [spoken, setSpoken] = React.useState("");
  const fmt = valueFormat ?? ((v: number) => formatNumber(v, locale));

  const geo = React.useMemo(() => {
    const bounds = projectedBounds(features);
    const height = Math.max(1, Math.round((W * (bounds.maxY - bounds.minY || 1)) / (bounds.maxX - bounds.minX || 1)));
    return { height, shapes: features.map((f) => featureShape(f, bounds, W, height, 2)) };
  }, [features]);
  const ids = React.useMemo(
    () => features.map((f, i) => (getId ? getId(f, i) : String(f.id ?? (f.properties?.id as string | number | undefined) ?? i))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [features],
  );
  const nameOf = (i: number) => (getName ? getName(features[i]!) : String(features[i]!.properties?.name ?? ids[i]));
  const valueOf = (i: number) => {
    const v = values?.[ids[i]!];
    return typeof v === "number" && isFinite(v) ? v : null;
  };

  // Colour classes: explicit thresholds, or round steps across the data.
  const nums = ids.map((_, i) => valueOf(i)).filter((v): v is number => v !== null);
  let edges: number[] = [];
  if (nums.length) {
    if (thresholds) edges = [Math.min(...nums, thresholds[0]!), ...thresholds, Math.max(...nums, thresholds[thresholds.length - 1]!)];
    else {
      edges = niceTicks(Math.min(...nums), Math.max(...nums), Math.min(5, colors.length));
      while (edges.length - 1 > colors.length) edges = edges.filter((_, i) => i % 2 === 0 || i === edges.length - 1);
    }
  }
  const classes = Math.max(1, edges.length - 1);
  const palette = Array.from({ length: classes }, (_, i) => colors[classes === 1 ? colors.length - 2 : Math.round((i / (classes - 1)) * (colors.length - 1))]!);
  const fillOf = (v: number | null) => {
    if (v === null) return undefined;
    let c = 0;
    while (c < classes - 1 && v >= edges[c + 1]!) c++;
    return palette[c];
  };

  const describe = (i: number) => `${nameOf(i)}: ${valueOf(i) === null ? t.noData : fmt(valueOf(i)!)}`;
  const focusRegion = (i: number) => {
    setActive(i);
    setSpoken(describe(i));
    const box = plot.current;
    if (box) {
      const k = box.clientWidth / W;
      setTip({ x: geo.shapes[i]!.cx * k, y: geo.shapes[i]!.cy * k, w: box.clientWidth });
    }
  };
  const choose = (i: number) => onSelectedChange?.(ids[i] === selected ? null : ids[i]!, ids[i] === selected ? null : features[i]!);
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const dir = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key] as [number, number] | undefined;
    if (dir) {
      e.preventDefault();
      if (active === null) return focusRegion(Math.max(0, selected ? ids.indexOf(selected) : 0));
      // The nearest region whose centre lies in the direction of the arrow.
      const from = geo.shapes[active]!;
      let best = -1;
      let score = Infinity;
      geo.shapes.forEach((s, i) => {
        const along = (s.cx - from.cx) * dir[0] + (s.cy - from.cy) * dir[1];
        const across = Math.abs((s.cx - from.cx) * dir[1]) + Math.abs((s.cy - from.cy) * dir[0]);
        if (i === active || along <= 0) return;
        const cost = along + across * 2;
        if (cost < score) {
          score = cost;
          best = i;
        }
      });
      if (best >= 0) focusRegion(best);
    } else if ((e.key === "Enter" || e.key === " ") && active !== null && onSelectedChange) {
      e.preventDefault();
      choose(active);
    } else if (e.key === "Escape" && active !== null) setActive(null);
  };
  const selectedIndex = selected == null ? -1 : ids.indexOf(selected);
  const hoverValue = active === null ? null : valueOf(active);

  return (
    <div className={cx("lg-geo", className)} data-interactive={flag(onSelectedChange)} {...rest}>
      <div
        ref={plot}
        className="lg-geo__plot"
        role="group"
        aria-label={`${label}. ${t.mapRegionHelp}`}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onFocus={(e) => {
          if (active === null && features.length && e.currentTarget.matches(":focus-visible")) focusRegion(Math.max(0, selectedIndex));
        }}
        onBlur={() => setActive(null)}
        onPointerLeave={() => setActive(null)}
      >
        <svg viewBox={`0 0 ${W} ${geo.height}`} aria-hidden="true" focusable="false">
          {geo.shapes.map((s, i) => {
            const v = valueOf(i);
            return (
              <path
                key={ids[i]}
                className="lg-geo__region"
                d={s.d}
                data-nodata={flag(v === null)}
                style={{ fill: fillOf(v) }}
                onPointerMove={(e) => {
                  const box = plot.current!.getBoundingClientRect();
                  setActive(i);
                  setTip({ x: e.clientX - box.left, y: e.clientY - box.top, w: box.width });
                }}
                onClick={() => choose(i)}
              />
            );
          })}
          {selectedIndex >= 0 && <path className="lg-geo__outline" data-kind="selected" d={geo.shapes[selectedIndex]!.d} />}
          {active !== null && active !== selectedIndex && <path className="lg-geo__outline" d={geo.shapes[active]!.d} />}
        </svg>
        {active !== null && tip && (
          <ChartTooltip
            x={tip.x}
            y={Math.max(0, tip.y - 20)}
            width={tip.w}
            title={nameOf(active)}
            rows={[{ label: valueLabel ?? "", value: hoverValue === null ? t.noData : fmt(hoverValue) }, ...(renderTooltip ? [{ label: renderTooltip(features[active]!, hoverValue), value: "" }] : [])]}
          />
        )}
        <span role="status" className="lg-sr-only">
          {spoken}
        </span>
      </div>
      {(legend ?? nums.length > 0) && nums.length > 0 && <LegendRamp title={valueLabel} colors={palette} ticks={edges.map((v) => formatNumber(v, locale, true))} noData={nums.length < ids.length ? t.noData : undefined} />}
    </div>
  );
}
