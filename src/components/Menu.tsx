import * as React from "react";
import { cx, flag, useControllable } from "../utils";
import { useClickOutside, useEscape, usePosition, useRovingFocus, useTypeahead, type Align, type AnchorLike, type Side } from "../hooks";
import { cloneTrigger } from "./Dialog";
import { IconCheck, IconChevronDown } from "./icons";
import { Portal } from "./Portal";

type Trigger = React.ReactElement<Record<string, unknown>>;
const ITEM = '[role^="menuitem"]';

const MenuContext = /* @__PURE__ */ React.createContext<{ close: (restoreFocus?: boolean) => void }>({ close: () => {} });

interface PanelProps {
  id: string;
  label?: string;
  anchor: React.RefObject<AnchorLike | null>;
  /** Elements that should not count as "outside" for click-away. */
  inside?: React.RefObject<Element | null>;
  side?: Side;
  align?: Align;
  focus?: "first" | "last";
  onClose: (restoreFocus: boolean) => void;
  /** Left/right arrow handler, used by Menubar to hop between menus. */
  onNavigate?: (dir: 1 | -1) => void;
  className?: string;
  children: React.ReactNode;
}

/** The floating list itself: positioning, focus, arrow keys, type-ahead, dismissal. */
function MenuPanel({ id, label, anchor, inside, side = "bottom", align = "start", focus = "first", onClose, onNavigate, className, children }: PanelProps) {
  const list = React.useRef<HTMLDivElement>(null);
  const { style } = usePosition(true, anchor, list, { side, align, offset: 4 });
  const roving = useRovingFocus(list, `${ITEM}:not([aria-disabled="true"])`, { orientation: "vertical" });
  const typeahead = useTypeahead((text) => {
    const items = Array.from(list.current?.querySelectorAll<HTMLElement>(`${ITEM}:not([aria-disabled="true"])`) ?? []);
    items.find((i) => i.textContent?.trim().toLowerCase().startsWith(text))?.focus();
  });
  useEscape(true, () => onClose(true));
  const fallback = React.useRef<Element | null>(null);
  useClickOutside(true, [list, inside ?? fallback], () => onClose(false));

  React.useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const items = list.current?.querySelectorAll<HTMLElement>(`${ITEM}:not([aria-disabled="true"])`);
      const target = items?.length ? items[focus === "last" ? items.length - 1 : 0] : list.current;
      target?.focus();
    });
    return () => cancelAnimationFrame(raf);
  }, [focus]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    roving(e);
    if (e.key === "Tab") {
      e.preventDefault();
      onClose(true);
    } else if (onNavigate && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      e.preventDefault();
      onNavigate(e.key === "ArrowRight" ? 1 : -1);
    } else if (!e.defaultPrevented) typeahead(e);
  };

  return (
    <Portal>
      <div ref={list} id={id} role="menu" aria-label={label} tabIndex={-1} className={cx("lg-menu", className)} style={style} onKeyDown={onKeyDown}>
        {children}
      </div>
    </Portal>
  );
}

export interface MenuProps {
  /** The button that opens the menu. */
  trigger: Trigger;
  /** Side of the trigger the menu opens on. It flips when there is no room. */
  side?: Side;
  /** How the menu lines up with the trigger. */
  align?: Align;
  /** Accessible name; defaults to the trigger's text. */
  label?: string;
  /** Whether the menu is shown (controlled). */
  open?: boolean;
  /** Shown to begin with. */
  defaultOpen?: boolean;
  /** Called when the menu opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Class for the menu panel. */
  className?: string;
  /** MenuItem, MenuCheckboxItem, MenuRadioGroup, MenuLabel and MenuSeparator elements. */
  children: React.ReactNode;
}

/**
 * A dropdown list of actions (WAI-ARIA menu button pattern). Arrow keys move,
 * typing jumps to a matching item, Enter activates, Escape closes and returns
 * focus to the button.
 */
export function Menu({ trigger, side = "bottom", align = "start", label, open, defaultOpen = false, onOpenChange, className, children }: MenuProps) {
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  const [focus, setFocus] = React.useState<"first" | "last">("first");
  const anchor = React.useRef<HTMLElement>(null);
  const id = React.useId();
  const close = React.useCallback(
    (restoreFocus = true) => {
      setOpen(false);
      if (restoreFocus) anchor.current?.focus();
    },
    [setOpen],
  );
  const ctx = React.useMemo(() => ({ close }), [close]);
  return (
    <>
      {cloneTrigger(
        trigger,
        {
          "aria-haspopup": "menu",
          "aria-expanded": isOpen,
          "aria-controls": isOpen ? id : undefined,
          onClick: () => {
            setFocus("first");
            setOpen(!isOpen);
          },
          onKeyDown: (e: React.KeyboardEvent) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              setFocus(e.key === "ArrowUp" ? "last" : "first");
              setOpen(true);
            }
          },
        },
        anchor,
      )}
      {isOpen && (
        <MenuContext.Provider value={ctx}>
          <MenuPanel id={id} label={label} anchor={anchor} inside={anchor} side={side} align={align} focus={focus} onClose={close} className={className}>
            {children}
          </MenuPanel>
        </MenuContext.Provider>
      )}
    </>
  );
}

export interface MenuItemProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onSelect"> {
  /** An icon before the label. */
  icon?: React.ReactNode;
  /** A keyboard shortcut shown at the trailing edge (display only). */
  shortcut?: string;
  /** For destructive actions. */
  danger?: boolean;
  /** Render as a link. */
  href?: string;
  /** With `href`: where the link opens, e.g. "_blank". */
  target?: string;
  /** With `href`: the link's rel attribute. */
  rel?: string;
  /** Called when the item is chosen, by click, Enter or Space. */
  onSelect?: () => void;
  /** Keep the menu open after selecting. */
  keepOpen?: boolean;
}

const focusOnMove = (e: React.PointerEvent<HTMLElement>) => {
  if (e.currentTarget.getAttribute("aria-disabled") !== "true" && document.activeElement !== e.currentTarget) e.currentTarget.focus();
};

/** One action in a Menu, ContextMenu or Menubar. */
export function MenuItem({ icon, shortcut, danger, href, target, rel, onSelect, keepOpen, disabled, className, children, onClick, ...rest }: MenuItemProps) {
  const { close } = React.useContext(MenuContext);
  const handle = (e: React.MouseEvent<HTMLElement>) => {
    if (disabled) return e.preventDefault();
    (onClick as ((e: React.MouseEvent<HTMLElement>) => void) | undefined)?.(e);
    onSelect?.();
    if (!keepOpen) close(!href);
  };
  const shared = {
    role: "menuitem",
    tabIndex: -1,
    className: cx("lg-menu__item", className),
    "data-danger": flag(danger),
    "aria-disabled": disabled || undefined,
    onClick: handle,
    onPointerMove: focusOnMove,
  };
  const inner = (
    <>
      {icon && <span className="lg-menu__icon">{icon}</span>}
      <span className="lg-menu__text">{children}</span>
      {shortcut && <span className="lg-menu__shortcut">{shortcut}</span>}
    </>
  );
  if (href && !disabled)
    return (
      <a href={href} target={target} rel={rel ?? (target === "_blank" ? "noopener noreferrer" : undefined)} {...shared}>
        {inner}
      </a>
    );
  return (
    <button type="button" {...shared} {...rest}>
      {inner}
    </button>
  );
}

export interface MenuCheckboxItemProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  /** Whether the item is ticked. */
  checked: boolean;
  /** Called with the new state when the item is toggled. */
  onCheckedChange: (checked: boolean) => void;
}

/** A menu item that toggles an option on or off. The menu stays open so several can be changed. */
export function MenuCheckboxItem({ checked, onCheckedChange, disabled, className, children, ...rest }: MenuCheckboxItemProps) {
  return (
    <button
      type="button"
      role="menuitemcheckbox"
      aria-checked={checked}
      aria-disabled={disabled || undefined}
      tabIndex={-1}
      className={cx("lg-menu__item", className)}
      onClick={() => !disabled && onCheckedChange(!checked)}
      onPointerMove={focusOnMove}
      {...rest}
    >
      <span className="lg-menu__icon">{checked && <IconCheck />}</span>
      <span className="lg-menu__text">{children}</span>
    </button>
  );
}

const RadioContext = /* @__PURE__ */ React.createContext<{ value: string; set: (v: string) => void } | null>(null);

export interface MenuRadioGroupProps {
  /** Heading above the options, and the group's accessible name. */
  label?: string;
  /** Value of the chosen item. */
  value: string;
  /** Called with the item's value when one is chosen. */
  onValueChange: (value: string) => void;
  /** MenuRadioItem elements. */
  children: React.ReactNode;
}

/** A set of mutually exclusive menu items, such as a sort order. */
export function MenuRadioGroup({ label, value, onValueChange, children }: MenuRadioGroupProps) {
  const ctx = React.useMemo(() => ({ value, set: onValueChange }), [value, onValueChange]);
  return (
    <RadioContext.Provider value={ctx}>
      <div role="group" aria-label={label}>
        {label && <MenuLabel>{label}</MenuLabel>}
        {children}
      </div>
    </RadioContext.Provider>
  );
}

export interface MenuRadioItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** What the group reports when this item is chosen. */
  value: string;
}

export function MenuRadioItem({ value, disabled, className, children, ...rest }: MenuRadioItemProps) {
  const group = React.useContext(RadioContext);
  const { close } = React.useContext(MenuContext);
  const checked = group?.value === value;
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={checked}
      aria-disabled={disabled || undefined}
      tabIndex={-1}
      className={cx("lg-menu__item", className)}
      onClick={() => {
        if (disabled) return;
        group?.set(value);
        close();
      }}
      onPointerMove={focusOnMove}
      {...rest}
    >
      <span className="lg-menu__icon">{checked && <span className="lg-menu__dot" />}</span>
      <span className="lg-menu__text">{children}</span>
    </button>
  );
}

/** A non-interactive heading for a group of items. */
export function MenuLabel({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cx("lg-menu__label", className)} {...rest} />;
}

export function MenuSeparator() {
  return <div role="separator" className="lg-menu__separator" />;
}

export interface ContextMenuProps {
  /** The area that responds to right-click, long-press, or the Menu key / Shift+F10. */
  children: Trigger;
  /** The menu's items. */
  menu: React.ReactNode;
  /** Accessible name of the menu. */
  label?: string;
  /** Leave the browser's own context menu in place. */
  disabled?: boolean;
}

/**
 * A menu opened by right-click or long-press on an area. A shortcut only:
 * every action in it must also be reachable another way, because not everyone
 * can right-click (WCAG 2.1.1).
 */
export function ContextMenu({ children, menu, label, disabled }: ContextMenuProps) {
  const [open, setOpen] = React.useState(false);
  const target = React.useRef<HTMLElement>(null);
  const anchor = React.useRef<AnchorLike | null>(null);
  const press = React.useRef(0);
  const id = React.useId();

  const openAt = (x: number, y: number) => {
    anchor.current = { getBoundingClientRect: () => ({ top: y, bottom: y, left: x, right: x, width: 0, height: 0 }) };
    setOpen(true);
  };
  const close = React.useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) target.current?.focus?.();
  }, []);
  const ctx = React.useMemo(() => ({ close }), [close]);
  React.useEffect(() => () => window.clearTimeout(press.current), []);

  if (disabled) return children;
  return (
    <>
      {cloneTrigger(
        children,
        {
          onContextMenu: (e: React.MouseEvent<HTMLElement>) => {
            e.preventDefault();
            window.clearTimeout(press.current);
            if (e.clientX === 0 && e.clientY === 0) {
              // Opened from the keyboard: anchor to the element instead of the pointer.
              const r = e.currentTarget.getBoundingClientRect();
              openAt(r.left + Math.min(r.width / 2, 24), r.top + Math.min(r.height / 2, 24));
            } else openAt(e.clientX, e.clientY);
          },
          // iOS Safari has no contextmenu event, so a long press stands in for it.
          onTouchStart: (e: React.TouchEvent<HTMLElement>) => {
            const t = e.touches[0];
            if (!t || e.touches.length > 1) return;
            const { clientX, clientY } = t;
            window.clearTimeout(press.current);
            press.current = window.setTimeout(() => openAt(clientX, clientY), 550);
          },
          onTouchMove: () => window.clearTimeout(press.current),
          onTouchEnd: () => window.clearTimeout(press.current),
        },
        target,
      )}
      {open && (
        <MenuContext.Provider value={ctx}>
          <MenuPanel id={id} label={label} anchor={anchor} onClose={close}>
            {menu}
          </MenuPanel>
        </MenuContext.Provider>
      )}
    </>
  );
}

interface MenubarValue {
  openId: string | null;
  setOpenId: (id: string | null) => void;
  tabStop: string | null;
  setTabStop: (id: string) => void;
  bar: React.RefObject<HTMLDivElement | null>;
}
const MenubarContext = /* @__PURE__ */ React.createContext<MenubarValue | null>(null);

export interface MenubarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Accessible name, e.g. "Document". */
  label: string;
}

/**
 * A row of menus, as in a desktop application (WAI-ARIA menubar). One tab
 * stop; left and right arrows move between menus, down opens one.
 */
export function Menubar({ label, className, children, ...rest }: MenubarProps) {
  const bar = React.useRef<HTMLDivElement>(null);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const [tabStop, setTabStop] = React.useState<string | null>(null);
  const roving = useRovingFocus(bar, "[data-menu-id]:not(:disabled)");
  React.useEffect(() => {
    if (!tabStop) setTabStop(bar.current?.querySelector<HTMLElement>("[data-menu-id]")?.dataset.menuId ?? null);
  }, [tabStop]);
  const value = React.useMemo(() => ({ openId, setOpenId, tabStop, setTabStop, bar }), [openId, tabStop]);
  return (
    <MenubarContext.Provider value={value}>
      <div ref={bar} role="menubar" aria-label={label} className={cx("lg-menubar", className)} onKeyDown={roving} {...rest}>
        {children}
      </div>
    </MenubarContext.Provider>
  );
}

export interface MenubarMenuProps {
  /** The text of the top-level item. */
  label: string;
  /** The item is shown but its menu cannot be opened. */
  disabled?: boolean;
  /** The menu's items, as in `<Menu>`. */
  children: React.ReactNode;
}

/** One top-level menu inside <Menubar>. Children are MenuItem elements. */
export function MenubarMenu({ label, disabled, children }: MenubarMenuProps) {
  const bar = React.useContext(MenubarContext);
  if (!bar) throw new Error("MenubarMenu must be used inside <Menubar>");
  const id = React.useId();
  const btn = React.useRef<HTMLButtonElement>(null);
  const [focus, setFocus] = React.useState<"first" | "last">("first");
  const isOpen = bar.openId === id;

  const navigate = (dir: 1 | -1) => {
    const all = Array.from(bar.bar.current?.querySelectorAll<HTMLElement>("[data-menu-id]:not(:disabled)") ?? []);
    const next = all[(all.indexOf(btn.current!) + dir + all.length) % all.length];
    if (!next) return;
    next.focus();
    bar.setOpenId(next.dataset.menuId ?? null);
  };
  const close = React.useCallback(
    (restoreFocus = true) => {
      bar.setOpenId(null);
      if (restoreFocus) btn.current?.focus();
    },
    [bar],
  );
  const ctx = React.useMemo(() => ({ close }), [close]);

  return (
    <>
      <button
        ref={btn}
        type="button"
        role="menuitem"
        data-menu-id={id}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? `${id}-menu` : undefined}
        disabled={disabled}
        tabIndex={bar.tabStop === id ? 0 : -1}
        className="lg-menubar__item"
        onFocus={() => bar.setTabStop(id)}
        onClick={() => {
          setFocus("first");
          bar.setOpenId(isOpen ? null : id);
        }}
        onMouseEnter={() => bar.openId && !isOpen && bar.setOpenId(id)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setFocus(e.key === "ArrowUp" ? "last" : "first");
            bar.setOpenId(id);
          }
        }}
      >
        {label}
        <IconChevronDown size={14} />
      </button>
      {isOpen && (
        <MenuContext.Provider value={ctx}>
          <MenuPanel id={`${id}-menu`} label={label} anchor={btn} inside={bar.bar} focus={focus} onClose={close} onNavigate={navigate}>
            {children}
          </MenuPanel>
        </MenuContext.Provider>
      )}
    </>
  );
}
