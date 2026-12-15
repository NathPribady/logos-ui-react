import * as React from "react";
import { cx } from "../utils";
import { useMediaQuery } from "../hooks";
import { useLocale } from "../locale";
import { IconChevronLeft, IconChevronRight } from "./icons";

export interface BreadcrumbItem {
  /** The page's name. */
  label: React.ReactNode;
  /** Where the item leads. Leave it out for the current page. */
  href?: string;
}
export interface BreadcrumbProps extends React.HTMLAttributes<HTMLElement> {
  /** The trail, from the home page to the current page. The last item is the current page. */
  items: BreadcrumbItem[];
  /** The mark between items. */
  separator?: React.ReactNode;
  /** Accessible name of the navigation. Defaults to "Breadcrumb". */
  label?: string;
}

/** Shows where the page sits in the site and links back up. */
export function Breadcrumb({ items, separator = "/", label, className, ...rest }: BreadcrumbProps) {
  const { t } = useLocale();
  return (
    <nav aria-label={label ?? t.breadcrumb} className={cx("lg-breadcrumb", className)} {...rest}>
      <ol>
        {items.map((it, i) => {
          const last = i === items.length - 1;
          return (
            <li key={i}>
              {it.href && !last ? <a href={it.href}>{it.label}</a> : <span aria-current={last ? "page" : undefined}>{it.label}</span>}
              {!last && (
                <span className="lg-breadcrumb__sep" aria-hidden="true">
                  {separator}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export interface PaginationProps extends Omit<React.HTMLAttributes<HTMLElement>, "onChange"> {
  /** Current page, starting at 1. */
  page: number;
  /** Number of pages. */
  pageCount: number;
  /** Called with the page number when a page is chosen. */
  onPageChange?: (page: number) => void;
  /** Return a URL to render real links (crawlable, open-in-new-tab) instead of buttons. */
  getHref?: (page: number) => string;
  /** Pages shown on each side of the current one. Reduced automatically on phones. */
  siblings?: number;
  /** Accessible name of the navigation. Defaults to "Pagination". */
  label?: string;
}

const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

/** Page-by-page navigation through a long list. */
export function Pagination({ page, pageCount, onPageChange, getHref, siblings = 1, label, className, ...rest }: PaginationProps) {
  const { t } = useLocale();
  const narrow = useMediaQuery("(max-width: 479px)");
  const sib = narrow ? 0 : siblings;
  const slots = sib * 2 + 5;
  let pages: Array<number | "gap">;
  if (pageCount <= slots) pages = range(1, pageCount);
  else {
    const left = Math.max(2, Math.min(page - sib, pageCount - sib * 2 - 2));
    const right = Math.min(pageCount - 1, Math.max(page + sib, sib * 2 + 3));
    pages = [1, ...(left > 2 ? (["gap"] as const) : []), ...range(left, right), ...(right < pageCount - 1 ? (["gap"] as const) : []), pageCount];
  }
  const item = (target: number, content: React.ReactNode, props: { label: string; current?: boolean; disabled?: boolean; icon?: boolean }) => {
    const shared = {
      className: "lg-pagination__item",
      "aria-label": props.label,
      "aria-current": props.current ? ("page" as const) : undefined,
      "data-icon": props.icon || undefined,
    };
    if (getHref && !props.disabled)
      return (
        <a href={getHref(target)} onClick={onPageChange ? (e) => (e.preventDefault(), onPageChange(target)) : undefined} {...shared}>
          {content}
        </a>
      );
    return (
      <button type="button" disabled={props.disabled} onClick={() => onPageChange?.(target)} {...shared}>
        {content}
      </button>
    );
  };
  return (
    <nav aria-label={label ?? t.pagination} className={cx("lg-pagination", className)} {...rest}>
      <ul>
        <li>{item(page - 1, <IconChevronLeft />, { label: t.previousPage, disabled: page <= 1, icon: true })}</li>
        {pages.map((p, i) =>
          p === "gap" ? (
            <li key={`gap-${i}`} className="lg-pagination__gap" aria-hidden="true">
              …
            </li>
          ) : (
            <li key={p}>{item(p, p, { label: t.page(p), current: p === page })}</li>
          ),
        )}
        <li>{item(page + 1, <IconChevronRight />, { label: t.nextPage, disabled: page >= pageCount, icon: true })}</li>
      </ul>
    </nav>
  );
}
