import * as React from "react";
import { cx, useControllable } from "../utils";
import { useMediaQuery, useRovingFocus } from "../hooks";

interface TabsValue {
  value: string;
  set: (v: string) => void;
  id: string;
  orientation: "horizontal" | "vertical";
}
const TabsContext = /* @__PURE__ */ React.createContext<TabsValue | null>(null);
const useTabs = () => {
  const c = React.useContext(TabsContext);
  if (!c) throw new Error("Tab components must be used inside <Tabs>");
  return c;
};

export interface TabsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** The selected tab (controlled). */
  value?: string;
  /** The tab shown first. */
  defaultValue?: string;
  /** Called with the tab's value when one is selected. */
  onValueChange?: (value: string) => void;
  /** `line` for page-level sections, `pills` for switching views inside a panel. */
  variant?: "line" | "pills";
  /** `vertical` lists the tabs beside the panel on wide screens. Phones always get a horizontal list. */
  orientation?: "horizontal" | "vertical";
}

/** Switches between panels of related content (WAI-ARIA tabs). Arrow keys move between tabs and show the panel at once. */
export function Tabs({ value, defaultValue = "", onValueChange, variant = "line", orientation: wanted = "horizontal", className, ...rest }: TabsProps) {
  // Tabs beside their panel need room. On narrow screens they sit in a row above it, like the others.
  const narrow = useMediaQuery("(max-width: 639px)");
  const orientation: "horizontal" | "vertical" = wanted === "vertical" && !narrow ? "vertical" : "horizontal";
  const [v, set] = useControllable(value, defaultValue, onValueChange);
  const id = React.useId();
  const ctx = React.useMemo(() => ({ value: v, set, id, orientation }), [v, set, id, orientation]);
  return (
    <TabsContext.Provider value={ctx}>
      <div className={cx("lg-tabs", className)} data-variant={variant} data-orientation={orientation} {...rest} />
    </TabsContext.Provider>
  );
}

export interface TabListProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Accessible name for the set of tabs. */
  label: string;
}

export function TabList({ label, className, onKeyDown, ...rest }: TabListProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const { set, orientation } = useTabs();
  const roving = useRovingFocus(ref, '[role="tab"]', { orientation });
  return (
    <div
      ref={ref}
      role="tablist"
      aria-label={label}
      aria-orientation={orientation}
      className={cx("lg-tabs__list", className)}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        roving(e);
        if (!e.defaultPrevented) return;
        const el = document.activeElement as HTMLElement | null;
        const next = el?.getAttribute("role") === "tab" ? el.getAttribute("data-value") : null;
        if (next) set(next);
      }}
      {...rest}
    />
  );
}

export interface TabProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Identifies the tab and connects it to its TabPanel. */
  value: string;
}

export function Tab({ value, className, onClick, ...rest }: TabProps) {
  const { value: current, set, id } = useTabs();
  const selected = current === value;
  return (
    <button
      type="button"
      role="tab"
      id={`${id}-tab-${value}`}
      aria-selected={selected}
      aria-controls={`${id}-panel-${value}`}
      tabIndex={selected ? 0 : -1}
      data-value={value}
      className={cx("lg-tabs__tab", className)}
      onClick={(e) => {
        onClick?.(e);
        set(value);
      }}
      {...rest}
    />
  );
}

export interface TabPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The `value` of the tab that shows this panel. */
  value: string;
  /** Keep the panel in the page while hidden, to preserve its state. */
  keepMounted?: boolean;
}

export function TabPanel({ value, keepMounted, className, ...rest }: TabPanelProps) {
  const { value: current, id } = useTabs();
  const active = current === value;
  if (!active && !keepMounted) return null;
  return <div role="tabpanel" id={`${id}-panel-${value}`} aria-labelledby={`${id}-tab-${value}`} tabIndex={0} hidden={!active} className={cx("lg-tabs__panel", className)} {...rest} />;
}
