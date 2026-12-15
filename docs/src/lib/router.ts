import * as React from "react";

/**
 * A tiny router for the docs: pages live at ?p=slug, which works on any static
 * host and leaves #anchors free for in-page links. Where the URL cannot be
 * changed (sandboxed previews), the route is kept in memory instead.
 */
let memory: string | null = null;
const listeners = new Set<() => void>();
const read = () => memory ?? new URLSearchParams(window.location.search).get("p") ?? "";

export const href = (slug: string) => (slug ? `?p=${slug}` : "./");

export function navigate(slug: string, hash = "") {
  try {
    window.history.pushState(null, "", (slug ? `?p=${slug}` : window.location.pathname) + hash);
    memory = null;
  } catch {
    memory = slug;
  }
  listeners.forEach((l) => l());
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  window.addEventListener("popstate", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("popstate", cb);
  };
};

export const useRoute = () => React.useSyncExternalStore(subscribe, read, () => "");

/** Turn clicks on internal links (?p=… and ./) into client-side navigation. */
export function useLinkInterception() {
  React.useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!a || a.getAttribute("target") === "_blank") return;
      const raw = a.getAttribute("href") ?? "";
      const m = raw.match(/^\?p=([\w-]+)(#.*)?$/);
      if (!m && raw !== "./") return;
      e.preventDefault();
      navigate(m ? m[1]! : "", m?.[2] ?? "");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
}
