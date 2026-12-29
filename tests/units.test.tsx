import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { addDays, addMonths, fold, messagesEn, messagesId, parseISODate, toISODate } from "../src";
import { dateInputPattern, formatDateInput, getMonthGrid, getWeekStart, isBetween, parseDateInput } from "../src/dates";
import { project, unproject } from "../src/geo";
import { niceTicks, scaleLinear } from "../src/scale";
import { clamp } from "../src/utils";
import * as ui from "../src";

describe("dates", () => {
  it("formats and parses in the order the locale uses", () => {
    const d = new Date(2031, 7, 17);
    expect(formatDateInput(d, "en-GB")).toBe("17/08/2031");
    expect(formatDateInput(d, "en-US")).toBe("08/17/2031");
    expect(dateInputPattern("en-GB")).toBe("DD/MM/YYYY");
    expect(toISODate(parseDateInput("17/08/2031", "en-GB")!)).toBe("2031-08-17");
    expect(toISODate(parseDateInput("8/17/2031", "en-US")!)).toBe("2031-08-17");
    expect(toISODate(parseDateInput("17.8.2031", "de-DE")!)).toBe("2031-08-17");
  });
  it("refuses dates that do not exist", () => {
    expect(parseDateInput("31/02/2031", "en-GB")).toBeNull();
    expect(parseDateInput("00/01/2031", "en-GB")).toBeNull();
    expect(parseDateInput("not a date", "en-GB")).toBeNull();
    expect(parseISODate("2031-02-30")).toBeNull();
    expect(toISODate(parseISODate("2031-02-28")!)).toBe("2031-02-28");
  });
  it("does date arithmetic without drifting across months", () => {
    expect(toISODate(addMonths(new Date(2031, 0, 31), 1))).toBe("2031-02-28");
    expect(toISODate(addDays(new Date(2031, 11, 31), 1))).toBe("2032-01-01");
    expect(isBetween(new Date(2031, 5, 10), new Date(2031, 5, 1), new Date(2031, 5, 30))).toBe(true);
  });
  it("builds whole weeks that start on the locale's first day", () => {
    expect(getWeekStart("en-US")).toBe(0);
    expect(getWeekStart("en-GB")).toBe(1);
    const grid = getMonthGrid(new Date(2031, 7, 1), 1);
    expect(grid.every((week) => week.length === 7)).toBe(true);
    expect(grid[0]![0]!.getDay()).toBe(1);
    expect(grid.flat().some((d) => toISODate(d) === "2031-08-31")).toBe(true);
  });
});

describe("scales and geometry", () => {
  it("makes round ticks that cover the data", () => {
    expect(niceTicks(0, 87, 4)).toEqual([0, 20, 40, 60, 80, 100]);
    const ticks = niceTicks(0, 412, 5);
    expect(ticks[0]).toBe(0);
    expect(ticks[ticks.length - 1]).toBeGreaterThanOrEqual(412);
    expect(scaleLinear(0, 10, 0, 100)(2.5)).toBe(25);
    expect(clamp(12, 0, 10)).toBe(10);
  });
  it("projects to Web Mercator and back", () => {
    const jakarta: [number, number] = [106.8456, -6.2088];
    const [lng, lat] = unproject(project(jakarta, 9), 9);
    expect(lng).toBeCloseTo(jakarta[0], 6);
    expect(lat).toBeCloseTo(jakarta[1], 6);
    expect(project([0, 0], 0)).toEqual([128, 128]);
  });
  it("folds case and accents for searching", () => {
    expect(fold("Yogyákarta")).toBe("yogyakarta");
  });
});

describe("package integrity", () => {
  const css = readFileSync("src/styles/tokens.css", "utf8");
  const vars = (block: string) => [...block.matchAll(/(--lg-[\w-]+):\s*([^;]+);/g)].map((m) => `${m[1]}=${m[2]!.trim()}`).sort();

  it("defines the same dark values for data-theme=dark and for auto mode on a dark device", () => {
    const explicit = css.slice(css.indexOf('[data-theme="dark"]'), css.indexOf("@media (prefers-color-scheme: dark)"));
    const auto = css.slice(css.indexOf("@media (prefers-color-scheme: dark)"), css.indexOf("@media (prefers-reduced-motion"));
    expect(vars(explicit).length).toBeGreaterThan(40);
    expect(vars(auto)).toEqual(vars(explicit));
  });
  it("gives every colour token a dark counterpart", () => {
    const light = css.slice(0, css.indexOf('[data-theme="dark"]'));
    const dark = css.slice(css.indexOf('[data-theme="dark"]'), css.indexOf("@media (prefers-color-scheme: dark)"));
    const names = (block: string) => new Set([...block.matchAll(/(--lg-[\w-]+):\s*#[0-9a-fA-F]{3,8}\b/g)].map((m) => m[1]));
    const missing = [...names(light)].filter((n) => !names(dark).has(n));
    expect(missing).toEqual([]);
  });
  it("translates every message into Indonesian", () => {
    const keys = (o: object, prefix = ""): string[] => Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`]));
    expect(keys(messagesId).sort()).toEqual(keys(messagesEn).sort());
    expect(messagesId.close).not.toBe(messagesEn.close);
  });
  it("exports every component module and imports every stylesheet", () => {
    const index = readFileSync("src/index.ts", "utf8");
    for (const file of readdirSync("src/components").filter((f) => f.endsWith(".tsx")))
      if (file.startsWith("_")) expect(index).not.toContain(`./components/${file.replace(".tsx", "")}"`);
      else expect(index).toContain(`./components/${file.replace(".tsx", "")}"`);
    const styles = readFileSync("src/styles/index.css", "utf8");
    for (const file of readdirSync("src/styles").filter((f) => f.endsWith(".css") && f !== "index.css")) expect(styles).toContain(`"./${file}"`);
  });
  it("describes every prop of every public component, for the docs tables and for editor hints", () => {
    execFileSync(process.execPath, ["scripts/extract-props.mjs"]);
    const props = JSON.parse(readFileSync("docs/src/generated/props.json", "utf8")) as Record<string, { props: Array<{ name: string; description: string }> }>;
    // Props of helpers that are not exported: the shared option list, the menu panel and the calendar grid.
    const internal = new Set(["OptionList", "Panel", "View"]);
    const missing = Object.entries(props).flatMap(([component, entry]) => (internal.has(component) ? [] : entry.props.filter((p) => !p.description).map((p) => `${component}.${p.name}`)));
    expect(missing).toEqual([]);
    expect(Object.keys(props).length).toBeGreaterThan(150);
  });
  it("lists the public API as the generator writes it", () => {
    execFileSync(process.execPath, ["scripts/gen-index.mjs", "--check"]);
  });
  it("uses one name for one idea, in every component", () => {
    const props = JSON.parse(readFileSync("docs/src/generated/props.json", "utf8")) as Record<string, { props: Array<{ name: string }> }>;
    // Old or stray name -> the one the library uses.
    const instead: Record<string, string> = { dismissable: "dismissible", hideTitle: "titleHidden", hideLabel: "labelHidden", formatValue: "valueFormat", headingLevel: "titleLevel", destructive: "danger", action: "actions", onChangeValue: "onValueChange", isOpen: "open", isDisabled: "disabled" };
    for (const [component, entry] of Object.entries(props)) for (const { name } of entry.props) expect(instead[name], `${component}.${name}`).toBeUndefined();
  });
  it("keeps internal helpers out of the public API", () => {
    for (const name of ["useModal", "cloneTrigger", "textWidth", "useControllable", "niceTicks"]) expect(ui).not.toHaveProperty(name);
    expect(Object.keys(ui)).not.toContain("OptionList");
    expect(Object.keys(ui).length).toBeGreaterThan(200);
    for (const name of ["Button", "DatePicker", "DateRangePicker", "Calendar", "Map", "MapMarker", "MapPoints", "GeoMap", "BarChart", "LineChart", "DataTable", "Combobox", "Command", "Carousel", "Lightbox", "Tree", "FacetList", "toast", "MapBubbles", "MapAreas", "MessageList", "Message", "Bubble", "Attachment", "Marker", "MessageInput", "Trace", "TraceStep", "Questionnaire", "useToday", "useModKey"]) expect(ui).toHaveProperty(name);
  });
});
