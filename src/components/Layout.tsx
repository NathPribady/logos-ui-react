import * as React from "react";
import { cx, flag } from "../utils";

const space = (v: number | string | undefined) => (typeof v === "number" ? `${v * 0.25}rem` : v);

export interface ContainerProps extends React.HTMLAttributes<HTMLElement> {
  /** `narrow` (720px) suits articles; `default` is 1120px; `wide` is 1320px. */
  size?: "narrow" | "default" | "wide" | "full";
  /** The element to render. */
  as?: "div" | "main" | "section" | "header" | "footer" | "nav" | "article";
}

/** Centres content and applies the page gutters. */
export function Container({ size = "default", as = "div", className, ...rest }: ContainerProps) {
  const Tag = as as "div";
  return <Tag className={cx("lg-container", className)} data-size={size} {...rest} />;
}

export interface StackProps extends React.HTMLAttributes<HTMLElement> {
  /** `row` lays the children side by side. */
  direction?: "row" | "column";
  /** Gap in 4px steps (number) or any CSS length. */
  gap?: number | string;
  /** Let the children flow onto new lines. */
  wrap?: boolean;
  /** Alignment across the stack's direction. */
  align?: "start" | "center" | "end" | "stretch" | "baseline";
  /** Distribution along the stack's direction. */
  justify?: "start" | "center" | "end" | "between";
  /** For rows: stack vertically on phones. */
  responsive?: boolean;
  /** The element to render. */
  as?: "div" | "section" | "ul" | "ol" | "nav" | "form" | "header" | "footer";
}

/** One-dimensional layout: children in a row or column with an even gap. */
export function Stack({ direction = "column", gap, wrap, align, justify, responsive, as = "div", className, style, ...rest }: StackProps) {
  const Tag = as as "div";
  const g = space(gap);
  return (
    <Tag
      className={cx("lg-stack", className)}
      data-direction={direction}
      data-responsive={flag(responsive)}
      data-wrap={flag(wrap)}
      data-align={align}
      data-justify={justify}
      style={g ? ({ ...style, "--lg-stack-gap": g } as React.CSSProperties) : style}
      {...rest}
    />
  );
}

export interface GridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Smallest column width; the grid fits as many columns as there is room for. */
  min?: string;
  /** Or a fixed column count, reduced automatically on small screens. */
  columns?: 2 | 3 | 4 | 5 | 6;
  /** Gap in 4px steps (number) or any CSS length. */
  gap?: number | string;
  /** The element to render. */
  as?: "div" | "ul" | "ol" | "section";
}

/** A responsive grid without media queries: set a minimum column width, or a column count. */
export function Grid({ min, columns, gap, as = "div", className, style, ...rest }: GridProps) {
  const Tag = as as "div";
  const s = { ...style } as Record<string, string | number | undefined>;
  if (min) s["--lg-grid-min"] = min;
  if (gap !== undefined) s["--lg-grid-gap"] = space(gap);
  return <Tag className={cx("lg-grid", className)} data-columns={columns} style={s as React.CSSProperties} {...rest} />;
}

export interface SeparatorProps extends React.HTMLAttributes<HTMLDivElement> {
  /** `vertical` draws an upright rule between items in a row. */
  orientation?: "horizontal" | "vertical";
  /** Purely visual (default), or announced as a separator. */
  decorative?: boolean;
}

/** A hairline between groups of content. */
export function Separator({ orientation = "horizontal", decorative = true, className, ...rest }: SeparatorProps) {
  return (
    <div
      role={decorative ? "none" : "separator"}
      aria-orientation={decorative || orientation === "horizontal" ? undefined : orientation}
      data-orientation={orientation}
      className={cx("lg-separator", className)}
      {...rest}
    />
  );
}

export interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  /** `alt` paints the subtle band used to set page sections apart. */
  tone?: "default" | "alt" | "primary";
  /** Vertical padding. */
  padding?: "sm" | "md" | "lg";
  /** Skip the inner Container (for full-bleed content). */
  bleed?: boolean;
}

/** A full-width page band with consistent vertical rhythm. */
export function Section({ tone = "default", padding = "md", bleed, className, children, ...rest }: SectionProps) {
  return (
    <section className={cx("lg-section", className)} data-tone={tone} data-padding={padding} {...rest}>
      {bleed ? children : <div className="lg-container">{children}</div>}
    </section>
  );
}

export interface AspectRatioProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Width divided by height, e.g. 16 / 9. */
  ratio?: number;
}

/** Keeps its child (image, video, map) at a fixed ratio so the page does not jump while media loads. */
export function AspectRatio({ ratio = 16 / 9, className, style, ...rest }: AspectRatioProps) {
  return <div className={cx("lg-aspect", className)} style={{ ...style, aspectRatio: String(ratio) }} {...rest} />;
}

export interface ScrollAreaProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Required: names the region for assistive technology, since it is a keyboard tab stop. */
  label: string;
  /** Scroll beyond this height. */
  maxHeight?: number | string;
  /** Which way the content scrolls. */
  orientation?: "vertical" | "horizontal" | "both";
}

/**
 * A scrollable region with slim scrollbars. It is focusable so keyboard users
 * can scroll it with the arrow keys (WCAG 2.1.1).
 */
export const ScrollArea = /* @__PURE__ */ React.forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea(
  { label, maxHeight, orientation = "vertical", className, style, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      role="region"
      aria-label={label}
      tabIndex={0}
      className={cx("lg-scroll", className)}
      data-orientation={orientation}
      style={{ ...style, maxHeight }}
      {...rest}
    />
  );
});
