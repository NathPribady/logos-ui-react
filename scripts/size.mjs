// Reports raw and gzipped sizes of the build, plus what a consumer actually ships when importing a few components.
import { build } from "esbuild";
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const kb = (n) => (n / 1024).toFixed(1).padStart(7) + " kB";
const gz = (buf) => gzipSync(buf).length;
const walk = (dir) => readdirSync(dir).flatMap((f) => (statSync(`${dir}/${f}`).isDirectory() ? walk(`${dir}/${f}`) : [`${dir}/${f}`]));

const esm = walk("dist").filter((f) => f.endsWith(".js"));
const esmTotal = esm.reduce((n, f) => n + statSync(f).size, 0);
console.log("Whole library");
console.log(`  ESM, all modules   raw ${kb(esmTotal)}`);
for (const f of ["dist/index.cjs", "dist/styles.css", "dist/tokens.css"]) {
  const buf = readFileSync(f);
  console.log(`  ${f.replace("dist/", "").padEnd(18)} raw ${kb(buf.length)}  gzip ${kb(gz(buf))}`);
}

console.log("\nWhat a project ships (minified + gzipped, React excluded)");
const cases = {
  "Everything": "export * from './dist/index.js'",
  "Button": "export { Button } from './dist/index.js'",
  "Dialog": "export { Dialog } from './dist/index.js'",
  "Select": "export { Select } from './dist/index.js'",
  "Combobox": "export { Combobox } from './dist/index.js'",
  "DatePicker": "export { DatePicker } from './dist/index.js'",
  "DataTable": "export { DataTable } from './dist/index.js'",
  "BarChart": "export { BarChart } from './dist/index.js'",
  "LineChart": "export { LineChart } from './dist/index.js'",
  "Map, MapMarker": "export { Map, MapMarker } from './dist/index.js'",
  "GeoMap": "export { GeoMap } from './dist/index.js'",
  "Conversation": "export { MessageList, Message, Bubble, MessageInput } from './dist/index.js'",
  "Questionnaire": "export { Questionnaire } from './dist/index.js'",
};
const report = { css: gz(readFileSync("dist/styles.css")), tokens: gz(readFileSync("dist/tokens.css")), imports: {} };
for (const [name, code] of Object.entries(cases)) {
  const out = await build({ stdin: { contents: code, resolveDir: process.cwd() }, bundle: true, minify: true, write: false, format: "esm", external: ["react", "react-dom", "react/jsx-runtime"], logLevel: "silent" });
  const buf = Buffer.from(out.outputFiles[0].contents);
  console.log(`  ${name.padEnd(18)} raw ${kb(buf.length)}  gzip ${kb(gz(buf))}`);
  report.imports[name] = gz(buf);
}
// The docs print these numbers, so they are always the measured ones.
mkdirSync("docs/src/generated", { recursive: true });
writeFileSync("docs/src/generated/sizes.json", JSON.stringify(report, null, 1));
