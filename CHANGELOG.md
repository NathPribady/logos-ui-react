# Changelog

## Unreleased

### From 0.x to 1.0

The names are settled: from 1.0 on they change only with a new major version. Where two components used different words for the same thing, one remains. TypeScript points out every place to change.

| Component | Before | Now |
| --- | --- | --- |
| `Dialog`, `Sheet`, `Drawer` | `dismissable` | `dismissible` |
| `Dialog`, `AlertDialog`, `Sheet`, `Drawer`, `ChartFrame`, `BarChart`, `LineChart` | `hideTitle` | `titleHidden` |
| `AlertDialog` | `destructive` | `danger` |
| `Alert` | `variant`, `onClose` | `tone`, `onDismiss` |
| `toast()` | `variant`, type `ToastVariant` | `tone`, type `ToastTone` |
| `Banner`, `SectionHeader` | `action` | `actions` |
| `PageHeader`, `SectionHeader` | `level` | `titleLevel` |
| `Accordion` | `headingLevel` | `titleLevel` |
| `Slider`, `RangeSlider` | `formatValue` | `valueFormat` |
| `NumberInput` | `format` | `valueFormat` |
| `Combobox` | `onInputChange` | `onInputValueChange` |
| `MultiSelect` | `creatable` | `allowCustomValue` |
| `SegmentedBar` | `size` | `thickness` |
| `BarChart` | `barSize` | `maxBarWidth` |
| `BottomNav` | `always` | `alwaysVisible` |
| `Tooltip` | `delay` | `openDelay` |
| `Gallery`, `Lightbox` images | `thumb` | `thumbnail` |
| `MessageList` | `start="end"` | `start="bottom"` |
| Messages | `localeEn`, `localeId` | `messagesEn`, `messagesId` |

In HTML and CSS written by hand, `.lg-alert` and `.lg-toast` take `data-tone` instead of `data-variant`.

### Removed

- Helpers that only the components need are no longer exported, such as `useFocusTrap`, `usePosition`, `useModal`, `niceTicks` and `getMonthGrid`. The hooks that remain are `useLocale`, `useTheme`, `useToday`, `useModKey` and `useMediaQuery`.

### Changed

- The look of the Logos ID sites is the default: the pink of the logo (`--lg-brand: #ed166b`), and corners of 4, 6, 8 and 12 px instead of 6, 10, 12 and 16. Small buttons and fields have the corners of the others. To keep the old ones, set `--lg-radius-sm`, `--lg-radius`, `--lg-radius-lg` and `--lg-radius-xl`.
- Less empty space: sections, footers and empty states take about a quarter less height.
- No italics anywhere: `em`, `i` and `cite` stand upright, emphasis is weight, and comments in code are told apart by colour only.
- `NavBrand` shows a logo as it is; it cut pictures to a circle. Round a square one yourself if you want that.
- `Kbd` is set in the interface typeface. Only code uses a fixed-width one, which the system supplies.

### Fixed

- **WCAG 2.2, checked criterion by criterion.** What takes focus is no longer hidden behind a sticky `Navbar` or a `BottomNav` (2.4.11). `RangeSlider` and `Resizable` work without dragging: a press on the track moves the nearer thumb, and a press on the divider moves it by 10% (2.5.7). Focus is visible on a chosen day in the dark theme and on `VideoEmbed` over any picture, and in high-contrast mode on the divider, the chosen day, a selected tree row and the search field of `Command` (2.4.7). `npm run check:wcag` tests this on every page.
- Large fields are 48 px high like large buttons. They were 52 px, so a search field and its button did not line up.
- `import "@logosid/ui/styles.css"` type-checks with TypeScript 6 without a declaration of your own.

### Added

- `MapAreas`: shapes such as provinces or districts on a `Map`, from GeoJSON geometries, named on hover and pressable.
- `tileUrl={null}` on `Map`: no tiles and no outside requests, with `MapAreas` as the base. The tile credit is left out unless you give one.

## 0.2.0

A rewrite. The library grows from about 40 components to more than 140, and every component now lives in its own module with its own stylesheet.

### Added

- **Dates:** `Calendar`, `RangeCalendar`, `DatePicker` (typeable, locale-aware) and `DateRangePicker` with presets.
- **Maps:** `Map` (tile map with keyboard, pointer and touch control, cooperative gestures by default), `MapMarker` with popups, `MapPoints` and `MapLines` for bulk data, `MapBubbles` for circles sized by a number, and `GeoMap` for choropleths from GeoJSON.
- **Charts:** `BarChart`, `LineChart`, `Sparkline`, `BarList`, `SegmentedBar`, `Legend`, `LegendRamp` and `ChartFrame`, each with a table view of its numbers and keyboard reading.
- **Forms:** `Form` with inline native validation, `Fieldset`, `Select`, `Combobox`, `MultiSelect`, `SearchInput`, `PasswordInput`, `NumberInput`, `InputOTP`, `RangeSlider` with histogram, `FileUpload`, `Rating`, `InputGroup`, `NativeSelect`, and `Questionnaire`, which asks one question at a time.
- **Data display:** `DataTable`, `Item`, `MediaCard`, `DescriptionList`, `Timeline`, `Stepper`, `Tree`, `FacetGroup`, `FacetList`, `Stat`, `Meter`, `ProgressRing`, and `Trace`, a log of what a process did, is doing and has still to do.
- **Overlays:** `AlertDialog`, `Drawer`, `HoverCard`, `InfoTip`, `ContextMenu`, `Menubar`, `Command`, `CommandDialog`.
- **Navigation:** `SidebarLayout`, `TableOfContents`, `BackToTop`, `BottomNav`, `NavDropdown`, `PageHeader`, `SectionHeader`, `Collapsible`, `Details`, `ShowMore`.
- **Content and media:** `Prose`, `Highlight`, `CodeBlock`, `Snippet`, `Citation`, `CopyButton`, `ShareButton`, `Carousel`, `Gallery`, `Lightbox`, `VideoEmbed`, `AudioPlayer`, `Resizable`, `Toolbar`, `Callout`, `Banner`.
- **Conversation:** `MessageList` (a transcript that follows new messages and offers a way back once you scroll up), `Message`, `Bubble`, `Attachment`, `Marker` and `MessageInput`, for help desks, enquiries and comment threads.
- `LocaleProvider` with English and Indonesian messages for every built-in label and announcement.
- `useToday` and `useModKey`, for today's date and the name of the ⌘ or Ctrl key without a hydration mismatch.
- `minWidth` on `Table` and `DataTable`: below it the table scrolls sideways instead of squeezing its columns.
- `stack` on `DataTable`: on phones the header row gives way to a “Sort by” select, and the header's buttons leave the tab order while they are off screen.
- Per-component CSS files under `@logosid/ui/css/*`, next to the all-in-one `styles.css`.
- A documentation site with live examples, generated props tables, keyboard tables, accessibility notes and four worked patterns.
- A description for every prop of every component, shown in the documentation and in editor hints.
- Real-browser checks: server rendering and hydration of every docs page, axe on every page in both themes, keyboard, pointer and touch interaction checks, and overflow checks at four sizes, from a 320 px phone to a desktop.

### Changed

- Every component is a separate ES module, so bundles contain only what is imported.
- `Card` pads itself and spaces its children; `CardMedia` bleeds to the edges. Use `padding="none"` for custom layouts.
- Form control borders, subtle text and status colours were adjusted to meet WCAG contrast on every background token, in both themes.
- Reduced motion removes transitions outright instead of shortening them.
- `Grid` and `Stack` take `gap` in 4 px steps (or any CSS length).
- Server rendering is hydration-safe. Layers (dialogs, menus, popovers, toasts) render nothing on the server, and the stored theme, today's date, the ⌘ or Ctrl key name and the screen size are read after hydration.
- Without a `LocaleProvider`, dates and numbers are formatted as `en` instead of in the browser's language, so a server and a browser always agree. Pass `locale` to follow your visitors.
- On touch screens buttons and fields are 44 px tall, the smaller controls grow to 36 to 44 px, and fields use 16 px text so iOS does not zoom the page. Small links, sort buttons and close buttons answer on at least 24 px everywhere (WCAG 2.5.8).
- Vertical `Tabs` become a horizontal list on phones.
- When a wider system font stands in for Inter on a 320 px screen, the `Navbar` cuts the site name short and `Carousel` dots take a second row, instead of pushing controls off screen.
- `invalid` sets `aria-invalid` on the control in every field (`Select`, `Combobox`, `MultiSelect`, `SearchInput`, `PasswordInput`, `NumberInput`, `InputOTP`, `FileUpload`, `DateRangePicker`), and is no longer lost inside a `Field` that has no error of its own.
- A radio group with nothing chosen no longer draws every option as chosen.
- The package ships type declarations for CommonJS as well as ES modules, and no source maps: 315 kB packed instead of 580 kB.

### Removed

- The Tailwind preset.
- The single `components.css` file (replaced by per-component files and `styles.css`).

## 0.1.0

First release.
