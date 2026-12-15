import { defineConfig } from "tsup";
import { readdirSync } from "node:fs";

// One ESM entry per component, so bundlers can drop whole modules a project never imports.
const components = readdirSync("src/components")
  .filter((f) => f.endsWith(".tsx") && !f.startsWith("_"))
  .map((f) => `src/components/${f}`);

const shared = {
  outDir: "dist",
  // The output is readable, unminified code, so source maps would only double the size of the package.
  sourcemap: false,
  clean: false,
  external: ["react", "react-dom", "react/jsx-runtime"],
  // Kept on every file: the components use hooks, so React Server Components must treat them as client code.
  banner: { js: '"use client";' },
};

export default defineConfig([
  { ...shared, entry: ["src/index.ts", "src/locale-id.ts", ...components], format: ["esm"], splitting: true, dts: { entry: "src/index.ts" } },
  // CommonJS gets its own declaration file (index.d.cts), so TypeScript projects that use require() resolve types too.
  { ...shared, entry: { index: "src/index.ts" }, format: ["cjs"], dts: { entry: { index: "src/index.ts" } } },
]);
