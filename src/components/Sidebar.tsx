import * as React from "react";
import { cx, flag } from "../utils";
import { useMediaQuery } from "../hooks";
import { useLocale } from "../locale";
import { Sheet } from "./Dialog";
import { IconChevronDown, IconPanelLeft } from "./icons";

interface SidebarValue {
  desktop: boolean;
  open: boolean;
  setOpen: (v: boolean) => void;
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
}
const SidebarContext = /* @__PURE__ */ React.createContext<SidebarValue | null>(null);

export interface SidebarLayoutProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The sidebar's content: <SidebarGroup> and <SidebarItem> elements. */
  sidebar: React.ReactNode;
  /** Accessible name of the sidebar navigation. */
  label: string;
  /** Start with the sidebar hidden on wide screens. */
  defaultCollapsed?: boolean;
  /** Sidebar width in px. */
  width?: number;
}

/**
 * A page shell with a navigation sidebar. On wide screens the sidebar sits
 * beside the content and can be collapsed; on narrow screens it becomes a
 * drawer opened by <SidebarTrigger>.
 */
export function SidebarLayout({ sidebar, label, defaultCollapsed = false, width = 264, className, style, children, ...rest }: SidebarLayoutProps) {
  const desktop = useMediaQuery("(min-width: 1024px)", true);
  const [open, setOpen] = React.useState(false);
  const [collapsed, setCollapsed] = React.useState(defaultCollapsed);
  const ctx = React.useMemo(() => ({ desktop, open, setOpen, collapsed, setCollapsed }), [desktop, open, collapsed]);
  React.useEffect(() => {
    if (desktop) setOpen(false);
  }, [desktop]);
  return (
    <SidebarContext.Provider value={ctx}>
      <div className={cx("lg-sidebar-layout", className)} data-collapsed={flag(collapsed)} style={{ ...style, "--lg-sidebar-width": `${width}px` } as React.CSSProperties} {...rest}>
        {desktop ? (
          !collapsed && (
            <div className="lg-sidebar">
              <nav aria-label={label} className="lg-sidebar__nav">
                {sidebar}
              </nav>
            </div>
          )
        ) : (
          <Sheet side="left" open={open} onOpenChange={setOpen} title={label} titleHidden size={width + 40} className="lg-sidebar-sheet">
            <nav aria-label={label} className="lg-sidebar__nav" onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}>
              {sidebar}
            </nav>
          </Sheet>
        )}
        <div className="lg-sidebar-layout__main">{children}</div>
      </div>
    </SidebarContext.Provider>
  );
}

/** The button that shows or hides the sidebar. Place it in your header, inside <SidebarLayout>. */
export function SidebarTrigger({ className, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const ctx = React.useContext(SidebarContext);
  const { t } = useLocale();
  if (!ctx) throw new Error("SidebarTrigger must be used inside <SidebarLayout>");
  const expanded = ctx.desktop ? !ctx.collapsed : ctx.open;
  return (
    <button
      type="button"
      className={cx("lg-btn", className)}
      data-variant="ghost"
      data-size="icon"
      aria-label={t.toggleSidebar}
      aria-expanded={expanded}
      onClick={() => (ctx.desktop ? ctx.setCollapsed(!ctx.collapsed) : ctx.setOpen(true))}
      {...rest}
    >
      <IconPanelLeft size={18} />
    </button>
  );
}

export interface SidebarGroupProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Heading of the group. */
  label?: React.ReactNode;
  /** Let the group fold away. */
  collapsible?: boolean;
  /** With `collapsible`: open to begin with (default). */
  defaultOpen?: boolean;
}

/** A titled set of sidebar links. */
export function SidebarGroup({ label, collapsible, defaultOpen = true, className, children, ...rest }: SidebarGroupProps) {
  const [open, setOpen] = React.useState(defaultOpen);
  const id = React.useId();
  return (
    <div className={cx("lg-sidebar__group", className)} {...rest}>
      {label &&
        (collapsible ? (
          <button type="button" className="lg-sidebar__label" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
            {label}
            <IconChevronDown size={14} />
          </button>
        ) : (
          <div className="lg-sidebar__label" id={`${id}-label`}>
            {label}
          </div>
        ))}
      <ul id={id} hidden={collapsible && !open} aria-labelledby={label && !collapsible ? `${id}-label` : undefined}>
        {children}
      </ul>
    </div>
  );
}

export interface SidebarItemProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** An icon before the label. */
  icon?: React.ReactNode;
  /** Marks the link for the current page. */
  active?: boolean;
  /** A count or tag at the trailing edge. */
  badge?: React.ReactNode;
}

export function SidebarItem({ icon, active, badge, className, children, ...rest }: SidebarItemProps) {
  return (
    <li>
      <a className={cx("lg-sidebar__item", className)} aria-current={active ? "page" : undefined} {...rest}>
        {icon && <span className="lg-sidebar__icon">{icon}</span>}
        <span className="lg-sidebar__text">{children}</span>
        {badge != null && <span className="lg-sidebar__badge">{badge}</span>}
      </a>
    </li>
  );
}

export interface TocItem {
  /** The id of the heading this entry points to. */
  id: string;
  /** The entry's text, usually the heading's. */
  label: React.ReactNode;
  /** Nesting depth, starting at 1. */
  level?: number;
}

export interface TableOfContentsProps extends React.HTMLAttributes<HTMLElement> {
  /** The headings to list, in page order. */
  items: TocItem[];
  /** Heading of the list, and accessible name of the navigation. Defaults to "On this page". */
  label?: string;
  /** Distance from the top of the viewport at which a section counts as current (e.g. the sticky header's height). */
  offset?: number;
}

/** "On this page" links that track the section being read. */
export function TableOfContents({ items, label, offset = 96, className, ...rest }: TableOfContentsProps) {
  const { t } = useLocale();
  const [active, setActive] = React.useState<string | null>(items[0]?.id ?? null);
  React.useEffect(() => {
    let frame = 0;
    const measure = () => {
      let current: string | null = items[0]?.id ?? null;
      for (const it of items) {
        const el = document.getElementById(it.id);
        if (el && el.getBoundingClientRect().top <= offset + 1) current = it.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items, offset]);
  const name = label ?? t.onThisPage;
  return (
    <nav aria-label={name} className={cx("lg-toc", className)} {...rest}>
      <p className="lg-toc__title">{name}</p>
      <ul>
        {items.map((it) => (
          <li key={it.id} data-level={it.level ?? 1}>
            <a href={`#${it.id}`} aria-current={active === it.id ? "location" : undefined}>
              {it.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export interface BackToTopProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Scroll distance in px after which the button appears. */
  threshold?: number;
  /** Id of the element to focus after scrolling, so keyboard users continue from the top. */
  focusId?: string;
}

/** A floating button that appears on long pages and returns to the top. */
export function BackToTop({ threshold = 600, focusId, className, ...rest }: BackToTopProps) {
  const { t } = useLocale();
  const [show, setShow] = React.useState(false);
  React.useEffect(() => {
    const onScroll = () => setShow(window.scrollY > threshold);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);
  if (!show) return null;
  return (
    <button
      type="button"
      className={cx("lg-btn lg-backtotop", className)}
      data-variant="outline"
      data-size="icon"
      aria-label={t.backToTop}
      onClick={() => {
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
        const target = focusId ? document.getElementById(focusId) : null;
        if (target) {
          if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
          target.focus({ preventScroll: true });
        }
      }}
      {...rest}
    >
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
