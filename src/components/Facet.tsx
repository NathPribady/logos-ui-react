import * as React from "react";
import { cx, flag, fold, useControllable } from "../utils";
import { useLocale } from "../locale";
import { formatNumber } from "../scale";
import { Checkbox, Radio } from "./Checkbox";
import { IconCheck, IconChevronDown } from "./icons";
import { SearchInput } from "./Inputs";

export interface FacetGroupProps extends Omit<React.DetailsHTMLAttributes<HTMLDetailsElement>, "title"> {
  /** The group's heading, which also opens and closes it. */
  title: React.ReactNode;
  /** How many filters in this group are active; shown beside the title. */
  activeCount?: number;
  /** Open to begin with (default). */
  defaultOpen?: boolean;
  /** Shows a "Clear" button while filters are active. */
  onClear?: () => void;
}

/**
 * One collapsible group in a filter sidebar. Built on <details>, so it works
 * before JavaScript loads and its contents are found by in-page search.
 */
export function FacetGroup({ title, activeCount = 0, defaultOpen = true, onClear, className, children, ...rest }: FacetGroupProps) {
  const { t } = useLocale();
  const [open, setOpen] = React.useState(defaultOpen);
  return (
    <details className={cx("lg-facet", className)} open={open} onToggle={(e) => setOpen(e.currentTarget.open)} {...rest}>
      <summary className="lg-facet__summary">
        <span className="lg-facet__title">{title}</span>
        {activeCount > 0 && (
          <span className="lg-facet__active">
            {activeCount}
            <span className="lg-sr-only"> {t.selectedCount(activeCount)}</span>
          </span>
        )}
        <IconChevronDown className="lg-facet__chevron" size={16} />
      </summary>
      <div className="lg-facet__content">
        {children}
        {onClear && activeCount > 0 && (
          <button type="button" className="lg-btn" data-variant="link" data-size="sm" onClick={onClear}>
            {t.clear}
          </button>
        )}
      </div>
    </details>
  );
}

export interface FacetOption {
  /** What the list reports when this option is chosen. */
  value: string;
  /** The option's text. */
  label: string;
  /** Number of results this option would give. */
  count?: number;
  /** The option is shown but cannot be chosen. */
  disabled?: boolean;
}

export interface FacetListProps extends Omit<React.FieldsetHTMLAttributes<HTMLFieldSetElement>, "onChange" | "defaultValue"> {
  /** Names the group for assistive technology (usually the FacetGroup title). */
  label: string;
  /** The filters to offer. */
  options: FacetOption[];
  /** The chosen values (controlled). */
  value?: string[];
  /** Values chosen to begin with. */
  defaultValue?: string[];
  /** Called with every chosen value when one is ticked or cleared. */
  onValueChange?: (value: string[]) => void;
  /** Allow one choice only (radio buttons). */
  single?: boolean;
  /** Show this many options, then a "Show all" button. */
  limit?: number;
  /** Add a box that filters the options; worth it from about ten options. */
  searchable?: boolean;
  /** Field name, so the choices post with a plain GET form. */
  name?: string;
  /** Render links instead of checkboxes, for pages where each filter is a URL. */
  getHref?: (value: string, selected: boolean) => string;
  /** BCP 47 tag for formatting the counts. Defaults to the LocaleProvider's. */
  locale?: string;
}

/**
 * The options of one filter with their result counts: checkboxes by default,
 * radios with `single`, or links with `getHref`.
 */
export function FacetList({ label, options, value, defaultValue = [], onValueChange, single, limit, searchable, name, getHref, locale: localeProp, className, ...rest }: FacetListProps) {
  const { t, locale: ctxLocale } = useLocale();
  const locale = localeProp ?? ctxLocale;
  const [selected, setSelected] = useControllable(value, defaultValue, onValueChange);
  const [query, setQuery] = React.useState("");
  const [all, setAll] = React.useState(false);
  const gen = React.useId();
  const q = fold(query.trim());
  const matches = q ? options.filter((o) => fold(o.label).includes(q)) : options;
  const cut = !q && !all && limit && matches.length > limit;
  const shown = cut ? matches.filter((o, i) => i < limit || selected.includes(o.value)) : matches;
  const count = (o: FacetOption) => (o.count === undefined ? null : <span className="lg-facet__count">{formatNumber(o.count, locale)}</span>);
  const toggle = (v: string, on: boolean) => setSelected(single ? (on ? [v] : []) : on ? [...selected, v] : selected.filter((s) => s !== v));

  return (
    <fieldset className={cx("lg-facet-list", className)} {...rest}>
      <legend className="lg-sr-only">{label}</legend>
      {searchable && <SearchInput size="sm" value={query} onValueChange={setQuery} aria-label={`${t.search}: ${label}`} placeholder={t.search} />}
      {shown.length === 0 ? (
        <p className="lg-facet__empty" role="status">
          {t.noResults}
        </p>
      ) : (
        <ul className="lg-facet-list__options">
          {shown.map((o) => {
            const on = selected.includes(o.value);
            const text = (
              <>
                <span className="lg-facet__label">{o.label}</span>
                {count(o)}
              </>
            );
            return (
              <li key={o.value}>
                {getHref ? (
                  <a href={getHref(o.value, on)} className="lg-facet-list__link" aria-current={on ? "true" : undefined} aria-disabled={o.disabled || undefined}>
                    <span className="lg-facet-list__mark" aria-hidden="true">
                      {on && <IconCheck size={12} strokeWidth={3} />}
                    </span>
                    {text}
                  </a>
                ) : single ? (
                  <Radio name={name ?? gen} value={o.value} label={text} checked={on} disabled={o.disabled} onChange={() => toggle(o.value, true)} onClick={() => on && toggle(o.value, false)} />
                ) : (
                  <Checkbox name={name} value={o.value} label={text} checked={on} disabled={o.disabled} onChange={(e) => toggle(o.value, e.target.checked)} />
                )}
              </li>
            );
          })}
        </ul>
      )}
      {!q && limit !== undefined && options.length > limit && (
        <button type="button" className="lg-btn" data-variant="link" data-size="sm" aria-expanded={all} onClick={() => setAll((a) => !a)}>
          {all ? t.showLess : t.showAll(options.length)}
        </button>
      )}
    </fieldset>
  );
}
