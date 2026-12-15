import * as React from "react";
import { cx, flag, toLength } from "../utils";
import { IconArrowDown, IconArrowUp, IconArrowUpDown } from "./icons";

export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  /** Describes the table. Strongly recommended; hide it visually with `captionHidden` if a heading already does the job. */
  caption?: React.ReactNode;
  /** Keep the caption for screen readers but hide it visually. */
  captionHidden?: boolean;
  /** Shade every other row. */
  striped?: boolean;
  /** Highlight the row under the pointer. */
  hoverable?: boolean;
  /** `compact` tightens the rows. */
  density?: "default" | "compact";
  /** `bordered` wraps the table in a card; `plain` leaves only row rules, for tables inside prose. */
  variant?: "bordered" | "plain";
  /** Keep the header row visible while the body scrolls (needs `maxHeight`). */
  stickyHeader?: boolean;
  /** Scroll the rows beyond this height. */
  maxHeight?: number | string;
  /** On phones, turn each row into a stacked card. Each <TD> then needs a `label`. */
  stack?: boolean;
  /**
   * The narrowest the table may get, e.g. 560 or "36rem". Below that it scrolls sideways instead of
   * squeezing its columns into a few characters each. Ignored while rows are stacked.
   */
  minWidth?: number | string;
}

/**
 * A data table. Wide tables scroll sideways inside a focusable region rather
 * than breaking the page (WCAG 1.4.10), and header cells carry their scope.
 */
export function Table({ caption, captionHidden, striped, hoverable, density = "default", variant = "bordered", stickyHeader, maxHeight, stack, minWidth, className, children, ...rest }: TableProps) {
  const id = React.useId();
  // The scrolling wrapper is a tab stop, so it takes the table's name: the caption, or the aria-label you pass.
  const { "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, ...tableProps } = rest;
  return (
    <div
      className="lg-table-wrap"
      data-variant={variant}
      data-stack={flag(stack)}
      role="region"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabel ? undefined : ariaLabelledBy ?? (caption ? id : undefined)}
      tabIndex={0}
      style={maxHeight ? { maxHeight } : undefined}
    >
      <table
        className={cx("lg-table", className)}
        data-striped={flag(striped)}
        data-hover={flag(hoverable)}
        data-density={density}
        data-sticky={flag(stickyHeader)}
        {...tableProps}
        style={minWidth != null ? ({ "--_min": toLength(minWidth), ...tableProps.style } as React.CSSProperties) : tableProps.style}
      >
        {caption && (
          <caption id={id} className={captionHidden ? "lg-sr-only" : undefined}>
            {caption}
          </caption>
        )}
        {children}
      </table>
    </div>
  );
}

export const THead = (p: React.HTMLAttributes<HTMLTableSectionElement>) => <thead {...p} />;
export const TBody = (p: React.HTMLAttributes<HTMLTableSectionElement>) => <tbody {...p} />;
export const TFoot = (p: React.HTMLAttributes<HTMLTableSectionElement>) => <tfoot {...p} />;
export const TR = (p: React.HTMLAttributes<HTMLTableRowElement> & { selected?: boolean }) => {
  const { selected, ...rest } = p;
  return <tr aria-selected={selected} data-selected={flag(selected)} {...rest} />;
};

export interface TDProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  /** Right-align and use tabular figures. */
  numeric?: boolean;
  /** The column name shown beside the value when the table is stacked on phones. */
  label?: string;
}
export function TD({ numeric, label, className, ...rest }: TDProps) {
  return <td data-numeric={flag(numeric)} data-label={label} className={className} {...rest} />;
}

export interface THProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  /** Current sort of this column. Only set it on sortable columns. */
  sort?: "none" | "ascending" | "descending";
  /** Makes the header a sort button. */
  onSort?: () => void;
  /** Right-align the heading, to sit over a column of numbers. */
  numeric?: boolean;
}
export function TH({ sort, onSort, numeric, children, scope = "col", ...rest }: THProps) {
  if (!onSort)
    return (
      <th scope={scope} data-numeric={flag(numeric)} {...rest}>
        {children}
      </th>
    );
  const Icon = sort === "ascending" ? IconArrowUp : sort === "descending" ? IconArrowDown : IconArrowUpDown;
  return (
    <th scope={scope} aria-sort={sort ?? "none"} data-numeric={flag(numeric)} {...rest}>
      <button type="button" className="lg-table__sort" onClick={onSort}>
        {children}
        <Icon size={14} />
      </button>
    </th>
  );
}
