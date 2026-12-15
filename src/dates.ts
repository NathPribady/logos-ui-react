/** Date-only helpers. Every Date here is local midnight; times are never used. */

export interface DateRange {
  /** First day of the range, or null while none is chosen. */
  from: Date | null;
  /** Last day of the range, or null while only the first is chosen. */
  to: Date | null;
}

export const makeDate = (y: number, m: number, d: number) => {
  const dt = new Date(y, m, d);
  if (y >= 0 && y < 100) dt.setFullYear(y);
  return dt;
};
export const startOfDay = (d: Date) => makeDate(d.getFullYear(), d.getMonth(), d.getDate());
export const startOfMonth = (d: Date) => makeDate(d.getFullYear(), d.getMonth(), 1);
export const daysInMonth = (d: Date) => makeDate(d.getFullYear(), d.getMonth() + 1, 0).getDate();
export const addDays = (d: Date, n: number) => makeDate(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const addMonths = (d: Date, n: number) => {
  const first = makeDate(d.getFullYear(), d.getMonth() + n, 1);
  return makeDate(first.getFullYear(), first.getMonth(), Math.min(d.getDate(), daysInMonth(first)));
};
const key = (d: Date) => d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate();
export const isSameDay = (a: Date | null | undefined, b: Date | null | undefined) => !!a && !!b && key(a) === key(b);
export const isSameMonth = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
export const isBefore = (a: Date, b: Date) => key(a) < key(b);
export const isAfter = (a: Date, b: Date) => key(a) > key(b);
export const isBetween = (d: Date, from: Date, to: Date) => key(d) >= key(from) && key(d) <= key(to);
export const clampDate = (d: Date, min?: Date, max?: Date) => (min && isBefore(d, min) ? min : max && isAfter(d, max) ? max : d);

const pad = (n: number, len = 2) => String(n).padStart(len, "0");

/** YYYY-MM-DD in local time (what <input type="date"> and form posts use). */
export const toISODate = (d: Date) => `${pad(d.getFullYear(), 4)}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function parseISODate(s: string | null | undefined): Date | null {
  const m = s ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim()) : null;
  return m ? validDate(+m[1]!, +m[2]!, +m[3]!) : null;
}

function validDate(y: number, m: number, d: number): Date | null {
  if (m < 1 || m > 12 || d < 1 || d > 31 || y < 1 || y > 9999) return null;
  const dt = makeDate(y, m - 1, d);
  return dt.getMonth() === m - 1 && dt.getDate() === d ? dt : null;
}

/** First day of the week for a locale: 0 = Sunday … 6 = Saturday. */
export function getWeekStart(locale?: string): number {
  try {
    const loc = new Intl.Locale(locale ?? new Intl.DateTimeFormat().resolvedOptions().locale) as Intl.Locale & {
      weekInfo?: { firstDay: number };
      getWeekInfo?: () => { firstDay: number };
    };
    const info = loc.getWeekInfo?.() ?? loc.weekInfo;
    if (info) return info.firstDay % 7;
  } catch {
    /* fall through */
  }
  return 1;
}

type Part = "d" | "m" | "y";
/** How a locale writes short numeric dates: field order and separator. */
export function getDateOrder(locale?: string): { order: Part[]; sep: string } {
  try {
    const parts = new Intl.DateTimeFormat(locale, { year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(makeDate(2006, 0, 2));
    const order = parts.filter((p) => p.type === "day" || p.type === "month" || p.type === "year").map((p) => (p.type[0] as Part));
    const sep = parts.find((p) => p.type === "literal")?.value.trim() || "/";
    if (order.length === 3) return { order, sep };
  } catch {
    /* fall through */
  }
  return { order: ["d", "m", "y"], sep: "/" };
}

/** Short numeric date in the locale's own order, e.g. 08/12/2026. */
export function formatDateInput(d: Date | null | undefined, locale?: string): string {
  if (!d) return "";
  const { order, sep } = getDateOrder(locale);
  const v = { d: pad(d.getDate()), m: pad(d.getMonth() + 1), y: pad(d.getFullYear(), 4) };
  return order.map((p) => v[p]).join(sep);
}

/** A pattern such as DD/MM/YYYY, for placeholders and hints. */
export function dateInputPattern(locale?: string): string {
  const { order, sep } = getDateOrder(locale);
  return order.map((p) => ({ d: "DD", m: "MM", y: "YYYY" })[p]).join(sep);
}

/** Parse what a person typed: the locale's numeric order, or ISO YYYY-MM-DD. */
export function parseDateInput(text: string, locale?: string): Date | null {
  const t = text.trim();
  if (!t) return null;
  const iso = parseISODate(t);
  if (iso) return iso;
  const nums = t.split(/[^0-9]+/).filter(Boolean).map(Number);
  if (nums.length !== 3) return null;
  const { order } = getDateOrder(locale);
  const v: Record<Part, number> = { d: 0, m: 0, y: 0 };
  order.forEach((p, i) => (v[p] = nums[i]!));
  if (v.y < 100) v.y += v.y < 50 ? 2000 : 1900;
  return validDate(v.y, v.m, v.d);
}

/** Long, unambiguous date for screen readers and labels: "Tuesday, 8 December 2026". */
export const formatDateLong = (d: Date, locale?: string) => new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(d);
/** Medium date for display: "8 Dec 2026". */
export const formatDateMedium = (d: Date, locale?: string) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" }).format(d);
export const formatMonthYear = (d: Date, locale?: string) => new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(d);

const SUNDAY = makeDate(2026, 0, 4);
/** Weekday names starting from `weekStart`. */
export function getWeekdays(locale: string | undefined, weekStart: number, width: "short" | "long" | "narrow") {
  const fmt = new Intl.DateTimeFormat(locale, { weekday: width });
  return Array.from({ length: 7 }, (_, i) => fmt.format(addDays(SUNDAY, (weekStart + i) % 7)));
}
export function getMonthNames(locale: string | undefined, width: "long" | "short" = "long") {
  const fmt = new Intl.DateTimeFormat(locale, { month: width });
  return Array.from({ length: 12 }, (_, i) => fmt.format(makeDate(2026, i, 1)));
}

/** The six-row (or fewer) grid of days shown for a month. */
export function getMonthGrid(month: Date, weekStart: number): Date[][] {
  const first = startOfMonth(month);
  const lead = (first.getDay() - weekStart + 7) % 7;
  const total = Math.ceil((lead + daysInMonth(month)) / 7) * 7;
  const start = addDays(first, -lead);
  const weeks: Date[][] = [];
  for (let i = 0; i < total; i += 7) weeks.push(Array.from({ length: 7 }, (_, j) => addDays(start, i + j)));
  return weeks;
}
