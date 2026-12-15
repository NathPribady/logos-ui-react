import * as React from "react";
import { cx, flag, mergeRefs } from "../utils";
import { useLocale } from "../locale";
import { IconCheck } from "./icons";

export interface DescriptionListProps extends React.HTMLAttributes<HTMLDListElement> {
  /** The pairs of term and description. */
  items: Array<{ term: React.ReactNode; description: React.ReactNode }>;
  /** `stacked` puts each value under its label; `inline` puts them side by side; `grid` flows pairs into columns. */
  layout?: "stacked" | "inline" | "grid";
  /** Draw a rule between the pairs. */
  divided?: boolean;
}

/** Label–value pairs: a record's metadata, key facts, specifications. A real <dl>, so the pairing is announced. */
export function DescriptionList({ items, layout = "stacked", divided, className, ...rest }: DescriptionListProps) {
  return (
    <dl className={cx("lg-dl", className)} data-layout={layout} data-divided={flag(divided)} {...rest}>
      {items.map((it, i) => (
        <div key={i} className="lg-dl__row">
          <dt>{it.term}</dt>
          <dd>{it.description}</dd>
        </div>
      ))}
    </dl>
  );
}

export interface TimelineProps extends React.HTMLAttributes<HTMLOListElement> {
  /** `compact` tightens spacing for long chronologies. */
  density?: "default" | "compact";
}

/** A chronology: events in order down a line. An ordered list, so the sequence is announced. */
export function Timeline({ density = "default", className, ...rest }: TimelineProps) {
  return <ol className={cx("lg-timeline", className)} data-density={density} {...rest} />;
}

export interface TimelineItemProps extends Omit<React.LiHTMLAttributes<HTMLLIElement>, "title"> {
  /** When it happened. Pass `dateTime` too for a machine-readable date. */
  time?: React.ReactNode;
  /** The same moment in machine-readable form, e.g. "1957-03-14". */
  dateTime?: string;
  /** What happened. */
  title: React.ReactNode;
  /** Colour of the marker. Meaning must also be in the text. */
  tone?: "default" | "primary" | "success" | "warning" | "danger";
  /** Replaces the dot. */
  icon?: React.ReactNode;
}

export function TimelineItem({ time, dateTime, title, tone = "default", icon, className, children, ...rest }: TimelineItemProps) {
  return (
    <li className={cx("lg-timeline__item", className)} data-tone={tone} {...rest}>
      <span className="lg-timeline__marker" aria-hidden="true">
        {icon}
      </span>
      <div className="lg-timeline__body">
        {time && (
          <time className="lg-timeline__time" dateTime={dateTime}>
            {time}
          </time>
        )}
        <div className="lg-timeline__title">{title}</div>
        {children && <div className="lg-timeline__desc">{children}</div>}
      </div>
    </li>
  );
}

export interface StepperProps extends React.HTMLAttributes<HTMLOListElement> {
  /** The steps, in order. */
  steps: Array<{ label: React.ReactNode; description?: React.ReactNode }>;
  /** Index of the step in progress, starting at 0. Steps before it are complete. */
  current: number;
  /** `vertical` lists the steps from top to bottom, with room for descriptions. */
  orientation?: "horizontal" | "vertical";
  /** Let people jump back to completed steps. */
  onStepClick?: (index: number) => void;
  /** Accessible name, e.g. "Checkout progress". */
  label: string;
}

/** Shows progress through a short, fixed sequence: a donation flow, a sign-up. Horizontal steppers stack on phones. */
export function Stepper({ steps, current, orientation = "horizontal", onStepClick, label, className, ...rest }: StepperProps) {
  const { t } = useLocale();
  return (
    <ol aria-label={label} className={cx("lg-stepper", className)} data-orientation={orientation} {...rest}>
      {steps.map((s, i) => {
        const state = i < current ? "complete" : i === current ? "current" : "upcoming";
        const inner = (
          <>
            <span className="lg-stepper__marker" aria-hidden="true">
              {state === "complete" ? <IconCheck size={14} strokeWidth={3} /> : i + 1}
            </span>
            <span className="lg-stepper__text">
              <span className="lg-stepper__label">
                {s.label}
                {state === "complete" && <span className="lg-sr-only"> ({t.completed})</span>}
              </span>
              {s.description && <span className="lg-stepper__desc">{s.description}</span>}
            </span>
          </>
        );
        return (
          <li key={i} className="lg-stepper__step" data-state={state} aria-current={state === "current" ? "step" : undefined}>
            {onStepClick && state === "complete" ? (
              <button type="button" className="lg-stepper__btn" onClick={() => onStepClick(i)}>
                {inner}
              </button>
            ) : (
              <span className="lg-stepper__btn">{inner}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export interface ProseProps extends React.HTMLAttributes<HTMLDivElement> {
  /** `lg` for long reads. */
  size?: "md" | "lg";
}

/**
 * Typography for long-form content you do not control tag by tag: articles,
 * encyclopedia entries, rendered Markdown. Styles headings, lists, quotes,
 * figures, tables and footnotes, and keeps lines to a readable length.
 */
export function Prose({ size = "md", className, ...rest }: ProseProps) {
  const root = React.useRef<HTMLDivElement>(null);
  const { ref: outerRef, ...props } = rest as ProseProps & { ref?: React.Ref<HTMLDivElement> };
  // Wide tables and code scroll sideways inside the text. Make those areas a tab stop while they scroll, so
  // they can be read with the arrow keys; the markup may come from Markdown, so it cannot carry this itself.
  React.useEffect(() => {
    const el = root.current;
    if (!el) return;
    const sync = () => {
      for (const box of el.querySelectorAll<HTMLElement>("table, pre")) {
        const scrolls = box.scrollWidth > box.clientWidth + 1;
        if (scrolls && !box.hasAttribute("tabindex")) {
          box.tabIndex = 0;
          box.dataset.lgScroll = "";
        } else if (!scrolls && box.dataset.lgScroll !== undefined) {
          box.removeAttribute("tabindex");
          delete box.dataset.lgScroll;
        }
      }
    };
    sync();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    return () => observer.disconnect();
  });
  return <div ref={mergeRefs(root, outerRef)} className={cx("lg-prose", className)} data-size={size} {...props} />;
}

export interface HighlightProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** The text to search in. */
  text: string;
  /** One or more terms to mark. Matching ignores case. */
  query: string | string[];
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Marks search terms inside a text with <mark>, as in result snippets. */
export function Highlight({ text, query, ...rest }: HighlightProps) {
  const terms = (Array.isArray(query) ? query : query.split(/\s+/)).map((s) => s.trim()).filter(Boolean);
  if (!terms.length) return <span {...rest}>{text}</span>;
  const re = new RegExp(`(${terms.map(escapeRe).join("|")})`, "gi");
  const parts = text.split(re);
  return (
    <span {...rest}>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="lg-mark">
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </span>
  );
}
