import * as React from "react";
import { cx } from "../utils";
import { useLocale } from "../locale";
import { IconX } from "./icons";
import { Portal } from "./Portal";

export type ToastVariant = "default" | "primary" | "success" | "danger" | "warning" | "info";

export interface ToastOptions {
  /** The message. */
  title: React.ReactNode;
  /** A second line of detail. */
  description?: React.ReactNode;
  /** Colour and icon for the kind of message. */
  variant?: ToastVariant;
  /** Milliseconds before it leaves; 0 keeps it until dismissed. Default 5000, or 10000 with an action. */
  duration?: number;
  /** One follow-up action, such as Undo. */
  action?: { label: React.ReactNode; onClick: () => void };
}
interface ToastItem extends ToastOptions {
  id: number;
}

type Listener = (items: ToastItem[]) => void;
let items: ToastItem[] = [];
let seq = 0;
const listeners = new Set<Listener>();
const emit = () => listeners.forEach((l) => l(items));
const normalize = (o: ToastOptions | string): ToastOptions => (typeof o === "string" ? { title: o } : o);

function show(opts: ToastOptions | string): number {
  const id = ++seq;
  items = [...items, { id, ...normalize(opts) }];
  emit();
  return id;
}
function update(id: number, opts: ToastOptions | string) {
  items = items.map((t) => (t.id === id ? { id, ...normalize(opts) } : t));
  emit();
}
function dismiss(id?: number) {
  items = id === undefined ? [] : items.filter((t) => t.id !== id);
  emit();
}
const variant = (v: ToastVariant) => (title: React.ReactNode, description?: React.ReactNode) => show({ title, description, variant: v });

/**
 * Show a brief, non-blocking message. Callable from anywhere, including
 * outside React. Requires one <Toaster /> to be mounted.
 *
 *   toast("Saved");
 *   toast.success("Published", "The entry is now public.");
 *   toast.promise(save(), { loading: "Saving…", success: "Saved", error: "Could not save" });
 */
export const toast = /* @__PURE__ */ Object.assign(show, {
  success: /* @__PURE__ */ variant("success"),
  error: /* @__PURE__ */ variant("danger"),
  warning: /* @__PURE__ */ variant("warning"),
  info: /* @__PURE__ */ variant("info"),
  update,
  dismiss,
  /** Follow a promise: a sticky "loading" toast that turns into success or error. */
  promise<T>(promise: Promise<T>, messages: { loading: React.ReactNode; success: React.ReactNode | ((value: T) => React.ReactNode); error: React.ReactNode | ((reason: unknown) => React.ReactNode) }) {
    const id = show({ title: messages.loading, duration: 0 });
    promise.then(
      (value) => update(id, { title: typeof messages.success === "function" ? messages.success(value) : messages.success, variant: "success" }),
      (reason) => update(id, { title: typeof messages.error === "function" ? messages.error(reason) : messages.error, variant: "danger" }),
    );
    return promise;
  },
});

export interface ToasterProps {
  /** Where toasts appear on wide screens. On phones they span the width. */
  position?: "bottom-right" | "bottom-left" | "bottom-center" | "top-right" | "top-center";
  /** Most toasts shown at once; older ones wait their turn. */
  max?: number;
}

/**
 * Renders the toasts. Mount it once, near the root of the app. Messages are
 * announced politely (errors assertively), and the timer pauses while a toast
 * is hovered or focused so there is time to read and act (WCAG 2.2.1).
 */
export function Toaster({ position = "bottom-right", max = 4 }: ToasterProps) {
  const { t } = useLocale();
  const [list, setList] = React.useState<ToastItem[]>(items);
  React.useEffect(() => {
    setList(items);
    listeners.add(setList);
    return () => {
      listeners.delete(setList);
    };
  }, []);
  return (
    <Portal>
      <div className="lg-toaster" data-position={position} data-lg-live="" role="region" aria-label={t.notifications}>
        {list.slice(0, max).map((item) => (
          <ToastView key={item.id} item={item} closeLabel={t.dismiss} />
        ))}
      </div>
    </Portal>
  );
}

function ToastView({ item, closeLabel }: { item: ToastItem; closeLabel: string }) {
  const [paused, setPaused] = React.useState(false);
  const duration = item.duration ?? (item.action ? 10000 : 5000);
  React.useEffect(() => {
    if (!duration || paused) return;
    const timer = window.setTimeout(() => dismiss(item.id), duration);
    return () => window.clearTimeout(timer);
  }, [duration, paused, item]);
  return (
    <div
      role={item.variant === "danger" ? "alert" : "status"}
      className={cx("lg-toast")}
      data-variant={item.variant && item.variant !== "default" ? item.variant : undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => e.key === "Escape" && dismiss(item.id)}
    >
      <div className="lg-toast__body">
        <p className="lg-toast__title">{item.title}</p>
        {item.description && <p className="lg-toast__desc">{item.description}</p>}
        {item.action && (
          <button
            type="button"
            className="lg-btn lg-toast__action"
            data-variant="link"
            data-size="sm"
            onClick={() => {
              item.action?.onClick();
              dismiss(item.id);
            }}
          >
            {item.action.label}
          </button>
        )}
      </div>
      <button type="button" className="lg-btn lg-toast__close" data-variant="ghost" data-size="icon-sm" aria-label={closeLabel} onClick={() => dismiss(item.id)}>
        <IconX />
      </button>
    </div>
  );
}
