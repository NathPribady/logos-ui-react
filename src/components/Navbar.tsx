import * as React from "react";
import { cx, flag } from "../utils";
import { useClickOutside } from "../hooks";
import { useLocale } from "../locale";
import { IconChevronDown, IconMenu, IconX } from "./icons";

export interface NavbarProps extends React.HTMLAttributes<HTMLElement> {
  /** Logo and site name; usually a <NavBrand>. */
  brand?: React.ReactNode;
  /** Actions at the trailing edge: donate button, theme toggle. */
  end?: React.ReactNode;
  /** Hide `end` on small screens (repeat what matters in `menuEnd`). */
  hideEndOnMobile?: boolean;
  /** Extra content at the bottom of the collapsed menu on small screens. */
  menuEnd?: React.ReactNode;
  /** Accessible name of the navigation landmark. */
  label?: string;
  /** Stick to the top of the viewport while scrolling. */
  sticky?: boolean;
  /** Width below which links collapse behind a menu button: `lg` = 1024px, `md` = 768px. */
  collapseAt?: "md" | "lg";
}

/**
 * The site header. Links sit inline on wide screens and collapse behind a
 * menu button on narrow ones; the button reports its state with aria-expanded
 * and Escape closes the menu.
 */
export function Navbar({ brand, end, hideEndOnMobile, menuEnd, label, sticky = true, collapseAt = "lg", className, children, ...rest }: NavbarProps) {
  const { t } = useLocale();
  const [open, setOpen] = React.useState(false);
  const id = React.useId();
  const toggle = React.useRef<HTMLButtonElement>(null);
  // A header with only a brand and actions needs no menu button.
  const hasMenu = React.Children.count(children) > 0 || !!menuEnd;
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const mq = window.matchMedia(`(min-width: ${collapseAt === "md" ? 768 : 1024}px)`);
    const onMq = () => mq.matches && setOpen(false);
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [open, collapseAt]);
  return (
    <header className={cx("lg-navbar", className)} data-open={flag(open)} data-sticky={flag(sticky)} data-collapse={collapseAt} {...rest}>
      <div className="lg-container lg-navbar__inner">
        {brand}
        {hasMenu ? (
          <nav aria-label={label ?? t.mainNavigation} className="lg-navbar__navwrap">
            <ul id={id} className="lg-navbar__nav" onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}>
              {children}
              {menuEnd && <li className="lg-navbar__menu-end">{menuEnd}</li>}
            </ul>
          </nav>
        ) : (
          <span className="lg-navbar__navwrap" />
        )}
        {end && (
          <div className="lg-navbar__end" data-mobile={hideEndOnMobile ? "hidden" : undefined}>
            {end}
          </div>
        )}
        {hasMenu && (
          <button ref={toggle} type="button" className="lg-btn lg-navbar__toggle" data-variant="ghost" data-size="icon" aria-label={t.menu} aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
            {open ? <IconX size={20} /> : <IconMenu size={20} />}
          </button>
        )}
      </div>
    </header>
  );
}

/**
 * The logo and site name, linking home. When the bar runs out of room (a
 * narrow phone, a wide typeface, a long name) the name is cut short with an
 * ellipsis; the logo and the controls beside it keep their size.
 */
export function NavBrand({ className, children, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className={cx("lg-navbar__brand", className)} {...rest}>
      {React.Children.map(children, (child) => (typeof child === "string" || typeof child === "number" ? <span className="lg-navbar__brand-text">{child}</span> : child))}
    </a>
  );
}

export interface NavLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Marks the link for the current page (aria-current="page"). */
  active?: boolean;
}

/** A top-level link in the Navbar. */
export function NavLink({ active, className, ...rest }: NavLinkProps) {
  return (
    <li>
      <a className={cx("lg-navbar__link", className)} aria-current={active ? "page" : undefined} {...rest} />
    </li>
  );
}

export interface NavDropdownProps {
  /** Text of the button that opens the dropdown. */
  label: React.ReactNode;
  /** Highlight as the current section. */
  active?: boolean;
  /** <NavDropdownLink> elements. */
  children: React.ReactNode;
}

/**
 * A Navbar item that reveals a panel of links. A disclosure button, not an
 * ARIA menu, so the links stay ordinary links: Tab moves through them and
 * Escape closes the panel.
 */
export function NavDropdown({ label, active, children }: NavDropdownProps) {
  const [open, setOpen] = React.useState(false);
  const id = React.useId();
  const ref = React.useRef<HTMLLIElement>(null);
  const btn = React.useRef<HTMLButtonElement>(null);
  const timer = React.useRef(0);
  const canHover = () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (min-width: 1024px)").matches;
  useClickOutside(open, [ref], () => setOpen(false));
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <li
      ref={ref}
      className="lg-navbar__dropdown"
      data-open={flag(open)}
      onMouseEnter={() => {
        window.clearTimeout(timer.current);
        if (canHover()) setOpen(true);
      }}
      onMouseLeave={() => {
        if (canHover()) timer.current = window.setTimeout(() => setOpen(false), 150);
      }}
      onBlur={(e) => {
        if (!ref.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          setOpen(false);
          btn.current?.focus();
        }
      }}
    >
      <button ref={btn} type="button" className="lg-navbar__link" data-active={flag(active)} aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        {label}
        <IconChevronDown size={14} className="lg-navbar__chevron" />
      </button>
      <div id={id} className="lg-navbar__panel" hidden={!open}>
        <ul>{children}</ul>
      </div>
    </li>
  );
}

export interface NavDropdownLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** A line under the link's text. */
  description?: React.ReactNode;
  /** An icon before the text. */
  icon?: React.ReactNode;
}

export function NavDropdownLink({ description, icon, className, children, ...rest }: NavDropdownLinkProps) {
  return (
    <li>
      <a className={cx("lg-navbar__panel-link", className)} {...rest}>
        {icon && <span className="lg-navbar__panel-icon">{icon}</span>}
        <span>
          <span className="lg-navbar__panel-title">{children}</span>
          {description && <span className="lg-navbar__panel-desc">{description}</span>}
        </span>
      </a>
    </li>
  );
}

export interface FooterProps extends React.HTMLAttributes<HTMLElement> {
  /** Logo, name and a line about the site. */
  brand?: React.ReactNode;
  /** The small print: copyright, licence, social links. */
  bottom?: React.ReactNode;
}

/** The site footer: a brand block, columns of links, and a bottom line. */
export function Footer({ brand, bottom, className, children, ...rest }: FooterProps) {
  return (
    <footer className={cx("lg-footer", className)} {...rest}>
      <div className="lg-container">
        <div className="lg-footer__top">
          {brand && <div className="lg-footer__brand">{brand}</div>}
          {children && <div className="lg-footer__columns">{children}</div>}
        </div>
        {bottom && <div className="lg-footer__bottom">{bottom}</div>}
      </div>
    </footer>
  );
}

export interface FooterColumnProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Heading of the column. */
  title: React.ReactNode;
}

/** A titled list of links inside <Footer>. Children are <FooterLink> elements. */
export function FooterColumn({ title, className, children, ...rest }: FooterColumnProps) {
  const id = React.useId();
  return (
    <nav aria-labelledby={id} className={cx("lg-footer__column", className)} {...rest}>
      <h2 id={id} className="lg-footer__title">
        {title}
      </h2>
      <ul>{children}</ul>
    </nav>
  );
}

export function FooterLink({ className, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <li>
      <a className={cx("lg-footer__link", className)} {...rest} />
    </li>
  );
}

export interface BottomNavItem {
  /** Text under the icon. Keep it to one word. */
  label: string;
  /** The icon. */
  icon: React.ReactNode;
  /** Makes the item a link. */
  href?: string;
  /** Called when the item is pressed. */
  onSelect?: () => void;
  /** Marks the item for the current page. */
  active?: boolean;
  /** A small count or dot on the icon. */
  badge?: React.ReactNode;
}

export interface BottomNavProps extends React.HTMLAttributes<HTMLElement> {
  /** Accessible name of the landmark. */
  label: string;
  /** Three to five destinations. */
  items: BottomNavItem[];
  /** Show on every screen size instead of phones only. */
  alwaysVisible?: boolean;
}

/**
 * The tab bar at the bottom of a mobile app: three to five top-level
 * destinations within thumb reach. It respects the device's safe area. Add
 * bottom padding of var(--lg-bottom-nav-height) to the page so nothing hides
 * behind it.
 */
export function BottomNav({ label, items, alwaysVisible, className, ...rest }: BottomNavProps) {
  return (
    <nav aria-label={label} className={cx("lg-bottomnav", className)} data-always={flag(alwaysVisible)} {...rest}>
      <ul>
        {items.map((it) => {
          const inner = (
            <>
              <span className="lg-bottomnav__icon">
                {it.icon}
                {it.badge != null && <span className="lg-bottomnav__badge">{it.badge}</span>}
              </span>
              <span className="lg-bottomnav__label">{it.label}</span>
            </>
          );
          return (
            <li key={it.label}>
              {it.href ? (
                <a href={it.href} className="lg-bottomnav__item" aria-current={it.active ? "page" : undefined} onClick={it.onSelect}>
                  {inner}
                </a>
              ) : (
                <button type="button" className="lg-bottomnav__item" aria-current={it.active ? "page" : undefined} onClick={it.onSelect}>
                  {inner}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
