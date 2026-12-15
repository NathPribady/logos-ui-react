import * as React from "react";
import { LocaleProvider, ThemeProvider, Toaster } from "@logosid/ui";
import { DocPage, type PageDef } from "./lib/page";

// Used by scripts/ssr-check.mjs only: one docs page, rendered the way a server-rendered app would render it.
const modules = import.meta.glob<{ default: PageDef }>("./pages/*.tsx", { eager: true });

export const pages: Record<string, PageDef> = Object.fromEntries(Object.entries(modules).map(([path, mod]) => [path.replace(/^.*\/|\.tsx$/g, ""), mod.default]));

export function Page({ slug }: { slug: string }) {
  const page = pages[slug];
  return (
    <React.StrictMode>
      <ThemeProvider>
        <LocaleProvider locale="en-GB">
          <main id="main">{!page ? <p>Unknown page</p> : page.layout === "full" && page.Body ? <page.Body /> : <DocPage page={page} source="" />}</main>
          <Toaster />
        </LocaleProvider>
      </ThemeProvider>
    </React.StrictMode>
  );
}
