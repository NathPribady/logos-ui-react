import * as React from "react";
import { getFocusable, isApple, isBrowser, useIsoLayoutEffect, useLatest } from "./utils";

/* ---------- Dismissal ---------- */

/** Run a callback when Escape is pressed. */
export function useEscape(active: boolean, onEscape: () => void) {
  const cb = useLatest(onEscape);
  React.useEffect(() => {
    if (!active) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) {
        e.stopPropagation();
        e.preventDefault();
        cb.current();
      }
    };
    document.addEventListener("keydown", h, true);
    return () => document.removeEventListener("keydown", h, true);
  }, [active, cb]);
}

/** Run a callback when the pointer goes down outside all of the given elements. */
export function useClickOutside(active: boolean, refs: Array<React.RefObject<Element | null>>, onOutside: (e: PointerEvent) => void) {
  const cb = useLatest(onOutside);
  const list = useLatest(refs);
  React.useEffect(() => {
    if (!active) return;
    const h = (e: PointerEvent) => {
      const t = e.target as Node;
      if (list.current.some((r) => r.current && r.current.contains(t))) return;
      cb.current(e);
    };
    document.addEventListener("pointerdown", h, true);
    return () => document.removeEventListener("pointerdown", h, true);
  }, [active, cb, list]);
}

/* ---------- Modal behaviour ---------- */

/**
 * Keep Tab inside a container while it is open, focus into it on open and
 * give focus back on close. Escape and a close button always remain a way out,
 * so this is not a keyboard trap in the WCAG 2.1.2 sense.
 */
export function useFocusTrap(active: boolean, ref: React.RefObject<HTMLElement | null>, initialFocus?: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    if (!active || !ref.current) return;
    const container = ref.current;
    const previouslyFocused = document.activeElement as HTMLElement | null;

    const target = initialFocus?.current ?? getFocusable(container).find((el) => !el.hasAttribute("data-autofocus-skip")) ?? container;
    const raf = requestAnimationFrame(() => target.focus({ preventScroll: true }));

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const items = getFocusable(container);
      if (items.length === 0) {
        e.preventDefault();
        container.focus();
        return;
      }
      const first = items[0]!;
      const last = items[items.length - 1]!;
      const activeEl = document.activeElement;
      if (!container.contains(activeEl)) return;
      if (e.shiftKey && (activeEl === first || activeEl === container)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && activeEl === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
      if (previouslyFocused && previouslyFocused.isConnected) previouslyFocused.focus({ preventScroll: true });
    };
  }, [active, ref, initialFocus]);
}

let scrollLocks = 0;
let scrollRestore: { overflow: string; paddingRight: string } | null = null;

/** Stop the page behind a modal layer from scrolling. Safe to nest. */
export function useScrollLock(active: boolean) {
  useIsoLayoutEffect(() => {
    if (!active || !isBrowser) return;
    if (scrollLocks++ === 0) {
      const { style } = document.body;
      scrollRestore = { overflow: style.overflow, paddingRight: style.paddingRight };
      const gap = window.innerWidth - document.documentElement.clientWidth;
      style.overflow = "hidden";
      if (gap > 0) style.paddingRight = `${gap}px`;
    }
    return () => {
      if (--scrollLocks === 0 && scrollRestore) {
        document.body.style.overflow = scrollRestore.overflow;
        document.body.style.paddingRight = scrollRestore.paddingRight;
        scrollRestore = null;
      }
    };
  }, [active]);
}

/** Hide everything outside `ref` from assistive technology while a modal is open. */
export function useAriaHideOthers(active: boolean, ref: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    if (!active || !ref.current) return;
    const changed: Array<[Element, string | null]> = [];
    let el: HTMLElement | null = ref.current;
    while (el && el !== document.body) {
      const parent: HTMLElement | null = el.parentElement;
      if (!parent) break;
      for (const sib of Array.from(parent.children)) {
        if (sib === el || sib.tagName === "SCRIPT" || sib.tagName === "STYLE" || sib.hasAttribute("data-lg-live")) continue;
        changed.push([sib, sib.getAttribute("aria-hidden")]);
        sib.setAttribute("aria-hidden", "true");
      }
      el = parent;
    }
    return () => {
      for (const [sib, prev] of changed) {
        if (prev === null) sib.removeAttribute("aria-hidden");
        else sib.setAttribute("aria-hidden", prev);
      }
    };
  }, [active, ref]);
}

/* ---------- Positioning ---------- */

export type Side = "top" | "bottom" | "left" | "right";
export type Align = "start" | "center" | "end";
/** Anything with a bounding box: an element, or a point such as the pointer position. */
export type AnchorLike = { getBoundingClientRect(): { top: number; left: number; right: number; bottom: number; width: number; height: number } };

export interface PositionOptions {
  /** Preferred side of the anchor. It flips when there is no room. */
  side?: Side;
  /** How the floating element lines up with the anchor. */
  align?: Align;
  /** Gap between anchor and floating element, in px. */
  offset?: number;
  /** Make the floating element at least as wide as the anchor. */
  matchWidth?: boolean;
}

const HIDDEN: React.CSSProperties = { position: "fixed", top: 0, left: 0, visibility: "hidden" };

/**
 * A small positioning engine: places `floating` beside `anchor`, flips to the
 * other side when there is no room, keeps it inside the viewport, and exposes
 * the free space as --lg-available-height so lists can cap their height.
 */
export function usePosition(
  open: boolean,
  anchor: React.RefObject<AnchorLike | null>,
  floating: React.RefObject<HTMLElement | null>,
  { side = "bottom", align = "start", offset = 6, matchWidth = false }: PositionOptions = {},
) {
  const [state, setState] = React.useState<{ style: React.CSSProperties; side: Side }>({ style: HIDDEN, side });

  const update = React.useCallback(() => {
    const a = anchor.current;
    const f = floating.current;
    if (!a || !f) return;
    const r = a.getBoundingClientRect();
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const vh = window.innerHeight;
    const pad = 8;
    if (matchWidth) f.style.minWidth = `${Math.round(r.width)}px`;
    const fw = f.offsetWidth;
    const fh = f.offsetHeight;

    const room: Record<Side, number> = {
      bottom: vh - r.bottom - offset - pad,
      top: r.top - offset - pad,
      right: vw - r.right - offset - pad,
      left: r.left - offset - pad,
    };
    const opposite: Record<Side, Side> = { bottom: "top", top: "bottom", left: "right", right: "left" };
    const need = side === "top" || side === "bottom" ? fh : fw;
    const s: Side = room[side] >= need || room[side] >= room[opposite[side]] ? side : opposite[side];

    let top: number;
    let left: number;
    if (s === "bottom" || s === "top") {
      top = s === "bottom" ? r.bottom + offset : r.top - offset - fh;
      left = align === "start" ? r.left : align === "end" ? r.right - fw : r.left + r.width / 2 - fw / 2;
    } else {
      left = s === "right" ? r.right + offset : r.left - offset - fw;
      top = align === "start" ? r.top : align === "end" ? r.bottom - fh : r.top + r.height / 2 - fh / 2;
    }
    left = Math.round(Math.max(pad, Math.min(left, vw - fw - pad)));
    top = Math.round(Math.max(pad, Math.min(top, vh - fh - pad)));
    const available = Math.max(120, Math.round(s === "top" || s === "bottom" ? room[s] : vh - pad * 2));

    setState((prev) => {
      const p = prev.style as Record<string, unknown>;
      if (prev.side === s && p.top === top && p.left === left && p["--lg-available-height"] === `${available}px` && p.visibility === "visible") return prev;
      const style = { position: "fixed", top, left, visibility: "visible", "--lg-available-height": `${available}px` } as React.CSSProperties;
      if (matchWidth) style.minWidth = Math.round(r.width);
      return { style, side: s };
    });
  }, [anchor, floating, side, align, offset, matchWidth]);

  useIsoLayoutEffect(() => {
    if (!open) {
      setState((prev) => (prev.style === HIDDEN ? prev : { style: HIDDEN, side }));
      return;
    }
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    if (ro && floating.current) ro.observe(floating.current);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
      ro?.disconnect();
    };
  }, [open, update, floating, side]);

  return { style: state.style, side: state.side, update };
}

/* ---------- Keyboard navigation ---------- */

/** Arrow-key navigation that moves real focus between items (toolbars, tabs, menus). */
export function useRovingFocus(
  ref: React.RefObject<HTMLElement | null>,
  selector: string,
  { orientation = "horizontal", loop = true }: { orientation?: "horizontal" | "vertical" | "both"; loop?: boolean } = {},
) {
  return React.useCallback(
    (e: React.KeyboardEvent) => {
      const root = ref.current;
      if (!root) return;
      const items = Array.from(root.querySelectorAll<HTMLElement>(selector)).filter(
        (i) => !i.hasAttribute("disabled") && i.getAttribute("aria-disabled") !== "true" && !i.closest("[hidden]"),
      );
      if (!items.length) return;
      const idx = items.indexOf(document.activeElement as HTMLElement);
      const vertical = orientation !== "horizontal";
      const horizontal = orientation !== "vertical";
      let to = -1;
      if ((vertical && e.key === "ArrowDown") || (horizontal && e.key === "ArrowRight")) to = idx + 1;
      else if ((vertical && e.key === "ArrowUp") || (horizontal && e.key === "ArrowLeft")) to = idx - 1;
      else if (e.key === "Home") to = 0;
      else if (e.key === "End") to = items.length - 1;
      else return;
      e.preventDefault();
      if (to < 0) to = loop ? items.length - 1 : 0;
      if (to >= items.length) to = loop ? 0 : items.length - 1;
      items[to]?.focus();
    },
    [ref, selector, orientation, loop],
  );
}

const OPTION = '[role="option"]:not([aria-disabled="true"])';

/**
 * "Active descendant" navigation for listboxes: focus stays on the input or
 * trigger while arrow keys move a highlighted option (comboboxes, selects,
 * command palettes).
 */
export function useActiveDescendant(listRef: React.RefObject<HTMLElement | null>, { selector = OPTION, loop = true }: { selector?: string; loop?: boolean } = {}) {
  const [activeId, setActiveId] = React.useState<string | null>(null);

  const items = React.useCallback(() => Array.from(listRef.current?.querySelectorAll<HTMLElement>(selector) ?? []), [listRef, selector]);

  const setActive = React.useCallback((el: HTMLElement | null | undefined, scroll = true) => {
    setActiveId(el?.id ?? null);
    if (el && scroll && typeof el.scrollIntoView === "function") el.scrollIntoView({ block: "nearest" });
  }, []);

  const move = React.useCallback(
    (to: "first" | "last" | "selected" | number) => {
      const list = items();
      if (!list.length) return setActiveId(null);
      if (to === "first") return setActive(list[0]);
      if (to === "last") return setActive(list[list.length - 1]);
      if (to === "selected") return setActive(list.find((i) => i.getAttribute("aria-selected") === "true") ?? list[0]);
      const idx = list.findIndex((i) => i.id === activeId);
      let next = idx + to;
      if (idx === -1) next = to > 0 ? 0 : list.length - 1;
      else if (next < 0) next = loop && Math.abs(to) === 1 ? list.length - 1 : 0;
      else if (next >= list.length) next = loop && Math.abs(to) === 1 ? 0 : list.length - 1;
      setActive(list[next]);
    },
    [items, setActive, activeId, loop],
  );

  /** Handles ArrowUp/Down and PageUp/Down. Returns true when the key was used. */
  const onKeyDown = React.useCallback(
    (e: React.KeyboardEvent) => {
      const step = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : e.key === "PageDown" ? 8 : e.key === "PageUp" ? -8 : 0;
      if (!step) return false;
      e.preventDefault();
      move(step);
      return true;
    },
    [move],
  );

  const getActive = React.useCallback(() => (activeId ? items().find((i) => i.id === activeId) ?? null : null), [activeId, items]);

  return { activeId, setActiveId, setActive, move, onKeyDown, getActive, items };
}

/** Collects quickly typed characters and reports the search string (type-ahead in lists). */
export function useTypeahead(onSearch: (text: string) => void, timeout = 600) {
  const buffer = React.useRef("");
  const timer = React.useRef(0);
  const cb = useLatest(onSearch);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  return React.useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return false;
      if (e.key === " " && !buffer.current) return false;
      buffer.current += e.key.toLowerCase();
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => (buffer.current = ""), timeout);
      cb.current(buffer.current);
      return true;
    },
    [cb, timeout],
  );
}

/**
 * Global keyboard shortcut. Combos look like "mod+k", "shift+/", "escape";
 * `mod` is ⌘ on Apple devices and Ctrl elsewhere. Ignored while typing in a
 * field unless the combo uses a modifier.
 */
export function useHotkey(combo: string | undefined, handler: (e: KeyboardEvent) => void, { enabled = true }: { enabled?: boolean } = {}) {
  const cb = useLatest(handler);
  React.useEffect(() => {
    if (!combo || !enabled) return;
    const parts = combo.toLowerCase().split("+");
    const key = parts[parts.length - 1]!;
    const want = { mod: parts.includes("mod"), shift: parts.includes("shift"), alt: parts.includes("alt"), ctrl: parts.includes("ctrl") };
    const h = (e: KeyboardEvent) => {
      const cmd = isApple() ? e.metaKey : e.ctrlKey;
      if (want.mod ? !cmd : want.ctrl ? !e.ctrlKey : e.metaKey || e.ctrlKey) return;
      if (want.alt !== e.altKey) return;
      // Shift is part of how symbols such as "?" are typed, so only letters and named keys check it.
      if ((key.length > 1 || /[a-z0-9]/.test(key)) && want.shift !== e.shiftKey) return;
      if (e.key.toLowerCase() !== key) return;
      const t = e.target as HTMLElement | null;
      const typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
      if (typing && !want.mod && !want.ctrl && !want.alt) return;
      cb.current(e);
    };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [combo, enabled, cb]);
}

/* ---------- Values that differ between server and browser ---------- */

const never = () => () => {};
const days = new Map<number, Date>();
/** One Date object per calendar day, so the value is stable between renders. */
const day = (y: number, m: number, d: number) => {
  const date = new Date(y, m, d);
  const hit = days.get(date.getTime());
  if (hit) return hit;
  days.set(date.getTime(), date);
  return date;
};
const localToday = () => {
  const now = new Date();
  return day(now.getFullYear(), now.getMonth(), now.getDate());
};
const utcToday = () => {
  const now = new Date();
  return day(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
};

/**
 * Today at midnight. A server and a browser can disagree about the date (they
 * are often in different time zones), so server rendering and hydration both
 * use the UTC date, and the browser's own date takes over right after.
 */
export const useToday = (): Date => React.useSyncExternalStore(never, localToday, utcToday);

/**
 * "⌘" on Apple devices and "Ctrl" elsewhere, for printing shortcuts. Server
 * rendering and hydration use "Ctrl"; the real answer takes over right after.
 */
export const useModKey = (): string => React.useSyncExternalStore(never, () => (isApple() ? "⌘" : "Ctrl"), () => "Ctrl");

/* ---------- Environment ---------- */

/** Subscribe to a CSS media query. `fallback` is used during server rendering. */
export function useMediaQuery(query: string, fallback = false): boolean {
  const subscribe = React.useCallback(
    (notify: () => void) => {
      if (!isBrowser || !window.matchMedia) return () => {};
      const mq = window.matchMedia(query);
      mq.addEventListener("change", notify);
      return () => mq.removeEventListener("change", notify);
    },
    [query],
  );
  return React.useSyncExternalStore(
    subscribe,
    () => (isBrowser && window.matchMedia ? window.matchMedia(query).matches : fallback),
    () => fallback,
  );
}

/** Track an element's content-box size. */
export function useElementSize<T extends HTMLElement>(ref: React.RefObject<T | null>, initial: { width: number; height: number } = { width: 0, height: 0 }) {
  const [size, setSize] = React.useState(initial);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const width = el.clientWidth;
      const height = el.clientHeight;
      setSize((p) => (p.width === width && p.height === height ? p : { width, height }));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

/**
 * True while an element's content is larger than its box, i.e. it scrolls.
 * A scrolling box that holds nothing focusable must itself be a tab stop, or
 * keyboard users cannot reach what is cut off (WCAG 2.1.1).
 */
export function useOverflowing<T extends HTMLElement>(ref: React.RefObject<T | null>, deps: React.DependencyList = []): boolean {
  const [overflowing, setOverflowing] = React.useState(false);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setOverflowing(el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1);
    check();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(check);
    ro.observe(el);
    for (const child of Array.from(el.children)) ro.observe(child);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, ...deps]);
  return overflowing;
}

/** Copy text to the clipboard. Returns [copied, copy]; `copied` resets after `timeout` ms. */
export function useCopy(timeout = 2000): [boolean, (text: string) => Promise<boolean>] {
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef(0);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = React.useCallback(
    async (text: string) => {
      let ok = false;
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch {
        // Clipboard API refused (insecure context, sandbox): fall back to a temporary selection.
        try {
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.setAttribute("readonly", "");
          ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
          document.body.appendChild(ta);
          ta.select();
          ok = document.execCommand("copy");
          ta.remove();
        } catch {
          ok = false;
        }
      }
      if (ok) {
        setCopied(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), timeout);
      }
      return ok;
    },
    [timeout],
  );
  return [copied, copy];
}
