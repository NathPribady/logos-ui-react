import * as React from "react";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { Calendar, Portal, Tabs, TabList, Tab, TabPanel, ThemeProvider, Toaster, toISODate, useModKey, useTheme, useToday } from "../src";

// What a server sends must be what the browser renders first, or React throws the markup away and starts again.
// scripts/ssr-check.mjs checks every docs page in a real browser; these pin the rules that make it pass.
describe("server rendering", () => {
  afterEach(() => localStorage.clear());

  it("renders nothing for a portal", () => {
    expect(renderToString(<Portal><p>Layer</p></Portal>)).toBe("");
    expect(renderToString(<Toaster />)).toBe("");
  });

  it("starts from the default theme even when another choice is stored", () => {
    localStorage.setItem("lg-theme", "dark");
    function Probe() {
      const { theme, resolved } = useTheme();
      return <p>{`${theme}/${resolved}`}</p>;
    }
    expect(renderToString(<ThemeProvider><Probe /></ThemeProvider>)).toContain("auto/light");
    expect(renderToString(<ThemeProvider defaultTheme="dark"><Probe /></ThemeProvider>)).toContain("dark/dark");
  });

  it("uses the UTC date for today, and Ctrl as the modifier key", () => {
    function Probe() {
      return <p>{`${toISODate(useToday())} ${useModKey()}`}</p>;
    }
    const now = new Date();
    const utc = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}-${String(now.getUTCDate()).padStart(2, "0")}`;
    expect(renderToString(<Probe />)).toContain(`${utc} Ctrl`);
  });

  it("formats dates in English unless a locale is given, whatever the machine's language", () => {
    const html = renderToString(<Calendar defaultMonth={new Date(2026, 0, 1)} captionLayout="label" />);
    expect(html).toContain("January 2026");
  });

  it("renders vertical tabs as vertical, and lets the browser switch on narrow screens", () => {
    const html = renderToString(
      <Tabs defaultValue="a" orientation="vertical">
        <TabList label="Sections">
          <Tab value="a">A</Tab>
        </TabList>
        <TabPanel value="a">Panel</TabPanel>
      </Tabs>,
    );
    expect(html).toContain('data-orientation="vertical"');
  });

  it("never calls useLayoutEffect directly, which warns on React 18 servers", () => {
    const files = [...readdirSync("src/components").map((f) => join("src/components", f)), "src/hooks.ts", "src/locale.tsx"];
    const offenders = files.filter((f) => /(^|[^a-zA-Z])(React\.)?useLayoutEffect\(/.test(readFileSync(f, "utf8")));
    expect(offenders).toEqual([]);
  });
});
