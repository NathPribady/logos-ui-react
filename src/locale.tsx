import * as React from "react";

/**
 * Every string the components can show or announce by themselves. Pass your
 * own (or the bundled Indonesian set, `messagesId`) to <LocaleProvider>.
 */
export interface Messages {
  close: string;
  dismiss: string;
  loading: string;
  clear: string;
  search: string;
  noResults: string;
  required: string;
  optional: string;
  more: string;
  moreInfo: string;
  previous: string;
  next: string;
  // Navigation
  mainNavigation: string;
  menu: string;
  skipToContent: string;
  breadcrumb: string;
  pagination: string;
  previousPage: string;
  nextPage: string;
  page: (n: number) => string;
  backToTop: string;
  toggleSidebar: string;
  onThisPage: string;
  // Dates
  chooseDate: string;
  chooseDateRange: string;
  previousMonth: string;
  nextMonth: string;
  month: string;
  year: string;
  today: string;
  startDate: string;
  endDate: string;
  invalidDate: string;
  // Selection
  select: string;
  selectedCount: (n: number) => string;
  remove: (label: string) => string;
  create: (label: string) => string;
  // Inputs
  showPassword: string;
  hidePassword: string;
  increase: string;
  decrease: string;
  minimum: string;
  maximum: string;
  rating: (value: number, max: number) => string;
  stars: (n: number) => string;
  // Files
  uploadPrompt: string;
  uploadBrowse: string;
  removeFile: (name: string) => string;
  fileTooLarge: (name: string, limit: string) => string;
  fileTypeNotAllowed: (name: string) => string;
  // Copy and share
  copy: string;
  copied: string;
  share: string;
  copyLink: string;
  linkCopied: string;
  // Disclosure
  showMore: string;
  showLess: string;
  showAll: (n: number) => string;
  // Theme
  toggleTheme: string;
  lightTheme: string;
  darkTheme: string;
  systemTheme: string;
  // Carousel, gallery and media
  previousSlide: string;
  nextSlide: string;
  slideOf: (n: number, total: number) => string;
  goToSlide: (n: number) => string;
  imageOf: (n: number, total: number) => string;
  openImage: (label: string) => string;
  play: string;
  pause: string;
  mute: string;
  unmute: string;
  seek: string;
  playVideo: (title: string) => string;
  // Map
  map: string;
  zoomIn: string;
  zoomOut: string;
  resetView: string;
  mapKeyboardHelp: string;
  mapWheelHint: (key: string) => string;
  mapTouchHint: string;
  mapRegionHelp: string;
  // Charts and tables
  viewAsTable: string;
  viewAsChart: string;
  noData: string;
  chartKeyboardHelp: string;
  sortBy: (column: string) => string;
  /** Label of the select that sorts a stacked table on a narrow screen. */
  sortLabel: string;
  sortOriginal: string;
  sortAscending: (column: string) => string;
  sortDescending: (column: string) => string;
  selectAllRows: string;
  selectRow: string;
  rowsSelected: (n: number, total: number) => string;
  rowsPerPage: string;
  rangeOf: (from: number, to: number, total: number) => string;
  // Steps and notifications
  stepOf: (n: number, total: number) => string;
  completed: string;
  notifications: string;
  announcement: string;
  resize: string;
  // Conversations, step logs and questionnaires
  you: string;
  send: string;
  stop: string;
  jumpToLatest: string;
  download: string;
  statusPending: string;
  statusRunning: string;
  statusDone: string;
  statusFailed: string;
  questionOf: (n: number, total: number) => string;
  back: string;
  skip: string;
  finish: string;
  answerRequired: string;
  // Form validation (native constraint validation, in your language)
  validation: {
    valueMissing: string;
    typeMismatch: string;
    patternMismatch: string;
    tooShort: (min: number) => string;
    tooLong: (max: number) => string;
    rangeUnderflow: (min: string) => string;
    rangeOverflow: (max: string) => string;
    stepMismatch: string;
    badInput: string;
  };
}

export const messagesEn: Messages = {
  close: "Close",
  dismiss: "Dismiss",
  loading: "Loading",
  clear: "Clear",
  search: "Search",
  noResults: "No results",
  required: "required",
  optional: "optional",
  more: "More",
  moreInfo: "More information",
  previous: "Previous",
  next: "Next",
  mainNavigation: "Main",
  menu: "Menu",
  skipToContent: "Skip to content",
  breadcrumb: "Breadcrumb",
  pagination: "Pagination",
  previousPage: "Previous page",
  nextPage: "Next page",
  page: (n) => `Page ${n}`,
  backToTop: "Back to top",
  toggleSidebar: "Toggle sidebar",
  onThisPage: "On this page",
  chooseDate: "Choose date",
  chooseDateRange: "Choose date range",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  month: "Month",
  year: "Year",
  today: "Today",
  startDate: "Start date",
  endDate: "End date",
  invalidDate: "Enter a valid date",
  select: "Select…",
  selectedCount: (n) => `${n} selected`,
  remove: (label) => `Remove ${label}`,
  create: (label) => `Add "${label}"`,
  showPassword: "Show password",
  hidePassword: "Hide password",
  increase: "Increase",
  decrease: "Decrease",
  minimum: "Minimum",
  maximum: "Maximum",
  rating: (value, max) => `${value} out of ${max}`,
  stars: (n) => (n === 1 ? "1 star" : `${n} stars`),
  uploadPrompt: "Drag files here, or",
  uploadBrowse: "choose files",
  removeFile: (name) => `Remove ${name}`,
  fileTooLarge: (name, limit) => `${name} is larger than ${limit}`,
  fileTypeNotAllowed: (name) => `${name} is not an accepted file type`,
  copy: "Copy",
  copied: "Copied",
  share: "Share",
  copyLink: "Copy link",
  linkCopied: "Link copied",
  showMore: "Show more",
  showLess: "Show less",
  showAll: (n) => `Show all (${n})`,
  toggleTheme: "Switch between light and dark mode",
  lightTheme: "Light",
  darkTheme: "Dark",
  systemTheme: "System",
  previousSlide: "Previous slide",
  nextSlide: "Next slide",
  slideOf: (n, total) => `${n} of ${total}`,
  goToSlide: (n) => `Go to slide ${n}`,
  imageOf: (n, total) => `Image ${n} of ${total}`,
  openImage: (label) => `Open image: ${label}`,
  play: "Play",
  pause: "Pause",
  mute: "Mute",
  unmute: "Unmute",
  seek: "Seek",
  playVideo: (title) => `Play video: ${title}`,
  map: "Map",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  resetView: "Reset view",
  mapKeyboardHelp: "Use the arrow keys to move the map, plus and minus to zoom, and zero to reset the view.",
  mapWheelHint: (key) => `Hold ${key} and scroll to zoom the map`,
  mapTouchHint: "Use two fingers to move the map",
  mapRegionHelp: "Use the arrow keys to move between regions.",
  viewAsTable: "View as table",
  viewAsChart: "View as chart",
  noData: "No data",
  chartKeyboardHelp: "Use the left and right arrow keys to read the values.",
  sortBy: (column) => `Sort by ${column}`,
  sortLabel: "Sort by",
  sortOriginal: "Original order",
  sortAscending: (column) => `${column}, ascending`,
  sortDescending: (column) => `${column}, descending`,
  selectAllRows: "Select all rows",
  selectRow: "Select row",
  rowsSelected: (n, total) => `${n} of ${total} selected`,
  rowsPerPage: "Rows per page",
  rangeOf: (from, to, total) => `${from}–${to} of ${total}`,
  stepOf: (n, total) => `Step ${n} of ${total}`,
  completed: "Completed",
  notifications: "Notifications",
  announcement: "Announcement",
  resize: "Resize",
  you: "You",
  send: "Send",
  stop: "Stop",
  jumpToLatest: "Jump to latest",
  download: "Download",
  statusPending: "Waiting",
  statusRunning: "In progress",
  statusDone: "Done",
  statusFailed: "Failed",
  questionOf: (n, total) => `Question ${n} of ${total}`,
  back: "Back",
  skip: "Skip",
  finish: "Finish",
  answerRequired: "Choose or write an answer to continue",
  validation: {
    valueMissing: "Fill in this field",
    typeMismatch: "Enter a value in the right format",
    patternMismatch: "Match the requested format",
    tooShort: (min) => `Use at least ${min} characters`,
    tooLong: (max) => `Use at most ${max} characters`,
    rangeUnderflow: (min) => `Enter ${min} or more`,
    rangeOverflow: (max) => `Enter ${max} or less`,
    stepMismatch: "Enter a valid value",
    badInput: "Enter a valid value",
  },
};

interface LocaleValue {
  locale: string;
  t: Messages;
}
const LocaleContext = /* @__PURE__ */ React.createContext<LocaleValue>({ locale: "en", t: messagesEn });

export interface LocaleProviderProps {
  /**
   * BCP 47 tag used for dates and numbers, e.g. "id-ID". Defaults to "en", so a server and a browser
   * always format alike. To follow each visitor's own language in a client-only app, pass navigator.language.
   */
  locale?: string;
  /** Strings for built-in labels. Partial sets fall back to English. */
  messages?: Partial<Messages>;
  /** The part of your app that uses this locale. */
  children: React.ReactNode;
}

/**
 * Sets the language of everything the components say by themselves (close
 * buttons, month names, validation messages…).
 *
 *   import { LocaleProvider, messagesId } from "@logosid/ui";
 *   <LocaleProvider locale="id-ID" messages={messagesId}>…</LocaleProvider>
 */
export function LocaleProvider({ locale, messages, children }: LocaleProviderProps) {
  const inherited = React.useContext(LocaleContext).locale;
  const value = React.useMemo<LocaleValue>(
    () => ({ locale: locale ?? inherited, t: messages ? { ...messagesEn, ...messages, validation: { ...messagesEn.validation, ...messages.validation } } : messagesEn }),
    [locale, inherited, messages],
  );
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

/** Read the current locale tag and message set. */
export const useLocale = () => React.useContext(LocaleContext);
