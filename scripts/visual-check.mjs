// Screenshots the docs at four sizes, from a 320px phone to a desktop, and fails on horizontal overflow or runtime errors.
// Usage: node scripts/visual-check.mjs [slug ...] [--theme=dark] [--sizes=small,phone,tablet,desktop] [--out=dir] [--viewport-only]
import { mkdirSync } from "node:fs";
import { VIEWPORTS, launch, open, slugs, visit } from "./_browser.mjs";

const args = process.argv.slice(2);
const flag = (name, fallback) => args.find((a) => a.startsWith(`--${name}=`))?.split("=")[1] ?? fallback;
const theme = flag("theme", "light");
const out = flag("out", "/tmp/shots");
const sizes = flag("sizes", "small,phone,tablet,desktop").split(",");
const only = args.filter((a) => !a.startsWith("--"));
const pages = only.length ? only.map((s) => (s === "home" ? "" : s)) : slugs();
mkdirSync(out, { recursive: true });

const browser = await launch();
let failed = 0;
for (const size of sizes) {
  const { context, page, errors } = await open(browser, { viewport: VIEWPORTS[size], theme, touch: size !== "desktop" });
  for (const slug of pages) {
    errors.length = 0;
    try {
      await visit(page, slug);
    } catch (e) {
      console.log(`FAIL ${size} ${slug || "home"}: ${e.message.split("\n")[0]}`);
      failed++;
      continue;
    }
    const overflow = await page.evaluate(() => {
      const width = document.documentElement.clientWidth;
      if (document.documentElement.scrollWidth <= width + 1) return [];
      const wide = [];
      for (const el of document.querySelectorAll("body *")) {
        const r = el.getBoundingClientRect();
        if (r.width && r.right > width + 1 && !el.closest("[data-overflow-ok]")) {
          let clipped = false;
          for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
            const o = getComputedStyle(p);
            if (/(auto|scroll|hidden|clip)/.test(o.overflowX)) clipped = true;
          }
          if (!clipped) wide.push(`${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]} (right ${Math.round(r.right)})`);
        }
      }
      return wide.slice(0, 5);
    });
    const broken = await page.evaluate(() => [...document.querySelectorAll(".lg-alert")].filter((a) => a.textContent.includes("failed to render")).map((a) => a.textContent.slice(0, 160)));
    const problems = [...errors, ...broken.map((b) => `demo error: ${b}`), ...(overflow.length ? [`horizontal overflow: ${overflow.join(", ")}`] : [])];
    if (problems.length) {
      failed++;
      console.log(`FAIL ${size} ${slug || "home"}\n  ${problems.join("\n  ")}`);
    }
    await page.screenshot({ path: `${out}/${slug || "home"}-${size}-${theme}.png`, fullPage: !args.includes("--viewport-only") });
  }
  await context.close();
}
await browser.close();
console.log(failed ? `${failed} page views with problems` : `ok: ${pages.length} pages x ${sizes.length} sizes (${theme})`);
process.exit(failed ? 1 : 0);
