# Logos UI

A lightweight and accessible React component library. Designed for Logos ID websites and mobile apps.

**[Documentation and live examples](https://nathpribady.github.io/logos-ui-react/)**

```bash
npm install @logosid/ui
```

```tsx
import "@logosid/ui/styles.css";
import { Button, DatePicker, Field } from "@logosid/ui";

export function Booking() {
  return (
    <div className="lg-app">
      <Field label="Date of visit">
        <DatePicker name="visit" />
      </Field>
      <Button type="submit">Book a seat</Button>
    </div>
  );
}
```

## What is in it

More than 140 components in 56 modules, each documented with live examples, generated props tables, keyboard tables and accessibility notes.

| Area | Components |
| --- | --- |
| Actions | Button, ButtonGroup, Toggle, SegmentedControl, ToggleGroup, Chip, Toolbar, CopyButton, ShareButton |
| Forms | Field, Fieldset, Form, Label, Input, Textarea, InputGroup, NativeSelect, SearchInput, PasswordInput, NumberInput, InputOTP, Checkbox, CheckboxGroup, Radio, RadioGroup, Switch, Select, Combobox, MultiSelect, Slider, RangeSlider, FileUpload, Rating, Questionnaire |
| Dates | Calendar, RangeCalendar, DatePicker, DateRangePicker |
| Data display | Card, Item, ItemGroup, MediaCard, Badge, Avatar, Stat, DescriptionList, Table, DataTable, Timeline, Stepper, Tree, FacetGroup, FacetList, Progress, ProgressRing, Meter, Spinner, Skeleton, Empty, Trace |
| Charts | BarChart, LineChart, Sparkline, BarList, SegmentedBar, Legend, LegendRamp, ChartFrame |
| Maps | Map, MapMarker, MapPoints, MapBubbles, MapLines, GeoMap |
| Feedback | Alert, Callout, Banner, toast and Toaster |
| Overlays | Dialog, AlertDialog, Sheet, Drawer, Popover, Tooltip, InfoTip, HoverCard, Menu, ContextMenu, Menubar, Command, CommandDialog |
| Navigation | Navbar, NavLink, NavDropdown, Footer, BottomNav, SidebarLayout, TableOfContents, BackToTop, Tabs, Accordion, Collapsible, Details, ShowMore, Breadcrumb, Pagination, PageHeader, SectionHeader |
| Content and media | Prose, Highlight, CodeBlock, Snippet, Citation, Carousel, Gallery, Lightbox, VideoEmbed, AudioPlayer, Resizable |
| Conversation | MessageList, Message, Bubble, Attachment, Marker, MessageInput |
| Foundations | Heading, Text, Lead, Link, Kbd, Code, Blockquote, Container, Stack, Grid, Section, Separator, AspectRatio, ScrollArea, icons, ThemeProvider, LocaleProvider |

The documentation also has four worked patterns built only from these components: a search results page, a record page, a map explorer and a dashboard.

## How it is built

**Light.** There are no runtime dependencies besides React. Every component is its own module, so a bundler keeps only what you import. Measured from the build with `npm run size` (minified and gzipped, React excluded):

| You import | JavaScript |
| --- | --- |
| `Button` | 0.5 kB |
| `Dialog` | 4.0 kB |
| `Select` | 5.1 kB |
| `Combobox` | 5.5 kB |
| `DataTable` | 5.8 kB |
| `DatePicker` | 7.2 kB |
| `BarChart` | 5.1 kB |
| `Map`, `MapMarker` | 6.9 kB |
| `GeoMap` | 4.4 kB |
| `MessageList`, `Message`, `Bubble`, `MessageInput` | 3.5 kB |
| Everything | 62.9 kB |

The stylesheet for every component is 24.8 kB gzipped, and each component's styles can be loaded separately. The map and the charts are written from scratch for this library rather than wrapping a map or chart library.

**Accessible.** The target is WCAG 2.2 AA.

- Native elements first; custom widgets follow the WAI-ARIA Authoring Practices (dialog, menu, tabs, combobox, listbox, tree, calendar grid, toolbar, window splitter).
- Everything works from the keyboard, focus is always visible, and overlays trap and return focus.
- Text meets 4.5:1 and control borders, focus rings and chart marks meet 3:1, in light and dark themes. Selected states never rely on colour alone.
- Every pointer target is at least 24 px (WCAG 2.5.8). On touch screens buttons and fields are 44 px tall and the smaller controls grow to 36 to 44 px. Fields use 16 px text there, so iOS does not zoom the page. Reduced motion is honoured.
- Charts come with a table of the same numbers and can be read with the arrow keys. The map is a named, keyboard-operable region whose markers are real buttons, and it does not hijack page scrolling.
- Every label a component shows or announces can be translated. English and Indonesian are included.

Automated checks cannot prove a page accessible, so test your own screens with a keyboard and a screen reader. The [accessibility guide](https://nathpribady.github.io/logos-ui-react/?p=accessibility) says what the components guarantee and what is left to you.

**Responsive.** Layouts work from 320 px wide. Tables stack or scroll inside their own region, dialogs and date pickers adapt to phones, the sidebar becomes a drawer, and the documentation is checked for overflow at four sizes, from a 320 px phone to a desktop.

**One stylesheet for every stack.** Components are styled with class names (`lg-*`) and `data-*`/`aria-*` state attributes, not CSS-in-JS. The same stylesheet and tokens can style server-rendered HTML, which is how the planned Rust components will share this design.

## Styles

Import everything once:

```tsx
import "@logosid/ui/styles.css";
```

Or load the tokens and base styles, then only the components you use:

```tsx
import "@logosid/ui/tokens.css";
import "@logosid/ui/css/base.css";
import "@logosid/ui/css/button.css";
import "@logosid/ui/css/date-picker.css";
```

Put the class `lg-app` on the element that wraps your app. It sets the font, colours and focus ring. The components use Inter when it is available; load it yourself or set `--lg-font-sans`.

## Theming

Every colour, size, radius and shadow is a CSS variable starting with `--lg-`. Override them after the stylesheet:

```css
:root {
  --lg-primary: #0f766e;
  --lg-primary-hover: #115e59;
  --lg-ring: #0f766e;
  --lg-radius: 4px;
}
```

Light and dark themes are built in. Set `data-theme="light"`, `"dark"` or `"auto"` on the root element, or on any element to theme one section. `ThemeProvider` remembers the choice, `ThemeToggle` is a ready-made switch, and `ThemeScript` applies the stored theme before first paint on server-rendered pages.

## Language

```tsx
import { LocaleProvider, messagesId } from "@logosid/ui";

<LocaleProvider locale="id-ID" messages={messagesId}>
  <App />
</LocaleProvider>;
```

`locale` sets date and number formats, the first day of the week and the order in which dates are typed. `messages` may be partial. Without a provider the components speak English and format as `en`, whatever the browser's language, so a server and a browser always agree.

## Names

The same idea has the same name in every component, here and in the [Rust library](https://github.com/NathPribady/logos-ui-rust) (`valueFormat` there is `value_format`):

- `value`, `defaultValue`, `onValueChange` for what a control holds; `open`, `defaultOpen`, `onOpenChange` for what opens. Other states follow the pattern: `selected`, `onSelectedChange`.
- `tone` is the meaning of a colour (success, warning, danger), `variant` the way a component is drawn, `size` its size in steps.
- `actions` holds buttons and links, `titleLevel` sets the heading level, `titleHidden`, `labelHidden` and `captionHidden` keep a text for screen readers only.
- `dismissible` and `onDismiss` for what can be closed for good, `valueFormat` for how a number is written.

From 1.0 on these stay as they are until the next major version: component and prop names, everything exported from `@logosid/ui`, the `--lg-*` variables, and the class of each component (`.lg-card`). The parts inside a component (`.lg-card__title`) and its markup may change in a minor version, so style them through variables and props where you can.

## Server rendering

Every component file starts with `"use client"`, so the components can be imported directly into React Server Components (Next.js App Router). Nothing touches `window` during render.

What the server sends is what the browser renders first, so React never has to throw the markup away. Things only a browser knows are read after hydration: the stored theme, today's date in the visitor's time zone, the name of the ⌘ or Ctrl key, and the screen size. Layers such as dialogs, menus and toasts render nothing on the server. `npm run check:ssr` renders every documentation page in Node, hydrates it in a browser that differs from the server in language, time zone, theme and screen size, and fails on any mismatch. Put `<ThemeScript />` in the document head so the stored theme is applied before first paint.

## Maps

`Map` draws standard web-map tiles and positions markers itself. By default it uses OpenStreetMap's public tile servers, which are meant for light use: for production, pass `tileUrl` and `attribution` for your own tile provider. The attribution must stay visible whichever provider you use. `GeoMap` needs no tiles: it draws regions from GeoJSON you supply.

## Browser support

Current versions of Chrome, Edge, Firefox and Safari (Safari 16.4 or later). The styles use `:has()`, `color-mix()` and logical properties.

## Development

```bash
npm install
npm run dev          # documentation site with live reload
npm run typecheck
npm test             # unit and component tests (Vitest, Testing Library, axe)
npm run build        # dist/: ESM per component, CJS bundle, types, CSS
npm run size         # measured bundle sizes
npm run docs:build
npm run check        # in a real browser: server rendering and hydration of every docs page,
                     # axe on every page in both themes, keyboard, pointer and touch
                     # interaction checks, overflow at four screen sizes from 320 px
```

`npm run check` needs Chrome or Chromium on the machine (set `CHROME_PATH` if it is not in a standard place). See [CONTRIBUTING.md](./CONTRIBUTING.md).

## Credits and licence

MIT licensed. Icons are adapted from [Lucide](https://lucide.dev) (ISC). The documentation's demo map uses OpenStreetMap tiles and Natural Earth country shapes; all demo records are sample data.
