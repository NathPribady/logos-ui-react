// Builds dist/styles.css (everything), dist/tokens.css, and dist/css/<name>.css (one file per component).
// esbuild does the bundling and minifying, so selectors and calc() survive intact.
import { build, transform } from "esbuild";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const src = "src/styles";
mkdirSync("dist/css", { recursive: true });

await build({ entryPoints: [`${src}/index.css`], bundle: true, minify: true, outfile: "dist/styles.css", logLevel: "warning" });

let count = 0;
for (const file of readdirSync(src).filter((f) => f.endsWith(".css") && f !== "index.css")) {
  const { code } = await transform(readFileSync(`${src}/${file}`, "utf8"), { loader: "css", minify: true });
  writeFileSync(file === "tokens.css" ? "dist/tokens.css" : `dist/css/${file}`, code);
  count++;
}
// TypeScript 6 checks imports such as `import "@logosid/ui/styles.css"` too: this file says there is nothing in them.
writeFileSync("dist/css.d.ts", "export {};\n");
console.log(`css written: dist/styles.css, dist/tokens.css, ${count - 1} files in dist/css/`);
