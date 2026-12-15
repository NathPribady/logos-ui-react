import * as React from "react";
import { cx, flag, useControllable } from "../utils";
import { useRovingFocus } from "../hooks";
import { useLocale } from "../locale";
import { IconX } from "./icons";

export interface ToggleProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Whether the toggle is on (controlled). */
  pressed?: boolean;
  /** On to begin with. */
  defaultPressed?: boolean;
  /** Called with the new state when it is pressed. */
  onPressedChange?: (pressed: boolean) => void;
  /** `outline` adds a border, for a toggle that stands alone. */
  variant?: "default" | "outline";
  /** Height: 30 or 36 px, more on touch screens. */
  size?: "sm" | "md";
}

/** A button that stays pressed: bold, bookmark, mute. Announced as a toggle button. */
export function Toggle({ pressed, defaultPressed = false, onPressedChange, variant = "default", size = "md", className, onClick, ...rest }: ToggleProps) {
  const [p, set] = useControllable(pressed, defaultPressed, onPressedChange);
  return (
    <button
      type="button"
      aria-pressed={p}
      className={cx("lg-toggle", className)}
      data-variant={variant}
      data-size={size}
      onClick={(e) => {
        onClick?.(e);
        set(!p);
      }}
      {...rest}
    />
  );
}

export interface ToggleOption {
  /** What the group reports when this option is chosen. */
  value: string;
  /** The option's text or icon. */
  label: React.ReactNode;
  /** A number shown after the label, e.g. a result count. */
  count?: React.ReactNode;
  /** The option is shown but cannot be chosen. */
  disabled?: boolean;
  /** Required when the label is only an icon. */
  "aria-label"?: string;
}

interface GroupBase extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Accessible name for the group. */
  label: string;
  /** The choices. */
  options: ToggleOption[];
  /** `segmented` joins the options in one track; `pills` lets them wrap as separate chips. */
  variant?: "segmented" | "pills";
  /** `sm` suits toolbars and dense filters. Both grow on touch screens. */
  size?: "sm" | "md";
  /** Stretch to the container's width. */
  fullWidth?: boolean;
}

export interface SegmentedControlProps extends GroupBase {
  /** Value of the chosen option (controlled). */
  value?: string;
  /** The option chosen to begin with. */
  defaultValue?: string;
  /** Called with the option's value when one is chosen. */
  onValueChange?: (value: string) => void;
}

/**
 * Picks one of a few views or filters: List / Grid, All / Books / Magazines.
 * A radio group underneath: one tab stop, arrow keys move and select.
 */
export function SegmentedControl({ label, options, value, defaultValue, onValueChange, variant = "segmented", size = "md", fullWidth, className, ...rest }: SegmentedControlProps) {
  const [v, set] = useControllable(value, defaultValue ?? options[0]?.value ?? "", onValueChange);
  const ref = React.useRef<HTMLDivElement>(null);
  const roving = useRovingFocus(ref, ".lg-seg__item", { orientation: "both" });
  return (
    <div
      ref={ref}
      role="radiogroup"
      aria-label={label}
      className={cx("lg-seg", className)}
      data-variant={variant}
      data-size={size}
      data-full={flag(fullWidth)}
      onKeyDown={(e) => {
        roving(e);
        if (!e.defaultPrevented) return;
        const next = (document.activeElement as HTMLElement | null)?.getAttribute("data-value");
        if (next != null) set(next);
      }}
      {...rest}
    >
      {options.map((o) => {
        const on = v === o.value;
        return (
          <button key={o.value} type="button" role="radio" aria-checked={on} aria-label={o["aria-label"]} tabIndex={on ? 0 : -1} disabled={o.disabled} data-value={o.value} className="lg-seg__item" onClick={() => set(o.value)}>
            {o.label}
            {o.count != null && <span className="lg-seg__count">{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

export interface ToggleGroupProps extends GroupBase {
  /** Values of the options that are on (controlled). */
  value?: string[];
  /** Options that are on to begin with. */
  defaultValue?: string[];
  /** Called with every value that is on when one is toggled. */
  onValueChange?: (value: string[]) => void;
}

/** Several independent on/off options shown together: formatting marks, days of the week, active filters. */
export function ToggleGroup({ label, options, value, defaultValue = [], onValueChange, variant = "segmented", size = "md", fullWidth, className, ...rest }: ToggleGroupProps) {
  const [v, set] = useControllable(value, defaultValue, onValueChange);
  return (
    <div role="group" aria-label={label} className={cx("lg-seg", className)} data-variant={variant} data-size={size} data-full={flag(fullWidth)} {...rest}>
      {options.map((o) => {
        const on = v.includes(o.value);
        return (
          <button key={o.value} type="button" aria-pressed={on} aria-label={o["aria-label"]} disabled={o.disabled} className="lg-seg__item" onClick={() => set(on ? v.filter((x) => x !== o.value) : [...v, o.value])}>
            {o.label}
            {o.count != null && <span className="lg-seg__count">{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

export interface ChipProps extends Omit<React.HTMLAttributes<HTMLElement>, "onChange"> {
  /** Makes the chip a toggle. */
  selected?: boolean;
  /** Called with the new state when a toggle chip is pressed. */
  onSelectedChange?: (selected: boolean) => void;
  /** Adds a remove button, for applied filters and entered tags. */
  onRemove?: () => void;
  /** Makes the chip a link. */
  href?: string;
  /** A number after the label, e.g. a result count. */
  count?: React.ReactNode;
  /** An icon before the label. */
  icon?: React.ReactNode;
  /** The chip is shown but cannot be pressed. */
  disabled?: boolean;
  /** Height: 26 or 32 px. Chips that can be pressed grow on touch screens. */
  size?: "sm" | "md";
  /** Accessible name of the remove button. Defaults to "Remove" plus the chip's text. */
  removeLabel?: string;
}

/**
 * A compact, rounded label that can be acted on: a suggested search, a filter
 * to switch on, a tag to remove. For a static label use <Badge>.
 */
export function Chip({ selected, onSelectedChange, onRemove, href, count, icon, disabled, size = "md", removeLabel, className, children, ...rest }: ChipProps) {
  const { t } = useLocale();
  const inner = (
    <>
      {icon}
      <span className="lg-chip__label">{children}</span>
      {count != null && <span className="lg-seg__count">{count}</span>}
    </>
  );
  const shared = { className: cx("lg-chip", className), "data-size": size, ...rest };
  if (onRemove)
    return (
      <span {...shared} data-removable="true">
        {inner}
        <button type="button" className="lg-chip__remove" disabled={disabled} onClick={onRemove} aria-label={removeLabel ?? t.remove(typeof children === "string" ? children : "").trim()}>
          <IconX size={12} />
        </button>
      </span>
    );
  if (href && !disabled)
    return (
      <a href={href} {...(shared as React.AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {inner}
      </a>
    );
  if (onSelectedChange || selected !== undefined)
    return (
      <button type="button" aria-pressed={!!selected} disabled={disabled} onClick={() => onSelectedChange?.(!selected)} {...(shared as React.ButtonHTMLAttributes<HTMLButtonElement>)}>
        {inner}
      </button>
    );
  return <span {...shared}>{inner}</span>;
}
