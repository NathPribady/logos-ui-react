import * as React from "react";
import { cx, flag, mergeRefs, useControllable, useIsoLayoutEffect } from "../utils";
import { useClickOutside, useEscape, useFocusTrap, usePosition } from "../hooks";
import { useLocale } from "../locale";
import { dateInputPattern, formatDateInput, formatDateMedium, isAfter, isBefore, isSameDay, parseDateInput, startOfDay, toISODate, type DateRange } from "../dates";
import { Calendar, RangeCalendar, type CalendarBaseProps } from "./Calendar";
import { IconCalendar, IconCheck } from "./icons";
import { Portal } from "./Portal";

type CalendarOptions = Pick<CalendarBaseProps, "min" | "max" | "isDateDisabled" | "weekStartsOn" | "locale" | "captionLayout" | "fromYear" | "toYear">;

/** Focus trap, dismissal and positioning for the calendar popup. Focus starts on the grid's current day. */
function useDatePopup(open: boolean, setOpen: (o: boolean) => void, anchor: React.RefObject<HTMLElement | null>) {
  const panel = React.useRef<HTMLDivElement>(null);
  const day = React.useRef<HTMLElement | null>(null);
  const close = React.useCallback(() => setOpen(false), [setOpen]);
  const { style } = usePosition(open, anchor, panel, { side: "bottom", align: "start", offset: 6 });
  useIsoLayoutEffect(() => {
    day.current = open ? panel.current?.querySelector<HTMLElement>('.lg-cal__day[tabindex="0"]') ?? null : null;
  }, [open]);
  useFocusTrap(open, panel, day);
  useEscape(open, close);
  useClickOutside(open, [anchor, panel], close);
  return { panel, style, close };
}

export interface DatePickerProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "size" | "min" | "max">, CalendarOptions {
  /** The selected date (controlled). */
  value?: Date | null;
  /** The date selected to begin with. */
  defaultValue?: Date | null;
  /** Called with the date when one is typed or picked, or with null when the field is cleared. */
  onValueChange?: (date: Date | null) => void;
  /** Height of the field: 32, 40 or 48 px. */
  size?: "sm" | "md" | "lg";
  /** Marks the field as wrong: a red border and aria-invalid. */
  invalid?: boolean;
  /** Submit the date with a form under this name, as YYYY-MM-DD. */
  name?: string;
}

/**
 * A date field: type the date in your locale's order, or open the calendar
 * with the button. Typing is validated on blur; the calendar is a dialog whose
 * grid is fully keyboard-operable. Wrap it in <Field> for its label and errors.
 */
export const DatePicker = /* @__PURE__ */ React.forwardRef<HTMLInputElement, DatePickerProps>(function DatePicker(
  { value, defaultValue = null, onValueChange, size = "md", invalid, name, disabled, className, style: boxStyle, id: idProp, placeholder, onBlur, onKeyDown, min, max, isDateDisabled, weekStartsOn, locale: localeProp, captionLayout, fromYear, toYear, ...rest },
  ref,
) {
  const { t, locale: ctxLocale } = useLocale();
  const locale = localeProp ?? ctxLocale;
  const [date, setDate] = useControllable<Date | null>(value, defaultValue, onValueChange);
  const [text, setText] = React.useState(() => formatDateInput(date, locale));
  const [bad, setBad] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const gen = React.useId();
  const id = idProp ?? gen;
  const box = React.useRef<HTMLDivElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const { panel, style, close } = useDatePopup(open, setOpen, box);
  const isInvalid = bad || invalid || rest["aria-invalid"] === true || rest["aria-invalid"] === "true";

  React.useEffect(() => {
    setText(formatDateInput(date, locale));
    setBad(false);
    input.current?.setCustomValidity("");
  }, [date, locale]);

  const allowed = (d: Date) => !(min && isBefore(d, min)) && !(max && isAfter(d, max)) && !isDateDisabled?.(d);

  const commit = () => {
    const el = input.current;
    if (!text.trim()) {
      setBad(false);
      el?.setCustomValidity("");
      if (date) setDate(null);
      return;
    }
    const parsed = parseDateInput(text, locale);
    if (parsed && allowed(parsed)) {
      setBad(false);
      el?.setCustomValidity("");
      if (!isSameDay(parsed, date)) setDate(parsed);
      else setText(formatDateInput(parsed, locale));
    } else {
      setBad(true);
      // Reported through the browser's validity API, so <Field> can show it and <Form> can block submission.
      el?.setCustomValidity(t.invalidDate);
      el?.checkValidity();
    }
  };

  return (
    <>
      <div ref={box} className={cx("lg-control lg-datepicker", className)} style={boxStyle} data-size={size} data-invalid={flag(isInvalid)} data-disabled={flag(disabled)}>
        <input
          ref={mergeRefs(ref, input)}
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          disabled={disabled}
          placeholder={placeholder ?? dateInputPattern(locale)}
          className="lg-control__input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={(e) => {
            onBlur?.(e);
            commit();
          }}
          onKeyDown={(e) => {
            onKeyDown?.(e);
            if (e.key === "Enter") commit();
            else if (e.key === "ArrowDown" && e.altKey) {
              e.preventDefault();
              setOpen(true);
            }
          }}
          {...rest}
          aria-invalid={isInvalid || undefined}
        />
        <button type="button" className="lg-control__btn" aria-label={t.chooseDate} aria-haspopup="dialog" aria-expanded={open} disabled={disabled} onClick={() => setOpen(!open)}>
          <IconCalendar size={16} />
        </button>
      </div>
      {name && <input type="hidden" name={name} value={date ? toISODate(date) : ""} />}
      {open && (
        <Portal>
          <div ref={panel} role="dialog" aria-label={t.chooseDate} tabIndex={-1} className="lg-popover lg-datepicker__panel" style={style}>
            <Calendar
              value={date}
              onValueChange={(d) => {
                setDate(d);
                close();
              }}
              min={min}
              max={max}
              isDateDisabled={isDateDisabled}
              weekStartsOn={weekStartsOn}
              locale={locale}
              captionLayout={captionLayout}
              fromYear={fromYear}
              toYear={toYear}
            />
            <div className="lg-datepicker__footer">
              <button
                type="button"
                className="lg-btn"
                data-variant="ghost"
                data-size="sm"
                disabled={!allowed(startOfDay(new Date()))}
                onClick={() => {
                  setDate(startOfDay(new Date()));
                  close();
                }}
              >
                {t.today}
              </button>
              {date && (
                <button
                  type="button"
                  className="lg-btn"
                  data-variant="ghost"
                  data-size="sm"
                  onClick={() => {
                    setDate(null);
                    close();
                  }}
                >
                  {t.clear}
                </button>
              )}
            </div>
          </div>
        </Portal>
      )}
    </>
  );
});

export interface DateRangePreset {
  /** The shortcut's name. */
  label: string;
  /** The range, or a function returning it (so "last 30 days" stays current). */
  range: DateRange | (() => DateRange);
}

export interface DateRangePickerProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "value" | "defaultValue" | "onChange">, CalendarOptions {
  /** The selected range (controlled). */
  value?: DateRange;
  /** The range selected to begin with. */
  defaultValue?: DateRange;
  /** Called with the range when it changes. */
  onValueChange?: (range: DateRange) => void;
  /** Shortcuts listed beside the calendar: "Last 30 days", "This year"… People reach for these before the grid. */
  presets?: DateRangePreset[];
  /** Shown while no range is chosen. */
  placeholder?: string;
  /** Height of the button: 32, 40 or 48 px. */
  size?: "sm" | "md" | "lg";
  /** Marks the button as wrong: a red border and aria-invalid. */
  invalid?: boolean;
  /** Form field names for the start and end date (YYYY-MM-DD). */
  names?: [string, string];
}

const EMPTY: DateRange = { from: null, to: null };
const resolve = (p: DateRangePreset) => (typeof p.range === "function" ? p.range() : p.range);
const sameRange = (a: DateRange, b: DateRange) => isSameDay(a.from, b.from) && isSameDay(a.to, b.to);

/**
 * Picks a start and end date from a two-month calendar, with optional preset
 * ranges. The popup closes when the range is complete.
 */
export const DateRangePicker = /* @__PURE__ */ React.forwardRef<HTMLButtonElement, DateRangePickerProps>(function DateRangePicker(
  { value, defaultValue = EMPTY, onValueChange, presets, placeholder, size = "md", invalid, names, disabled, className, min, max, isDateDisabled, weekStartsOn, locale: localeProp, captionLayout = "label", fromYear, toYear, ...rest },
  ref,
) {
  const { t, locale: ctxLocale } = useLocale();
  const locale = localeProp ?? ctxLocale;
  const [range, setRange] = useControllable<DateRange>(value, defaultValue, onValueChange);
  const [open, setOpen] = React.useState(false);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const { panel, style, close } = useDatePopup(open, setOpen, trigger);
  const isInvalid = invalid || rest["aria-invalid"] === true || rest["aria-invalid"] === "true";
  const text = range.from ? `${formatDateMedium(range.from, locale)} – ${range.to ? formatDateMedium(range.to, locale) : "…"}` : null;

  return (
    <>
      <button
        ref={mergeRefs(ref, trigger)}
        type="button"
        className={cx("lg-control lg-select-trigger lg-daterange", className)}
        data-size={size}
        data-invalid={flag(isInvalid)}
        data-disabled={flag(disabled)}
        data-placeholder={flag(!text)}
        aria-haspopup="dialog"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen(!open)}
        {...rest}
        aria-invalid={invalid ? "true" : rest["aria-invalid"]}
      >
        <IconCalendar size={16} className="lg-select-trigger__icon" />
        <span className="lg-select-trigger__value">{text ?? placeholder ?? t.chooseDateRange}</span>
      </button>
      {names && (
        <>
          <input type="hidden" name={names[0]} value={range.from ? toISODate(range.from) : ""} />
          <input type="hidden" name={names[1]} value={range.to ? toISODate(range.to) : ""} />
        </>
      )}
      {open && (
        <Portal>
          <div ref={panel} role="dialog" aria-label={t.chooseDateRange} tabIndex={-1} className="lg-popover lg-datepicker__panel lg-daterange__panel" style={style}>
            {presets && presets.length > 0 && (
              <ul className="lg-daterange__presets">
                {presets.map((p) => {
                  const r = resolve(p);
                  const on = sameRange(r, range);
                  return (
                    <li key={p.label}>
                      <button
                        type="button"
                        className="lg-daterange__preset"
                        aria-pressed={on}
                        onClick={() => {
                          setRange(r);
                          close();
                        }}
                      >
                        <span>{p.label}</span>
                        {on && <IconCheck size={16} strokeWidth={3} />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
            <div>
              <RangeCalendar
                value={range}
                onValueChange={(r) => {
                  setRange(r);
                  if (r.from && r.to) close();
                }}
                numberOfMonths={2}
                min={min}
                max={max}
                isDateDisabled={isDateDisabled}
                weekStartsOn={weekStartsOn}
                locale={locale}
                captionLayout={captionLayout}
                fromYear={fromYear}
                toYear={toYear}
              />
              {range.from && (
                <div className="lg-datepicker__footer">
                  <button type="button" className="lg-btn" data-variant="ghost" data-size="sm" onClick={() => setRange(EMPTY)}>
                    {t.clear}
                  </button>
                </div>
              )}
            </div>
          </div>
        </Portal>
      )}
    </>
  );
});
