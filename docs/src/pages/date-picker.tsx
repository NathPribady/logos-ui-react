import * as React from "react";
import { Calendar, DatePicker, DateRangePicker, Field, RangeCalendar, Text, addDays, formatDateLong, useToday, type DateRange } from "@logosid/ui";
import { Col, definePage } from "../lib/page";

export function Picker() {
  const [date, setDate] = React.useState<Date | null>(null);
  const today = useToday();
  return (
    <Col max={320}>
      <Field label="Date of visit" hint="Type a date or choose one from the calendar.">
        <DatePicker value={date} onValueChange={setDate} min={today} name="visit" />
      </Field>
      <Text size="sm" tone="muted" role="status">
        {date ? formatDateLong(date, "en-GB") : "No date chosen"}
      </Text>
    </Col>
  );
}

export function Birthday() {
  const today = useToday();
  return (
    <Col max={320}>
      <Field label="Date of birth" hint="The month and year menus make distant dates quick to reach.">
        <DatePicker fromYear={1920} toYear={today.getFullYear()} max={today} autoComplete="bday" />
      </Field>
    </Col>
  );
}

export function RangePicker() {
  const today = useToday();
  const [range, setRange] = React.useState<DateRange>(() => ({ from: addDays(today, -6), to: today }));
  return (
    <Col max={360}>
      <Field label="Period">
        <DateRangePicker
          value={range}
          onValueChange={setRange}
          max={today}
          presets={[
            { label: "Last 7 days", range: () => ({ from: addDays(today, -6), to: today }) },
            { label: "Last 30 days", range: () => ({ from: addDays(today, -29), to: today }) },
            { label: "This year", range: () => ({ from: new Date(today.getFullYear(), 0, 1), to: today }) },
          ]}
        />
      </Field>
    </Col>
  );
}

export function Inline() {
  const [date, setDate] = React.useState<Date | null>(new Date(2026, 7, 19));
  return <Calendar value={date} onValueChange={setDate} defaultMonth={new Date(2026, 7, 1)} isDateDisabled={(d) => d.getDay() === 0 || d.getDay() === 1} />;
}

export function InlineRange() {
  const [range, setRange] = React.useState<DateRange>({ from: new Date(2026, 7, 10), to: new Date(2026, 7, 21) });
  return <RangeCalendar value={range} onValueChange={setRange} defaultMonth={new Date(2026, 7, 1)} numberOfMonths={2} captionLayout="label" />;
}

export default definePage({
  title: "Date picker",
  summary: "A date field you can type into or pick from, a range picker with presets, and the calendars they are built on.",
  imports: ["DatePicker", "DateRangePicker", "Calendar", "RangeCalendar"],
  components: ["DatePicker", "DateRangePicker", "Calendar", "RangeCalendar"],
  demos: [
    { id: "Picker", title: "Date picker", description: "The typed format follows the locale (day first here). An impossible date is reported under the field when you leave it.", render: Picker },
    { id: "Birthday", title: "Far-away dates", render: Birthday },
    { id: "RangePicker", title: "Date range with presets", description: "Two months side by side on wide screens, one on phones. It closes when the range is complete.", render: RangePicker },
    { id: "Inline", title: "Calendar", description: "Shown inline, with Sundays and Mondays unavailable.", render: Inline },
    { id: "InlineRange", title: "Range calendar", render: InlineRange },
  ],
  usage: [
    "For a date the person knows by heart, such as a birthday, typing is fastest: keep the field typeable.",
    "For a date of birth you may prefer three plain fields (day, month, year); a calendar helps most when weekdays matter.",
    "Offer presets on a range picker. Most people want “last 30 days”, not two exact dates.",
  ],
  a11y: [
    "The date can always be typed, so nobody is forced through the calendar grid.",
    "The calendar is a grid with one tab stop. Each day's accessible name is the full date, and today, the selection and unavailable days are announced.",
    "The popup is a dialog: focus moves to the selected day, Escape closes it and focus returns to the field.",
    "Week start, month names and the typed order of day, month and year follow LocaleProvider.",
  ],
  keyboard: [
    ["Alt + ↓", "Opens the calendar from the field"],
    ["← / →", "Previous or next day"],
    ["↑ / ↓", "Same weekday in the previous or next week"],
    ["Home / End", "Start or end of the week"],
    ["Page Up / Page Down", "Previous or next month"],
    ["Shift + Page Up / Shift + Page Down", "Previous or next year"],
    ["Enter / Space", "Chooses the focused day"],
    ["Escape", "Closes the calendar"],
  ],
});
