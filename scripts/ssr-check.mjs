// Renders every docs page on a server (Node), then hydrates it in headless Chrome and fails if React had to repair
// anything. The browser is set up to differ from the server as much as a real visitor can: a different date and time
// zone, another language, a dark theme remembered from an earlier visit, a phone-sized touch screen and an Apple
// keyboard. React runs in development mode with StrictMode, so its other warnings are reported too.
import http from "node:http";
import * as React from "react";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";
import { launch, slugs } from "./_browser.mjs";

const only = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const names = (only.length ? only : slugs()).map((s) => s || "home");

const vite = await createServer({
  configFile: "docs/vite.config.ts",
  appType: "custom",
  logLevel: "error",
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { include: ["react", "react-dom", "react-dom/client", "react/jsx-runtime", "react/jsx-dev-runtime"] },
});
const { Page, pages } = await vite.ssrLoadModule("/src/ssr.tsx");

// 1. Server rendering: no browser globals exist here, so anything that touches them at render time throws.
const failures = [];
const rendered = new Map();
for (const name of names) {
  if (!pages[name]) {
    failures.push(`${name}: no such page`);
    continue;
  }
  const said = [];
  const { error, warn } = console;
  console.error = console.warn = (...args) => said.push(args.map(String).join(" ").split("\n")[0]);
  try {
    rendered.set(name, renderToString(React.createElement(Page, { slug: name })));
  } catch (e) {
    failures.push(`${name}: server render threw: ${e.message}`);
  } finally {
    console.error = error;
    console.warn = warn;
  }
  for (const line of new Set(said)) failures.push(`${name}: server render logged: ${line.slice(0, 300)}`);
}

// 2. Hydration in a browser.
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname !== "/ssr") return vite.middlewares(req, res, () => res.writeHead(404).end("not found"));
  const html = rendered.get(url.searchParams.get("p") ?? "home") ?? "";
  const doc = `<!doctype html><html lang="en" data-theme="auto"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Server-rendered page</title></head><body><div id="root">${html}</div><script type="module" src="/src/ssr-client.tsx"></script></body></html>`;
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(await vite.transformIndexHtml(req.url, doc));
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}`;

// A time zone whose date differs from the server's (UTC) date right now.
const timezoneId = new Date().getUTCHours() >= 12 ? "Pacific/Kiritimati" : "Etc/GMT+12";
const browser = await launch();
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, colorScheme: "dark", reducedMotion: "reduce", timezoneId, locale: "de-DE" });
await context.addInitScript(() => {
  try {
    localStorage.setItem("lg-theme", "dark");
  } catch {}
  Object.defineProperty(navigator, "platform", { get: () => "MacIntel" });
});
await context.route("**/*", (route) => {
  const url = new URL(route.request().url());
  if (url.origin === origin) return route.continue();
  if (url.hostname.includes("openstreetmap")) return route.fulfill({ status: 200, contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#e9eff1"/></svg>' });
  return route.abort();
});
const page = await context.newPage();
let said = [];
page.on("pageerror", (e) => said.push(`error: ${e.message}`));
page.on("console", (m) => (m.type() === "error" || m.type() === "warning") && !/Failed to load resource|net::ERR|Download the React DevTools/.test(m.text()) && said.push(`${m.type()}: ${m.text()}`));

// The first load compiles every module; do it once before measuring.
await page.goto(`${origin}/ssr?p=${names[0]}`, { waitUntil: "load" });
await page.waitForFunction(() => window.__hydrated === true, null, { timeout: 120000 }).catch(() => {});

let hydrated = 0;
for (const name of names) {
  if (!rendered.has(name)) continue;
  said = [];
  try {
    await page.goto(`${origin}/ssr?p=${name}`, { waitUntil: "load" });
    await page.waitForFunction(() => window.__hydrated === true, null, { timeout: 30000 });
  } catch (e) {
    failures.push(`${name}: did not hydrate: ${String(e.message).split("\n")[0]}`);
    continue;
  }
  hydrated++;
  const repaired = await page.evaluate(() => window.__hydration);
  for (const r of new Set(repaired)) failures.push(`${name}: React repaired the page: ${r.replace(/^[\s\S]*?hydration-mismatch/, "").replace(/[ \t]+/g, " ").replace(/\n\s*\n/g, "\n").slice(0, Number(process.env.SSR_DETAIL ?? 900))}`);
  for (const line of new Set(said)) failures.push(`${name}: browser ${line.replace(/\s+/g, " ").slice(0, 700)}`);
}

await browser.close();
server.close();
await vite.close();

for (const f of failures) console.log(`FAIL ${f}`);
console.log(failures.length ? `${failures.length} problems in server rendering or hydration` : `ok: ${rendered.size} pages render on a server and ${hydrated} hydrate cleanly (browser in ${timezoneId}, German, dark, phone, Apple)`);
process.exit(failures.length ? 1 : 0);
