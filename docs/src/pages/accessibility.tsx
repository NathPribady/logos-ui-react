import { Code } from "@logosid/ui";
import { definePage } from "../lib/page";

function Guide() {
  return (
    <div className="docs-guide">
      <h2 id="target">The target</h2>
      <p>
        The library is built to meet WCAG 2.2 at level AA. That is a property of whole pages, not of components, so the components carry as much of it as they can and this page says what is left to you.
      </p>
      <h2 id="built-in">What the components do</h2>
      <ul className="docs-list">
        <li>
          <strong>Native elements first.</strong> Buttons are buttons, checkboxes are checkboxes, the slider is a range input. Custom widgets follow the WAI-ARIA Authoring Practices: dialog, menu, tabs, combobox, listbox, tree, calendar grid, toolbar, window splitter.
        </li>
        <li>
          <strong>Keyboard.</strong> Everything that works with a pointer works with the keyboard, focus is always visible as a 2 pixel ring, overlays trap focus and return it, and Escape closes them. Each page lists its keys.
        </li>
        <li>
          <strong>Nothing hidden, nothing to drag.</strong> What takes focus stays clear of a sticky header and a bottom bar (WCAG 2.4.11), and whatever can be dragged also answers a press: sliders, dividers, drawers, carousels and maps (2.5.7).
        </li>
        <li>
          <strong>Contrast.</strong> Text meets 4.5 to 1 and control borders, focus rings and chart marks meet 3 to 1, in light and dark. Selected and current states never rely on colour alone: they add a bar, an underline, a check mark or a fill.
        </li>
        <li>
          <strong>Touch.</strong> On touch screens, buttons, links in menus, tabs and form rows grow to 44 pixels (slider thumbs to 28, above the 24 pixel minimum), and inputs use 16 pixel text so iOS does not zoom the page.
        </li>
        <li>
          <strong>Motion.</strong> Animations are short and stop when the device asks for reduced motion. Nothing moves by itself: the carousel has no autoplay.
        </li>
        <li>
          <strong>Reflow and zoom.</strong> Layouts work from 320 pixels wide and at 200% zoom. Wide tables and code scroll inside their own focusable region instead of the page.
        </li>
        <li>
          <strong>Announcements.</strong> Toasts, result counts, copy confirmations and chart values are sent to screen readers through live regions, in the language you set.
        </li>
        <li>
          <strong>Forced colours.</strong> In Windows high-contrast mode, states that depend on fills get outlines or system colours.
        </li>
      </ul>
      <h2 id="yours">What is left to you</h2>
      <ul className="docs-list">
        <li>Give every field a label (use <Code>Field</Code>), every icon-only button an <Code>aria-label</Code>, and every image a text alternative.</li>
        <li>Use one <Code>h1</Code> per page and keep heading levels in order; components that render headings let you set the level.</li>
        <li>Charts and maps need a title that says what they show, and the same numbers as a table. The chart components include the table view; for <Code>MapPoints</Code> and <Code>GeoMap</Code> you supply it.</li>
        <li>When you override colour tokens, measure the contrast again.</li>
        <li>Write link and button text that makes sense out of context.</li>
      </ul>
      <h2 id="tested">How it is checked</h2>
      <p>
        Every page of this documentation is run through axe-core in a real browser, in light and dark themes, as part of the build, and widgets have keyboard tests. A second check covers what axe cannot see: that every control visibly changes when it takes focus, in high-contrast mode too, that none is hidden, that wider text spacing cuts nothing off, and the contrast of borders, focus rings and chart colours. Automated checks find perhaps a third of real problems, so the patterns were also written against the Authoring Practices and reviewed by hand with a keyboard. No library can promise conformance for your pages: test your own screens with a keyboard and a screen reader.
      </p>
    </div>
  );
}

export default definePage({
  title: "Accessibility",
  summary: "What the library guarantees, what remains your job, and how it is tested.",
  Body: Guide,
});
