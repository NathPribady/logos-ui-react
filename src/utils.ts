import * as React from "react";

/** Join class names, skipping falsy values. */
export function cx(...parts: Array<string | false | null | undefined | 0>): string {
  let out = "";
  for (const p of parts) if (p) out += (out ? " " : "") + p;
  return out;
}

/** Merge several refs into one callback ref. */
export function mergeRefs<T>(...refs: Array<React.Ref<T> | undefined>): React.RefCallback<T> {
  return (value) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(value);
      else if (ref && typeof ref === "object") (ref as React.MutableRefObject<T | null>).current = value;
    }
  };
}

/** The ref of a React element, across React 18 (element.ref) and 19 (props.ref). */
export function getElementRef<T>(el: React.ReactElement): React.Ref<T> | undefined {
  const props = el.props as { ref?: React.Ref<T> };
  return props.ref ?? (el as unknown as { ref?: React.Ref<T> }).ref;
}

/** Controlled/uncontrolled state in one hook. */
export function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (v: T) => void): [T, (v: T) => void] {
  const [inner, setInner] = React.useState<T>(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? (value as T) : inner;
  const onChangeRef = useLatest(onChange);
  const set = React.useCallback(
    (v: T) => {
      if (!isControlled) setInner(v);
      onChangeRef.current?.(v);
    },
    [isControlled, onChangeRef],
  );
  return [current, set];
}

/** A ref that always holds the latest value, for callbacks used inside effects. */
export function useLatest<T>(value: T): React.MutableRefObject<T> {
  const ref = React.useRef(value);
  ref.current = value;
  return ref;
}

export const isBrowser = typeof window !== "undefined" && typeof document !== "undefined";
export const useIsoLayoutEffect = isBrowser ? React.useLayoutEffect : React.useEffect;

export const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"]),[contenteditable="true"]';

export function getFocusable(root: HTMLElement | null): HTMLElement[] {
  if (!root) return [];
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => !el.hasAttribute("hidden") && el.getAttribute("aria-hidden") !== "true" && !el.closest("[hidden],[inert]"),
  );
}

export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** `true` → "true", anything else → undefined. For data-* attributes. */
export const flag = (on: unknown): "true" | undefined => (on ? "true" : undefined);

/** Lower-case and strip diacritics, for forgiving text matching. */
export const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

/** Turn a size prop (number = px) into a CSS length. */
export const toLength = (v: number | string | undefined) => (typeof v === "number" ? `${v}px` : v);

/** Is this an Apple platform? Used to print ⌘ rather than Ctrl. */
export const isApple = () => isBrowser && /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);

/** Escape a value for use inside a quoted CSS attribute selector. */
export const cssEscape = (value: string) => (isBrowser && typeof window.CSS?.escape === "function" ? window.CSS.escape(value) : value.replace(/["\\\]]/g, "\\$&"));
