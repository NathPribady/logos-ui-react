import * as React from "react";
import { cx, flag, fold } from "../utils";
import { useLocale } from "../locale";
import { IconCheck } from "./icons";

/** One choice in a Select, Combobox or MultiSelect. */
export interface SelectOption {
  /** What the component reports when this option is chosen. */
  value: string;
  /** The text shown, searched and announced. */
  label: string;
  /** A secondary line under the label. */
  description?: string;
  /** An icon before the label. */
  icon?: React.ReactNode;
  /** The option is shown but cannot be chosen. */
  disabled?: boolean;
  /** Options sharing a group name are listed together under that heading. */
  group?: string;
  /** Extra words that should match when searching. */
  keywords?: string[];
}

/** An option paired with its position in the original list (used for stable element ids). */
export type Entry = [option: SelectOption, index: number];

/** Case- and accent-insensitive match of a query against an option's label, description and keywords. */
export function matchOption(option: SelectOption, query: string): boolean {
  const q = fold(query.trim());
  if (!q) return true;
  return [option.label, option.description ?? "", ...(option.keywords ?? [])].some((s) => fold(s).includes(q));
}

export function filterOptions(options: SelectOption[], query: string, match: (o: SelectOption, q: string) => boolean = matchOption): Entry[] {
  const entries = options.map((o, i) => [o, i] as Entry);
  const q = query.trim();
  if (!q) return entries;
  const hits = entries.filter(([o]) => match(o, q));
  const folded = fold(q);
  // Labels that start with the query come first; the rest keep their order.
  return [...hits.filter(([o]) => fold(o.label).startsWith(folded)), ...hits.filter(([o]) => !fold(o.label).startsWith(folded))];
}

export interface OptionListProps {
  id: string;
  entries: Entry[];
  isSelected: (option: SelectOption) => boolean;
  activeId: string | null;
  onActive: (id: string) => void;
  onPick: (option: SelectOption) => void;
  multiple?: boolean;
  label?: string;
  labelledBy?: string;
  emptyText?: React.ReactNode;
  loading?: boolean;
  /** Extra rows after the options, e.g. "Add …". */
  footer?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  listRef?: React.Ref<HTMLDivElement>;
}

export const optionId = (listId: string, index: number) => `${listId}-opt-${index}`;

/** The popup list shared by the selection components. Options are not focusable: focus stays on the input or trigger. */
export function OptionList({ id, entries, isSelected, activeId, onActive, onPick, multiple, label, labelledBy, emptyText, loading, footer, className, style, listRef }: OptionListProps) {
  const { t } = useLocale();
  const groups: Array<{ name?: string; entries: Entry[] }> = [];
  for (const entry of entries) {
    const name = entry[0].group;
    const last = groups[groups.length - 1];
    if (last && last.name === name) last.entries.push(entry);
    else groups.push({ name, entries: [entry] });
  }
  const row = ([o, i]: Entry) => {
    const oid = optionId(id, i);
    const selected = isSelected(o);
    return (
      <div
        key={o.value}
        id={oid}
        role="option"
        aria-selected={selected}
        aria-disabled={o.disabled || undefined}
        data-active={flag(activeId === oid)}
        className="lg-option"
        onPointerMove={() => !o.disabled && activeId !== oid && onActive(oid)}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => !o.disabled && onPick(o)}
      >
        {o.icon && <span className="lg-option__icon">{o.icon}</span>}
        <span className="lg-option__text">
          <span className="lg-option__label">{o.label}</span>
          {o.description && <span className="lg-option__desc">{o.description}</span>}
        </span>
        <span className="lg-option__check" aria-hidden="true">
          {selected && <IconCheck size={16} />}
        </span>
      </div>
    );
  };
  const empty = entries.length === 0 && !footer;
  return (
    <div ref={listRef} id={id} role={empty ? undefined : "listbox"} aria-label={empty ? undefined : label} aria-labelledby={empty ? undefined : labelledBy} aria-multiselectable={!empty && multiple ? true : undefined} className={cx("lg-listbox", className)} style={style} onMouseDown={(e) => e.preventDefault()}>
      {groups.map((g, gi) =>
        g.name ? (
          <div key={`${g.name}-${gi}`} role="group" aria-labelledby={`${id}-group-${gi}`} className="lg-listbox__group">
            <div id={`${id}-group-${gi}`} className="lg-listbox__heading" role="presentation">
              {g.name}
            </div>
            {g.entries.map(row)}
          </div>
        ) : (
          g.entries.map(row)
        ),
      )}
      {footer}
      {empty && (
        <div role="status" className="lg-listbox__empty">
          {loading ? t.loading : emptyText ?? t.noResults}
        </div>
      )}
    </div>
  );
}
