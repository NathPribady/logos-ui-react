import * as React from "react";
import { cx, flag, fold, isApple, useControllable } from "../utils";
import { useActiveDescendant, useAriaHideOthers, useEscape, useFocusTrap, useHotkey, useScrollLock } from "../hooks";
import { useLocale } from "../locale";
import { IconSearch } from "./icons";
import { Portal } from "./Portal";

export interface CommandItem {
  /** Unique key; defaults to the label. */
  id?: string;
  /** The item's text, and what the search matches. */
  label: string;
  /** A secondary line under the label. */
  description?: string;
  /** Items with the same group are listed under that heading. */
  group?: string;
  /** An icon before the label. */
  icon?: React.ReactNode;
  /** A shortcut hint shown at the trailing edge. */
  shortcut?: string;
  /** Extra search terms. */
  keywords?: string[];
  /** Navigate to this URL when chosen. */
  href?: string;
  /** Called when this item is chosen. */
  onSelect?: () => void;
  /** The item is shown but cannot be chosen. */
  disabled?: boolean;
}

export interface CommandProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  /** Accessible name, e.g. "Search components". */
  label: string;
  /** Everything that can be searched and chosen. */
  items: CommandItem[];
  /** Placeholder of the search field. */
  placeholder?: string;
  /** Shown when nothing matches. Defaults to "No results". */
  emptyText?: React.ReactNode;
  /** The search text (controlled). */
  query?: string;
  /** Called with the search text as it changes. */
  onQueryChange?: (query: string) => void;
  /** Pass false when `items` are already filtered. */
  filter?: boolean;
  /** Called after any item is chosen. */
  onSelect?: (item: CommandItem) => void;
  /** Focus the search field when the palette appears. */
  autoFocus?: boolean;
}

const score = (item: CommandItem, q: string) => {
  const label = fold(item.label);
  if (label.startsWith(q)) return 3;
  if (label.split(/\s+/).some((w) => w.startsWith(q))) return 2;
  if (label.includes(q)) return 1;
  return [item.description ?? "", item.group ?? "", ...(item.keywords ?? [])].some((s) => fold(s).includes(q)) ? 0.5 : 0;
};

/**
 * A search field over a list of actions or destinations: the body of a
 * command palette, also usable inline. Type to filter; arrows move; Enter runs.
 */
export function Command({ label, items, placeholder, emptyText, query, onQueryChange, filter = true, onSelect, autoFocus, className, ...rest }: CommandProps) {
  const { t } = useLocale();
  const [q, setQ] = useControllable(query, "", onQueryChange);
  const id = React.useId();
  const list = React.useRef<HTMLDivElement>(null);
  const nav = useActiveDescendant(list);

  const shown = React.useMemo(() => {
    const folded = fold(q.trim());
    if (!filter || !folded) return items;
    return items
      .map((item, i) => ({ item, i, s: score(item, folded) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s || a.i - b.i)
      .map((x) => x.item);
  }, [items, q, filter]);

  const groups: Array<{ name?: string; items: CommandItem[] }> = [];
  for (const item of shown) {
    const existing = groups.find((g) => g.name === item.group);
    if (existing) existing.items.push(item);
    else groups.push({ name: item.group, items: [item] });
  }
  const order = groups.flatMap((g) => g.items);
  const idOf = (item: CommandItem) => `${id}-${order.indexOf(item)}`;

  // The first match is always ready for Enter.
  React.useEffect(() => {
    const first = list.current?.querySelector<HTMLElement>('[role="option"]:not([aria-disabled="true"])');
    nav.setActiveId(first?.id ?? null);
    if (list.current) list.current.scrollTop = 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, items]);

  const run = (item: CommandItem) => {
    if (item.disabled) return;
    item.onSelect?.();
    onSelect?.(item);
  };

  return (
    <div className={cx("lg-command", className)} {...rest}>
      <div className="lg-command__search">
        <IconSearch size={18} />
        <input
          type="text"
          role="combobox"
          aria-label={label}
          aria-autocomplete="list"
          aria-expanded="true"
          aria-controls={`${id}-list`}
          aria-activedescendant={nav.activeId ?? undefined}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          autoFocus={autoFocus}
          placeholder={placeholder ?? t.search}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (nav.onKeyDown(e)) return;
            if (e.key === "Home" && e.ctrlKey) (e.preventDefault(), nav.move("first"));
            else if (e.key === "End" && e.ctrlKey) (e.preventDefault(), nav.move("last"));
            else if (e.key === "Enter") {
              const el = nav.getActive();
              if (el) {
                e.preventDefault();
                el.click();
              }
            }
          }}
        />
      </div>
      <div ref={list} id={`${id}-list`} role={order.length ? "listbox" : undefined} aria-label={order.length ? label : undefined} className="lg-command__list">
        {groups.map((g, gi) => {
          const rows = g.items.map((item) => {
            const oid = idOf(item);
            const shared = {
              id: oid,
              role: "option",
              "aria-selected": nav.activeId === oid,
              "aria-disabled": item.disabled || undefined,
              "data-active": flag(nav.activeId === oid),
              className: "lg-option",
              onPointerMove: () => !item.disabled && nav.activeId !== oid && nav.setActiveId(oid),
              onMouseDown: (e: React.MouseEvent) => e.preventDefault(),
              onClick: () => run(item),
            };
            const inner = (
              <>
                {item.icon && <span className="lg-option__icon">{item.icon}</span>}
                <span className="lg-option__text">
                  <span className="lg-option__label">{item.label}</span>
                  {item.description && <span className="lg-option__desc">{item.description}</span>}
                </span>
                {item.shortcut && <span className="lg-option__shortcut">{item.shortcut}</span>}
              </>
            );
            return item.href && !item.disabled ? (
              <a key={item.id ?? item.label} href={item.href} tabIndex={-1} {...shared}>
                {inner}
              </a>
            ) : (
              <div key={item.id ?? item.label} {...shared}>
                {inner}
              </div>
            );
          });
          return g.name ? (
            <div key={g.name} role="group" aria-labelledby={`${id}-g${gi}`} className="lg-listbox__group">
              <div id={`${id}-g${gi}`} role="presentation" className="lg-listbox__heading">
                {g.name}
              </div>
              {rows}
            </div>
          ) : (
            <React.Fragment key={`_${gi}`}>{rows}</React.Fragment>
          );
        })}
        {order.length === 0 && (
          <div role="status" className="lg-listbox__empty">
            {emptyText ?? t.noResults}
          </div>
        )}
      </div>
    </div>
  );
}

export interface CommandDialogProps extends CommandProps {
  /** Whether the palette is shown (controlled). */
  open?: boolean;
  /** Shown to begin with. */
  defaultOpen?: boolean;
  /** Called when the palette opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Keyboard shortcut that opens it; `mod` is ⌘ on Apple devices and Ctrl elsewhere. Pass false for none. */
  hotkey?: string | false;
  /** Keep the palette open after a choice. */
  keepOpen?: boolean;
}

/** A command palette: <Command> in a modal, opened with ⌘K / Ctrl+K. */
export function CommandDialog({ open, defaultOpen = false, onOpenChange, hotkey = "mod+k", keepOpen, onSelect, className, ...rest }: CommandDialogProps) {
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  const ref = React.useRef<HTMLDivElement>(null);
  const close = React.useCallback(() => setOpen(false), [setOpen]);
  useHotkey(hotkey || undefined, (e) => {
    e.preventDefault();
    setOpen(!isOpen);
  });
  useEscape(isOpen, close);
  useFocusTrap(isOpen, ref);
  useScrollLock(isOpen);
  useAriaHideOthers(isOpen, ref);
  if (!isOpen) return null;
  return (
    <Portal>
      <div className="lg-overlay" onClick={close} aria-hidden="true" />
      <div ref={ref} role="dialog" aria-modal="true" aria-label={rest.label} tabIndex={-1} className={cx("lg-dialog lg-command-dialog", className)}>
        <Command
          {...rest}
          onSelect={(item) => {
            onSelect?.(item);
            if (!keepOpen) close();
          }}
        />
      </div>
    </Portal>
  );
}

/**
 * The platform's name for the command key: "⌘" or "Ctrl". Call it in event handlers and effects.
 * To print a shortcut in rendered text, use the `useModKey` hook, which is safe on server-rendered pages.
 */
export const modKey = () => (isApple() ? "⌘" : "Ctrl");
