export interface NavPage {
  slug: string;
  title: string;
  /** Extra words the search should match: the components documented on the page. */
  keywords?: string;
}
export interface NavGroup {
  label: string;
  pages: NavPage[];
}

/** Every documentation page, in sidebar order. A page's content lives in pages/<slug>.tsx (the overview is pages/home.tsx). */
export const nav: NavGroup[] = [
  {
    label: "Get started",
    pages: [
      { slug: "", title: "Overview" },
      { slug: "installation", title: "Installation", keywords: "setup npm import css next vite" },
      { slug: "theming", title: "Theming", keywords: "tokens dark mode brand colours variables" },
      { slug: "localization", title: "Localization", keywords: "LocaleProvider i18n Indonesian language translate" },
      { slug: "accessibility", title: "Accessibility", keywords: "WCAG a11y keyboard screen reader contrast" },
    ],
  },
  {
    label: "Foundations",
    pages: [
      { slug: "colors", title: "Colours", keywords: "palette tokens contrast chart" },
      { slug: "typography", title: "Typography", keywords: "Heading Text Lead Link Kbd Code Blockquote" },
      { slug: "layout", title: "Layout", keywords: "Container Stack Grid Section Separator AspectRatio ScrollArea" },
      { slug: "icons", title: "Icons", keywords: "icon svg" },
    ],
  },
  {
    label: "Actions",
    pages: [
      { slug: "button", title: "Button", keywords: "ButtonGroup link loading" },
      { slug: "toggle", title: "Toggle and chips", keywords: "Toggle SegmentedControl ToggleGroup Chip filter pills" },
      { slug: "toolbar", title: "Toolbar", keywords: "Toolbar roving" },
      { slug: "share", title: "Copy and share", keywords: "CopyButton ShareButton clipboard" },
    ],
  },
  {
    label: "Forms",
    pages: [
      { slug: "field", title: "Field and form", keywords: "Field Fieldset Form Label validation error" },
      { slug: "input", title: "Input", keywords: "Input Textarea InputGroup NativeSelect" },
      { slug: "inputs", title: "Search, password, number, code", keywords: "SearchInput PasswordInput NumberInput InputOTP one-time" },
      { slug: "checkbox", title: "Checkbox, radio, switch", keywords: "Checkbox CheckboxGroup Radio RadioGroup Switch" },
      { slug: "select", title: "Select", keywords: "Select listbox dropdown" },
      { slug: "combobox", title: "Combobox", keywords: "Combobox MultiSelect autocomplete tags" },
      { slug: "slider", title: "Slider", keywords: "Slider RangeSlider histogram year range" },
      { slug: "date-picker", title: "Date picker", keywords: "Calendar RangeCalendar DatePicker DateRangePicker" },
      { slug: "file-upload", title: "File upload", keywords: "FileUpload dropzone" },
      { slug: "rating", title: "Rating", keywords: "Rating stars" },
      { slug: "questionnaire", title: "Questionnaire", keywords: "Questionnaire survey onboarding intake wizard multi-step" },
    ],
  },
  {
    label: "Data display",
    pages: [
      { slug: "card", title: "Card", keywords: "Card CardHeader CardTitle" },
      { slug: "item", title: "Item and media card", keywords: "Item ItemGroup MediaCard result list cover" },
      { slug: "badge", title: "Badge and avatar", keywords: "Badge Avatar AvatarGroup tag" },
      { slug: "stat", title: "Stat", keywords: "Stat number tile KPI" },
      { slug: "description-list", title: "Description list", keywords: "DescriptionList metadata key facts" },
      { slug: "table", title: "Table", keywords: "Table TH TD sort stack" },
      { slug: "data-table", title: "Data table", keywords: "DataTable sort search pagination selection" },
      { slug: "timeline", title: "Timeline and stepper", keywords: "Timeline TimelineItem Stepper chronology" },
      { slug: "trace", title: "Step log", keywords: "Trace TraceStep progress log steps status import" },
      { slug: "tree", title: "Tree", keywords: "Tree hierarchy collections" },
      { slug: "facet", title: "Facets", keywords: "FacetGroup FacetList filters sidebar" },
      { slug: "progress", title: "Progress and loading", keywords: "Progress ProgressRing Meter Spinner Skeleton" },
    ],
  },
  {
    label: "Charts and maps",
    pages: [
      { slug: "bar-chart", title: "Bar chart", keywords: "BarChart stacked grouped" },
      { slug: "line-chart", title: "Line chart", keywords: "LineChart area trend" },
      { slug: "mini-charts", title: "Bar list, sparkline, parts of a whole", keywords: "BarList Sparkline SegmentedBar ranking donut" },
      { slug: "chart-frame", title: "Legend and chart frame", keywords: "Legend LegendRamp ChartFrame ChartTooltip" },
      { slug: "map", title: "Map", keywords: "Map MapMarker MapPoints MapBubbles MapLines tiles OpenStreetMap" },
      { slug: "geo-map", title: "Region map", keywords: "GeoMap choropleth GeoJSON" },
    ],
  },
  {
    label: "Feedback",
    pages: [
      { slug: "alert", title: "Alert, callout, banner", keywords: "Alert Callout Banner" },
      { slug: "toast", title: "Toast", keywords: "toast Toaster notification" },
      { slug: "empty", title: "Empty state", keywords: "Empty" },
    ],
  },
  {
    label: "Overlays",
    pages: [
      { slug: "dialog", title: "Dialog", keywords: "Dialog AlertDialog modal confirm" },
      { slug: "sheet", title: "Sheet and drawer", keywords: "Sheet Drawer side panel bottom" },
      { slug: "popover", title: "Popover and tooltip", keywords: "Popover Tooltip HoverCard InfoTip" },
      { slug: "menu", title: "Menu", keywords: "Menu MenuItem ContextMenu Menubar dropdown" },
      { slug: "command", title: "Command palette", keywords: "Command CommandDialog search" },
    ],
  },
  {
    label: "Navigation",
    pages: [
      { slug: "navbar", title: "Navbar and footer", keywords: "Navbar NavLink NavDropdown Footer BottomNav" },
      { slug: "sidebar", title: "Sidebar", keywords: "SidebarLayout SidebarGroup SidebarItem TableOfContents BackToTop" },
      { slug: "tabs", title: "Tabs", keywords: "Tabs TabList Tab TabPanel" },
      { slug: "accordion", title: "Accordion and disclosure", keywords: "Accordion Collapsible Details ShowMore" },
      { slug: "pagination", title: "Breadcrumb and pagination", keywords: "Breadcrumb Pagination" },
      { slug: "page-header", title: "Page header", keywords: "PageHeader SectionHeader" },
    ],
  },
  {
    label: "Content and media",
    pages: [
      { slug: "prose", title: "Prose", keywords: "Prose Highlight article markdown" },
      { slug: "code", title: "Code and citation", keywords: "CodeBlock Snippet Citation" },
      { slug: "carousel", title: "Carousel", keywords: "Carousel slides" },
      { slug: "gallery", title: "Gallery and lightbox", keywords: "Gallery Lightbox images" },
      { slug: "media", title: "Video and audio", keywords: "VideoEmbed AudioPlayer youtube" },
      { slug: "resizable", title: "Resizable panes", keywords: "Resizable splitter" },
      { slug: "chat", title: "Conversation", keywords: "MessageList Message Bubble Attachment Marker MessageInput chat comments thread help desk" },
    ],
  },
  {
    label: "Patterns",
    pages: [
      { slug: "pattern-search", title: "Search results", keywords: "facets results list" },
      { slug: "pattern-record", title: "Record page", keywords: "detail metadata citation" },
      { slug: "pattern-map", title: "Map explorer", keywords: "map filters timeline" },
      { slug: "pattern-dashboard", title: "Dashboard", keywords: "stats charts table" },
    ],
  },
];

export const allPages = nav.flatMap((g) => g.pages.map((p) => ({ ...p, group: g.label })));
