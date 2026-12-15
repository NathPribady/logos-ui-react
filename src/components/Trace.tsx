import * as React from "react";
import { cx } from "../utils";
import { useLocale } from "../locale";
import { IconCheck, IconChevronRight, IconCircle, IconX } from "./icons";

export interface TraceProps extends React.OlHTMLAttributes<HTMLOListElement> {
  /** Names the list for screen readers, e.g. "Import steps". */
  label?: string;
}

/**
 * A compact log of steps: what an import, a search or a review did, is
 * doing and has still to do. Each step shows its state with an icon and in
 * words for screen readers, and can open to show its detail.
 */
export function Trace({ label, className, ...rest }: TraceProps) {
  return <ol className={cx("lg-trace", className)} aria-label={label} {...rest} />;
}

export interface TraceStepProps extends Omit<React.LiHTMLAttributes<HTMLLIElement>, "title"> {
  /** What the step does or did. */
  title: React.ReactNode;
  /** A short detail on the same line: a count, a source, how long it took. */
  description?: React.ReactNode;
  /** Where the step stands. */
  status?: "pending" | "running" | "done" | "failed";
  /** Replaces the status icon. */
  icon?: React.ReactNode;
  /** With children, the step opens to show them. Start it open. */
  defaultOpen?: boolean;
}

/** One line of a <Trace>. Children become detail the reader can open; another <Trace> inside nests. */
export function TraceStep({ title, description, status = "done", icon, defaultOpen, className, children, ...rest }: TraceStepProps) {
  const { t } = useLocale();
  const state = { pending: t.statusPending, running: t.statusRunning, done: t.statusDone, failed: t.statusFailed }[status];
  const mark = icon ?? (status === "running" ? <span className="lg-trace__spin" /> : status === "done" ? <IconCheck size={16} /> : status === "failed" ? <IconX size={16} /> : <IconCircle size={12} />);
  const line = (
    <>
      <span className="lg-trace__title">{title}</span>
      {description && <span className="lg-trace__desc">{description}</span>}
      <span className="lg-sr-only">, {state}</span>
    </>
  );
  return (
    <li className={cx("lg-trace__step", className)} data-status={status} aria-busy={status === "running" || undefined} {...rest}>
      <span className="lg-trace__icon" aria-hidden="true">
        {mark}
      </span>
      {children != null ? (
        <details className="lg-trace__details" open={defaultOpen}>
          <summary className="lg-trace__line">
            {line}
            <IconChevronRight className="lg-trace__chevron" size={14} />
          </summary>
          <div className="lg-trace__content">{children}</div>
        </details>
      ) : (
        <div className="lg-trace__line">{line}</div>
      )}
    </li>
  );
}
