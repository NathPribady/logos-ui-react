import * as React from "react";
import { cx, useControllable } from "../utils";
import { useRovingFocus } from "../hooks";
import { useLocale } from "../locale";
import { cloneTrigger } from "./Dialog";
import { IconChevronDown } from "./icons";

interface AccordionValue {
  open: string[];
  toggle: (v: string) => void;
  id: string;
  headingLevel: 2 | 3 | 4 | 5;
}
const AccordionContext = /* @__PURE__ */ React.createContext<AccordionValue | null>(null);

export interface AccordionProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Let several sections stay open at once. */
  multiple?: boolean;
  /** Open sections (controlled). */
  value?: string[];
  /** Sections open to begin with. */
  defaultValue?: string[];
  /** Called with the open sections when one opens or closes. */
  onValueChange?: (open: string[]) => void;
  /** Heading level of each section title, to fit the page outline. */
  headingLevel?: 2 | 3 | 4 | 5;
}

/** Stacked sections that expand and collapse: FAQs, long forms, filter groups (WAI-ARIA accordion). */
export function Accordion({ multiple, value, defaultValue = [], onValueChange, headingLevel = 3, className, ...rest }: AccordionProps) {
  const [open, set] = useControllable(value, defaultValue, onValueChange);
  const id = React.useId();
  const toggle = React.useCallback(
    (v: string) => set(open.includes(v) ? open.filter((x) => x !== v) : multiple ? [...open, v] : [v]),
    [open, set, multiple],
  );
  const ref = React.useRef<HTMLDivElement>(null);
  const roving = useRovingFocus(ref, ".lg-accordion__trigger", { orientation: "vertical" });
  const ctx = React.useMemo(() => ({ open, toggle, id, headingLevel }), [open, toggle, id, headingLevel]);
  return (
    <AccordionContext.Provider value={ctx}>
      <div ref={ref} className={cx("lg-accordion", className)} onKeyDown={roving} {...rest} />
    </AccordionContext.Provider>
  );
}

export interface AccordionItemProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Identifies the section in `value`. */
  value: string;
  /** The section's heading, which is also the button that opens it. */
  title: React.ReactNode;
  /** The section cannot be opened or closed. */
  disabled?: boolean;
}

export function AccordionItem({ value, title, disabled, className, children, ...rest }: AccordionItemProps) {
  const c = React.useContext(AccordionContext);
  if (!c) throw new Error("AccordionItem must be used inside <Accordion>");
  const expanded = c.open.includes(value);
  const Heading = `h${c.headingLevel}` as "h3";
  const triggerId = `${c.id}-${value}-trigger`;
  const panelId = `${c.id}-${value}-panel`;
  return (
    <div className={cx("lg-accordion__item", className)} {...rest}>
      <Heading className="lg-accordion__heading">
        <button type="button" id={triggerId} className="lg-accordion__trigger" aria-expanded={expanded} aria-controls={panelId} disabled={disabled} onClick={() => c.toggle(value)}>
          <span>{title}</span>
          <IconChevronDown className="lg-accordion__chevron" size={18} />
        </button>
      </Heading>
      <div id={panelId} role="region" aria-labelledby={triggerId} className="lg-accordion__panel" hidden={!expanded}>
        {children}
      </div>
    </div>
  );
}

export interface CollapsibleProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Whether the content is shown (controlled). */
  open?: boolean;
  /** Shown to begin with. */
  defaultOpen?: boolean;
  /** Called when the content is shown or hidden. */
  onOpenChange?: (open: boolean) => void;
  /** The element that toggles the content; it receives aria-expanded and aria-controls. */
  trigger: React.ReactElement<Record<string, unknown>>;
}

/** One region shown or hidden by a button of your choosing. */
export function Collapsible({ open, defaultOpen = false, onOpenChange, trigger, className, children, ...rest }: CollapsibleProps) {
  const [isOpen, set] = useControllable(open, defaultOpen, onOpenChange);
  const id = React.useId();
  return (
    <div className={cx("lg-collapsible", className)} data-open={isOpen} {...rest}>
      {cloneTrigger(trigger, { "aria-expanded": isOpen, "aria-controls": id, onClick: () => set(!isOpen) })}
      <div id={id} className="lg-collapsible__content" hidden={!isOpen}>
        {children}
      </div>
    </div>
  );
}

export interface DetailsProps extends Omit<React.DetailsHTMLAttributes<HTMLDetailsElement>, "title"> {
  /** The always-visible line that toggles the content. */
  summary: React.ReactNode;
}

/** The browser's own <details> disclosure, styled. Works without JavaScript, and its content is found by in-page search. */
export function Details({ summary, className, children, ...rest }: DetailsProps) {
  return (
    <details className={cx("lg-details", className)} {...rest}>
      <summary className="lg-details__summary">
        <IconChevronDown className="lg-details__chevron" size={16} />
        <span>{summary}</span>
      </summary>
      <div className="lg-details__content">{children}</div>
    </details>
  );
}

export interface ShowMoreProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Lines shown while collapsed. */
  lines?: number;
  /** Text of the button while collapsed. Defaults to "Show more". */
  moreLabel?: React.ReactNode;
  /** Text of the button while expanded. Defaults to "Show less". */
  lessLabel?: React.ReactNode;
}

/** Clamps long text to a few lines with a "Show more" button. The full text stays available to screen readers. */
export function ShowMore({ lines = 3, moreLabel, lessLabel, className, children, ...rest }: ShowMoreProps) {
  const { t } = useLocale();
  const [open, setOpen] = React.useState(false);
  const [clamped, setClamped] = React.useState(true);
  const ref = React.useRef<HTMLDivElement>(null);
  const id = React.useId();
  React.useEffect(() => {
    const el = ref.current;
    if (el && !open) setClamped(el.scrollHeight > el.clientHeight + 1);
  }, [children, lines, open]);
  return (
    <div className={cx("lg-showmore", className)} {...rest}>
      <div ref={ref} id={id} className="lg-showmore__content" data-clamped={!open} style={{ "--lg-clamp": lines } as React.CSSProperties}>
        {children}
      </div>
      {(clamped || open) && (
        <button type="button" className="lg-btn" data-variant="link" data-size="sm" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
          {open ? lessLabel ?? t.showLess : moreLabel ?? t.showMore}
        </button>
      )}
    </div>
  );
}
