import * as React from "react";
import { cx, flag, useControllable } from "../utils";
import { useMediaQuery, useToday } from "../hooks";
import { useLocale } from "../locale";
import {
  addDays, addMonths, clampDate, formatDateLong, formatMonthYear, getMonthGrid, getMonthNames, getWeekStart, getWeekdays, isAfter, isBefore, isBetween, isSameDay, isSameMonth,
  makeDate, startOfMonth, toISODate, type DateRange,
} from "../dates";
import { IconChevronLeft, IconChevronRight } from "./icons";

export interface CalendarBaseProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** The month on screen (controlled). */
  month?: Date;
  /** The month shown first, when you do not control `month`. Defaults to the selected date's month, or today's. */
  defaultMonth?: Date;
  /** Called with the first day of the month when the month on screen changes. */
  onMonthChange?: (month: Date) => void;
  /** Earliest and latest selectable dates. */
  min?: Date;
  /** Latest selectable date. */
  max?: Date;
  /** Return true for dates that cannot be chosen (holidays, sold-out days…). */
  isDateDisabled?: (date: Date) => boolean;
  /** 0 = Sunday … 6 = Saturday. Defaults to the locale's convention. */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** BCP 47 tag for month and day names. Defaults to the LocaleProvider's. */
  locale?: string;
  /** `dropdown` adds month and year selects for jumping across decades; `label` shows plain text. */
  captionLayout?: "dropdown" | "label";
  /** Range of the year select. Defaults to min/max, or 100 years back and 10 ahead. */
  fromYear?: number;
  /** Last year in the year select. */
  toYear?: number;
  /** Months shown side by side. Two collapse to one on narrow screens. */
  numberOfMonths?: 1 | 2;
}

interface ViewProps extends CalendarBaseProps {
  anchorDate: Date | null;
  dayState: (date: Date) => "selected" | "start" | "end" | "middle" | undefined;
  onPick: (date: Date) => void;
  onPreview?: (date: Date | null) => void;
}

/** Month grid, navigation and keyboard handling shared by Calendar and RangeCalendar. */
function CalendarView({
  month, defaultMonth, onMonthChange, min, max, isDateDisabled, weekStartsOn, locale: localeProp, captionLayout = "dropdown", fromYear, toYear, numberOfMonths = 1,
  anchorDate, dayState, onPick, onPreview, className, ...rest
}: ViewProps) {
  const { t, locale: ctxLocale } = useLocale();
  const locale = localeProp ?? ctxLocale;
  const narrow = useMediaQuery("(max-width: 639px)");
  const count = narrow ? 1 : numberOfMonths;
  const today = useToday();
  const weekStart = weekStartsOn ?? getWeekStart(locale);
  const id = React.useId();
  const root = React.useRef<HTMLDivElement>(null);
  const wantsFocus = React.useRef(false);

  const initial = clampDate(anchorDate ?? today, min, max);
  const [shown, setShown] = useControllable(month, defaultMonth ?? startOfMonth(initial), onMonthChange);
  const first = startOfMonth(shown);
  const [focused, setFocused] = React.useState(initial);

  // A server-rendered calendar starts from the server's date. Once the browser's own date is known, follow it,
  // unless a date is chosen or the person has already moved.
  const lastToday = React.useRef(today);
  React.useEffect(() => {
    const before = clampDate(lastToday.current, min, max);
    if (lastToday.current === today) return;
    lastToday.current = today;
    if (anchorDate || !isSameDay(focused, before)) return;
    const next = clampDate(today, min, max);
    setFocused(next);
    if (month === undefined && defaultMonth === undefined && isSameMonth(shown, before)) setShown(startOfMonth(next));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [today]);

  const inView = (d: Date) => Array.from({ length: count }, (_, i) => addMonths(first, i)).some((m) => isSameMonth(m, d));
  const disabled = (d: Date) => (min && isBefore(d, min)) || (max && isAfter(d, max)) || !!isDateDisabled?.(d);

  // The tab stop must be a day that is on screen.
  const tabStop = inView(focused) ? focused : inView(initial) ? initial : first;

  const goTo = (d: Date, focus: boolean) => {
    const next = clampDate(d, min, max);
    wantsFocus.current = focus;
    setFocused(next);
    if (!inView(next)) setShown(startOfMonth(isBefore(next, first) ? next : addMonths(next, -(count - 1))));
  };

  React.useEffect(() => {
    if (!wantsFocus.current) return;
    wantsFocus.current = false;
    root.current?.querySelector<HTMLElement>(`[data-date="${toISODate(focused)}"]:not([data-outside])`)?.focus();
  }, [focused, shown]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-date]");
    if (!el) return;
    const [y, m, d] = el.dataset.date!.split("-").map(Number) as [number, number, number];
    const cur = makeDate(y, m - 1, d);
    const dow = (cur.getDay() - weekStart + 7) % 7;
    const moves: Record<string, () => Date> = {
      ArrowLeft: () => addDays(cur, -1),
      ArrowRight: () => addDays(cur, 1),
      ArrowUp: () => addDays(cur, -7),
      ArrowDown: () => addDays(cur, 7),
      Home: () => addDays(cur, -dow),
      End: () => addDays(cur, 6 - dow),
      PageUp: () => addMonths(cur, e.shiftKey ? -12 : -1),
      PageDown: () => addMonths(cur, e.shiftKey ? 12 : 1),
    };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    goTo(move(), true);
  };

  const months = getMonthNames(locale);
  const y0 = fromYear ?? min?.getFullYear() ?? today.getFullYear() - 100;
  const y1 = toYear ?? max?.getFullYear() ?? today.getFullYear() + 10;
  const years = Array.from({ length: Math.max(1, y1 - y0 + 1) }, (_, i) => y0 + i);
  const short = getWeekdays(locale, weekStart, "short");
  const long = getWeekdays(locale, weekStart, "long");
  const canPrev = !min || isAfter(first, startOfMonth(min));
  const canNext = !max || isBefore(addMonths(first, count - 1), startOfMonth(max));

  return (
    <div ref={root} className={cx("lg-cal", className)} data-months={count} {...rest}>
      <div className="lg-cal__nav">
        <button type="button" className="lg-cal__navbtn" aria-label={t.previousMonth} disabled={!canPrev} onClick={() => setShown(addMonths(first, -1))}>
          <IconChevronLeft size={18} />
        </button>
        <button type="button" className="lg-cal__navbtn" aria-label={t.nextMonth} disabled={!canNext} onClick={() => setShown(addMonths(first, 1))}>
          <IconChevronRight size={18} />
        </button>
      </div>
      <div className="lg-cal__months">
        {Array.from({ length: count }, (_, mi) => {
          const m = addMonths(first, mi);
          const captionId = `${id}-m${mi}`;
          return (
            <div key={mi} className="lg-cal__month">
              <div className="lg-cal__caption">
                {captionLayout === "dropdown" && mi === 0 ? (
                  <>
                    <span id={captionId} className="lg-sr-only" aria-live="polite">
                      {formatMonthYear(m, locale)}
                    </span>
                    <select className="lg-cal__select" aria-label={t.month} value={m.getMonth()} onChange={(e) => setShown(makeDate(m.getFullYear(), Number(e.target.value), 1))}>
                      {months.map((name, i) => (
                        <option key={i} value={i}>
                          {name}
                        </option>
                      ))}
                    </select>
                    <select className="lg-cal__select" aria-label={t.year} value={m.getFullYear()} onChange={(e) => setShown(makeDate(Number(e.target.value), m.getMonth(), 1))}>
                      {(years.includes(m.getFullYear()) ? years : [...years, m.getFullYear()].sort((a, b) => a - b)).map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </>
                ) : (
                  <span id={captionId} className="lg-cal__title" aria-live="polite">
                    {formatMonthYear(m, locale)}
                  </span>
                )}
              </div>
              <table role="grid" aria-labelledby={captionId} className="lg-cal__grid" onKeyDown={onKeyDown}>
                <thead>
                  <tr>
                    {short.map((w, i) => (
                      <th key={i} scope="col" abbr={long[i]}>
                        {w}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {getMonthGrid(m, weekStart).map((week, wi) => (
                    <tr key={wi}>
                      {week.map((day) => {
                        const outside = !isSameMonth(day, m);
                        if (outside && count > 1) return <td key={day.getTime()} role="gridcell" aria-hidden="true" />;
                        const state = dayState(day);
                        const off = disabled(day);
                        return (
                          <td key={day.getTime()} role="gridcell" aria-selected={state ? true : undefined} data-range={state}>
                            <button
                              type="button"
                              className="lg-cal__day"
                              tabIndex={!outside && isSameDay(day, tabStop) ? 0 : -1}
                              data-date={toISODate(day)}
                              data-outside={outside ? "" : undefined}
                              data-today={flag(isSameDay(day, today))}
                              aria-label={formatDateLong(day, locale)}
                              aria-current={isSameDay(day, today) ? "date" : undefined}
                              aria-disabled={off || undefined}
                              onClick={() => {
                                if (off) return;
                                goTo(day, true);
                                onPick(day);
                              }}
                              onFocus={() => {
                                if (!outside) setFocused(day);
                                onPreview?.(day);
                              }}
                              onMouseEnter={() => onPreview?.(day)}
                              onMouseLeave={() => onPreview?.(null)}
                            >
                              {day.getDate()}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export interface CalendarProps extends CalendarBaseProps {
  /** The selected date (controlled). */
  value?: Date | null;
  /** The date selected to begin with. */
  defaultValue?: Date | null;
  /** Called with the date when one is chosen. */
  onValueChange?: (date: Date | null) => void;
}

/**
 * A month view for picking one date (WAI-ARIA grid). Arrow keys move by day
 * and week, Home/End to the ends of the week, PageUp/PageDown by month (with
 * Shift, by year). Month and day names follow the locale.
 */
export function Calendar({ value, defaultValue = null, onValueChange, ...rest }: CalendarProps) {
  const [date, set] = useControllable<Date | null>(value, defaultValue, onValueChange);
  return <CalendarView anchorDate={date} dayState={(d) => (isSameDay(d, date) ? "selected" : undefined)} onPick={set} {...rest} />;
}

export interface RangeCalendarProps extends CalendarBaseProps {
  /** The selected range (controlled). */
  value?: DateRange;
  /** The range selected to begin with. */
  defaultValue?: DateRange;
  /** Called after each click: first with only `from`, then with the complete range. */
  onValueChange?: (range: DateRange) => void;
}

const EMPTY: DateRange = { from: null, to: null };

/** A month view for picking a start and an end date. The first choice sets the start, the second completes the range. */
export function RangeCalendar({ value, defaultValue = EMPTY, onValueChange, ...rest }: RangeCalendarProps) {
  const [range, set] = useControllable<DateRange>(value, defaultValue, onValueChange);
  const [preview, setPreview] = React.useState<Date | null>(null);
  const picking = !!range.from && !range.to;
  const end = range.to ?? (picking ? preview : null);
  const lo = range.from && end ? (isBefore(end, range.from) ? end : range.from) : range.from;
  const hi = range.from && end ? (isBefore(end, range.from) ? range.from : end) : null;
  return (
    <CalendarView
      anchorDate={range.from}
      dayState={(d) => {
        if (!lo) return undefined;
        if (!hi || isSameDay(lo, hi)) return isSameDay(d, lo) ? "selected" : undefined;
        if (isSameDay(d, lo)) return "start";
        if (isSameDay(d, hi)) return "end";
        return isBetween(d, lo, hi) ? "middle" : undefined;
      }}
      onPick={(d) => {
        if (!range.from || range.to) set({ from: d, to: null });
        else set(isBefore(d, range.from) ? { from: d, to: range.from } : { from: range.from, to: d });
      }}
      onPreview={picking ? setPreview : undefined}
      {...rest}
    />
  );
}
