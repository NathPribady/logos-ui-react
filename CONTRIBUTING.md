# Contributing

Thank you for helping. This library aims to stay small, accessible and easy to restyle, so changes are judged against those three things.

## Setup

```bash
npm install
npm run dev
```

The documentation site is also the test bench: every component has a page under `docs/src/pages`, and its examples are the code shown to readers.

## Adding or changing a component

1. Components live in `src/components/<Name>.tsx`, styles in `src/styles/<name>.css`. Files that start with `_` are internal and are not exported.
2. Style with `lg-*` classes and `data-*`/`aria-*` attributes. No inline colours, no CSS-in-JS: the Rust components will reuse the same stylesheet.
3. Use tokens (`var(--lg-…)`) for every colour, size and radius. Check new colour pairs for contrast in both themes.
4. Prefer a native element. If you build a custom widget, follow the matching WAI-ARIA Authoring Practices pattern and document its keys.
5. Any text a component shows or announces goes through `useLocale()`; add the string to `src/locale.tsx` and `src/messages-id.ts`.
6. Mark `forwardRef` and `createContext` calls with `/* @__PURE__ */` so unused components can be dropped by bundlers.
7. Describe every prop with a `/** … */` comment: it becomes the props table in the docs and the hint in people's editors. A test fails if one is missing.
8. Render the same markup on a server and in a browser. Do not read `window`, `localStorage`, the clock or the screen size while rendering: use `useToday`, `useModKey` and `useMediaQuery`, which wait for hydration, and `useIsoLayoutEffect` instead of `useLayoutEffect`.
9. On touch screens (`@media (pointer: coarse)`) give controls at least 40 px and fields 16 px text. Anything a pointer can press needs 24 px, which a pseudo-element can add without moving the layout.
10. Run `node scripts/gen-index.mjs` after adding files; it regenerates `src/index.ts` and `src/styles/index.css`. Every name in `src/index.ts` is public and stays until the next major version, so list a helper that only components need under `INTERNAL` in that script.
11. Use the words the other components use: see [Names](README.md#names).
12. Add or update the docs page, and a test in `tests/`.

## Before opening a pull request

```bash
npm run typecheck
npm test
npm run build && npm run size
npm run docs:build && npm run check
```

`npm run check` opens the built docs in Chrome. It renders every page on a server and hydrates it in a browser with another language, time zone, theme and screen size; runs axe on every page in light and dark themes; runs the keyboard, pointer and touch interaction checks; and looks for overflow at four sizes, from a 320 px phone to a desktop. It needs Chrome or Chromium installed (`CHROME_PATH` overrides the location).

Text is wider when Inter is missing and a system font takes over, as it is on the CI runner. If you have Inter installed, also run `node scripts/visual-check.mjs --font="DejaVu Sans"` (or another wide font you have, such as Verdana) to see what CI sees.

## Writing

Docs and messages are in plain English: say what a thing does and what happens next. Demo content must be clearly sample data.
