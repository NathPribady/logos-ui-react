import * as React from "react";
import { cx } from "../utils";
import { useMediaQuery } from "../hooks";
import { useLocale } from "../locale";
import { IconMoon, IconSun } from "./icons";

export type Theme = "light" | "dark" | "auto";
interface ThemeValue {
  /** The stored preference. */
  theme: Theme;
  setTheme: (t: Theme) => void;
  /** What is actually showing: "auto" resolved against the system setting. */
  resolved: "light" | "dark";
}
const ThemeContext = /* @__PURE__ */ React.createContext<ThemeValue>({ theme: "auto", setTheme: () => {}, resolved: "light" });

export interface ThemeProviderProps {
  /** The theme until the person chooses one. `auto` follows the device. */
  defaultTheme?: Theme;
  /** localStorage key for the person's choice; null to not remember it. */
  storageKey?: string | null;
  /** Your app. */
  children: React.ReactNode;
}

const isTheme = (v: unknown): v is Theme => v === "light" || v === "dark" || v === "auto";
const listeners = new Set<() => void>();
/** Choices made while storage is off or unavailable, so they last for the visit. */
const session = new Map<string, Theme>();

function readTheme(storageKey: string | null, fallback: Theme): Theme {
  if (storageKey) {
    try {
      const stored = window.localStorage.getItem(storageKey);
      if (isTheme(stored)) return stored;
    } catch {
      /* storage unavailable */
    }
  }
  return session.get(storageKey ?? "") ?? fallback;
}

/**
 * Applies the theme by setting data-theme on <html>, remembers the choice,
 * and follows the system setting in "auto". Theming also works without it:
 * put data-theme="dark" on any element yourself.
 *
 * Safe to render on a server: the first render uses `defaultTheme`, and the
 * stored choice takes over as soon as the page is interactive. Add
 * <ThemeScript> to the head so the right colours are there before that.
 */
export function ThemeProvider({ defaultTheme = "auto", storageKey = "lg-theme", children }: ThemeProviderProps) {
  const subscribe = React.useCallback(
    (notify: () => void) => {
      listeners.add(notify);
      // Another tab changed the choice.
      const onStorage = (e: StorageEvent) => {
        if (e.key === storageKey) notify();
      };
      window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(notify);
        window.removeEventListener("storage", onStorage);
      };
    },
    [storageKey],
  );
  const theme = React.useSyncExternalStore(
    subscribe,
    () => readTheme(storageKey, defaultTheme),
    () => defaultTheme,
  );
  const systemDark = useMediaQuery("(prefers-color-scheme: dark)");
  React.useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);
  const setTheme = React.useCallback(
    (t: Theme) => {
      session.set(storageKey ?? "", t);
      if (storageKey) {
        try {
          window.localStorage.setItem(storageKey, t);
        } catch {
          /* ignore */
        }
      }
      listeners.forEach((notify) => notify());
    },
    [storageKey],
  );
  const resolved = theme === "auto" ? (systemDark ? "dark" : "light") : theme;
  const value = React.useMemo(() => ({ theme, setTheme, resolved }), [theme, setTheme, resolved]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => React.useContext(ThemeContext);

/** An inline script for <head> that applies the stored theme before first paint, avoiding a flash on server-rendered pages. */
export function ThemeScript({ storageKey = "lg-theme", defaultTheme = "auto" }: { storageKey?: string; defaultTheme?: Theme }) {
  const code = `(function(){try{var t=localStorage.getItem(${JSON.stringify(storageKey)})||${JSON.stringify(defaultTheme)};document.documentElement.setAttribute('data-theme',t)}catch(e){}})();`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}

/** A sun/moon button that flips between light and dark. Needs <ThemeProvider>. */
export function ThemeToggle({ className, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { resolved, setTheme } = useTheme();
  const { t } = useLocale();
  return (
    <button type="button" className={cx("lg-btn", className)} data-variant="ghost" data-size="icon" aria-label={t.toggleTheme} onClick={() => setTheme(resolved === "dark" ? "light" : "dark")} {...rest}>
      {resolved === "dark" ? <IconSun size={18} /> : <IconMoon size={18} />}
    </button>
  );
}
