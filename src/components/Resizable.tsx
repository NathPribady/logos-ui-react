import * as React from "react";
import { clamp, cx, flag, useControllable } from "../utils";
import { useElementSize, useOverflowing, useRovingFocus } from "../hooks";
import { useLocale } from "../locale";

export interface ResizableProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Content of the first pane: the left one, or the top one when vertical. */
  first: React.ReactNode;
  /** Content of the second pane. */
  second: React.ReactNode;
  /** `horizontal` places the panes side by side. */
  orientation?: "horizontal" | "vertical";
  /** Size of the first pane, in percent. */
  size?: number;
  /** Size of the first pane to begin with, in percent. */
  defaultSize?: number;
  /** Called with the first pane's size in percent as the divider moves. */
  onSizeChange?: (size: number) => void;
  /** Smallest size of the first pane, in percent. */
  min?: number;
  /** Largest size of the first pane, in percent. */
  max?: number;
  /** Names the divider, e.g. "Resize the results list". */
  label?: string;
  /** Below this width the panes stack and the divider is removed. */
  stackBelow?: number;
}

/**
 * Two panes with a draggable divider (WAI-ARIA window splitter). The divider
 * is a focusable separator: arrow keys resize, Home and End jump to the
 * limits. A press without dragging moves it by 10%, and turns around at the
 * limits (WCAG 2.5.7). On narrow screens the panes stack.
 */
export function Resizable({ first, second, orientation = "horizontal", size, defaultSize = 50, onSizeChange, min = 15, max = 85, label, stackBelow = 640, className, style, ...rest }: ResizableProps) {
  const { t } = useLocale();
  const [value, setValue] = useControllable(size, defaultSize, onSizeChange);
  const root = React.useRef<HTMLDivElement>(null);
  const { width } = useElementSize(root);
  const paneA = React.useRef<HTMLDivElement>(null);
  const paneB = React.useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = React.useState(false);
  // Where a press began, whether it became a drag, and which way the next press without a drag moves.
  const press = React.useRef({ x: 0, y: 0, moved: false, way: 1 });
  const horizontal = orientation === "horizontal";
  const stacked = horizontal && width > 0 && width < stackBelow;
  // A pane that scrolls becomes a tab stop, so its content can be scrolled from the keyboard.
  const scrollsA = useOverflowing(paneA, [value, stacked]);
  const scrollsB = useOverflowing(paneB, [value, stacked]);
  const set = (v: number) => setValue(clamp(Math.round(v), min, max));
  const fromPointer = (e: React.PointerEvent) => {
    const r = root.current!.getBoundingClientRect();
    set(horizontal ? ((e.clientX - r.left) / r.width) * 100 : ((e.clientY - r.top) / r.height) * 100);
  };
  return (
    <div ref={root} className={cx("lg-resizable", className)} data-orientation={orientation} data-stacked={flag(stacked)} data-dragging={flag(dragging)} style={{ ...style, "--lg-resizable-size": `${value}%` } as React.CSSProperties} {...rest}>
      <div ref={paneA} className="lg-resizable__pane" tabIndex={scrollsA && !stacked ? 0 : undefined}>
        {first}
      </div>
      {!stacked && (
        <div
          role="separator"
          tabIndex={0}
          aria-orientation={horizontal ? "vertical" : "horizontal"}
          aria-label={label ?? t.resize}
          aria-valuenow={value}
          aria-valuemin={min}
          aria-valuemax={max}
          className="lg-resizable__handle"
          onPointerDown={(e) => {
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            e.currentTarget.focus();
            Object.assign(press.current, { x: e.clientX, y: e.clientY, moved: false });
            setDragging(true);
          }}
          onPointerMove={(e) => {
            const p = press.current;
            if (!dragging || (!p.moved && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 4)) return;
            p.moved = true;
            fromPointer(e);
          }}
          onPointerUp={() => {
            const p = press.current;
            setDragging(false);
            if (!dragging || p.moved) return;
            if (value >= max) p.way = -1;
            else if (value <= min) p.way = 1;
            set(value + p.way * 10);
          }}
          onPointerCancel={() => setDragging(false)}
          onKeyDown={(e) => {
            const step = e.shiftKey ? 10 : 2;
            const less = horizontal ? "ArrowLeft" : "ArrowUp";
            const more = horizontal ? "ArrowRight" : "ArrowDown";
            if (e.key === less) set(value - step);
            else if (e.key === more) set(value + step);
            else if (e.key === "Home") set(min);
            else if (e.key === "End") set(max);
            else return;
            e.preventDefault();
          }}
        />
      )}
      <div ref={paneB} className="lg-resizable__pane" tabIndex={scrollsB && !stacked ? 0 : undefined}>
        {second}
      </div>
    </div>
  );
}

export interface ToolbarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Names the toolbar, e.g. "Text formatting". */
  label: string;
  /** Direction of the toolbar, and of the arrow keys that move between its controls. */
  orientation?: "horizontal" | "vertical";
}

const ITEMS = "button:not(:disabled), a[href], [role='button'], [role='checkbox'], [role='radio']";

/**
 * Groups related controls into one tab stop (WAI-ARIA toolbar): Tab enters
 * and leaves, arrow keys move between the controls, Home and End jump to the
 * ends. Use it for three or more controls.
 */
export function Toolbar({ label, orientation = "horizontal", className, onKeyDown, onFocus, children, ...rest }: ToolbarProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const move = useRovingFocus(ref, ITEMS, { orientation });
  const sync = (current?: Element | null) => {
    const items = Array.from(ref.current?.querySelectorAll<HTMLElement>(ITEMS) ?? []);
    const stop = current && items.includes(current as HTMLElement) ? current : items.find((i) => i.tabIndex === 0) ?? items[0];
    items.forEach((i) => (i.tabIndex = i === stop ? 0 : -1));
  };
  React.useEffect(() => sync());
  return (
    <div
      ref={ref}
      role="toolbar"
      aria-label={label}
      aria-orientation={orientation}
      className={cx("lg-toolbar", className)}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (!(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement)) move(e);
      }}
      onFocus={(e) => {
        onFocus?.(e);
        sync(e.target);
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

/** A divider between groups of controls in a Toolbar. */
export function ToolbarSeparator() {
  return <span role="separator" aria-orientation="vertical" className="lg-toolbar__separator" />;
}
