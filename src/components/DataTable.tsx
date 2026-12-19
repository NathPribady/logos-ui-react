import * as React from "react";
import { cx, flag, fold, useControllable } from "../utils";
import { useLocale } from "../locale";
import { Checkbox } from "./Checkbox";
import { NativeSelect } from "./Input";
import { SearchInput } from "./Inputs";
import { Pagination } from "./Navigation";
import { Table, TBody, TD, TH, THead, TR } from "./Table";

type Primitive = string | number | boolean | Date | null | undefined;

export interface DataTableColumn<T> {
  /** Unique id. Also the property read from each row, unless `value` is given. */
  key: string;
  /** The column heading. */
  header: string;
  /** The raw value used for sorting and searching. */
  value?: (row: T) => Primitive;
  /** Custom cell content. Defaults to the value as text. */
  cell?: (row: T) => React.ReactNode;
  /** Let people sort by this column. */
  sortable?: boolean;
  /** Right-align with tabular figures. */
  numeric?: boolean;
  /** Column width: a number of px or any CSS length. */
  width?: number | string;
  /** Set false to leave this column out of the search. */
  searchable?: boolean;
}

export type SortState = { key: string; direction: "ascending" | "descending" } | null;

export interface DataTableProps<T> extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Describes the table; required because it names the table for assistive technology. */
  caption: string;
  /** Hide the caption visually (default). It still names the table for screen readers. */
  captionHidden?: boolean;
  /** The columns, in order. */
  columns: DataTableColumn<T>[];
  /** The data, one object per row. */
  rows: T[];
  /** A stable id for each row, used for selection. Defaults to the row's position, which only suits rows that never change. */
  getRowId?: (row: T, index: number) => string;
  /** Key of the column that identifies a row; rendered as its row header. Defaults to the first column. */
  rowHeader?: string;

  /** The current sort (controlled): a column key and a direction, or null. */
  sort?: SortState;
  /** The sort to begin with. */
  defaultSort?: SortState;
  /** Called when a column heading is pressed. */
  onSortChange?: (sort: SortState) => void;

  /** Show a search box that filters rows. */
  searchable?: boolean;
  /** Placeholder of the search box. */
  searchPlaceholder?: string;
  /** The search text (controlled). */
  query?: string;
  /** Called with the search text as it changes. */
  onQueryChange?: (query: string) => void;

  /** Rows per page. Leave out to show every row. */
  pageSize?: number;
  /** Offer a rows-per-page choice. */
  pageSizeOptions?: number[];
  /** Called when the person picks another rows-per-page option. */
  onPageSizeChange?: (size: number) => void;
  /** The page on screen, starting at 1 (controlled). */
  page?: number;
  /** Called with the new page number. */
  onPageChange?: (page: number) => void;

  /** Add a checkbox column. */
  selectable?: boolean;
  /** Ids of the selected rows (controlled). */
  selected?: string[];
  /** Ids selected to begin with. */
  defaultSelected?: string[];
  /** Called with the ids of every selected row. */
  onSelectedChange?: (ids: string[]) => void;
  /** Buttons shown while rows are selected, e.g. Export or Delete. */
  bulkActions?: (ids: string[]) => React.ReactNode;

  /** Extra filters shown beside the search box. */
  toolbar?: React.ReactNode;
  /** Shown instead of rows when nothing matches. */
  empty?: React.ReactNode;
  /** Marks the table busy while rows are being fetched, and says "Loading" instead of "No results". */
  loading?: boolean;
  /**
   * The rows are already sorted, filtered and paged (by your server). The
   * table then only reports changes; pass `rowCount` for the total.
   */
  manual?: boolean;
  /** With `manual`: the number of rows on all pages together. */
  rowCount?: number;

  /** Shade every other row. */
  striped?: boolean;
  /** `compact` tightens the rows. */
  density?: "default" | "compact";
  /** Keep the header row in view while the rows scroll (needs `maxHeight`). */
  stickyHeader?: boolean;
  /** Scroll the rows beyond this height. */
  maxHeight?: number | string;
  /**
   * On phones, show each row as a stacked card instead of scrolling sideways.
   * Sorting then moves from the header row, which is hidden there, to a
   * "Sort by" select above the rows.
   */
  stack?: boolean;
  /** The narrowest the table may get before it scrolls sideways, e.g. 640. Ignored while rows are stacked. */
  minWidth?: number | string;
  /** BCP 47 tag for sorting text and formatting numbers and dates. Defaults to the LocaleProvider's. */
  locale?: string;
}

const text = (v: Primitive, locale?: string) => (v == null ? "" : v instanceof Date ? v.toLocaleDateString(locale) : typeof v === "number" ? v.toLocaleString(locale) : String(v));

/**
 * A table with sorting, search, pagination and row selection built in. Sort
 * state is exposed with aria-sort, result counts are announced, and on phones
 * it can stack rows into cards.
 */
export function DataTable<T>({
  caption,
  captionHidden,
  columns,
  rows,
  getRowId,
  rowHeader,
  sort: sortProp,
  defaultSort = null,
  onSortChange,
  searchable,
  searchPlaceholder,
  query: queryProp,
  onQueryChange,
  pageSize: pageSizeProp,
  pageSizeOptions,
  onPageSizeChange,
  page: pageProp,
  onPageChange,
  selectable,
  selected: selectedProp,
  defaultSelected = [],
  onSelectedChange,
  bulkActions,
  toolbar,
  empty,
  loading,
  manual,
  rowCount,
  striped,
  density,
  stickyHeader,
  maxHeight,
  stack,
  minWidth,
  locale: localeProp,
  className,
  ...rest
}: DataTableProps<T>) {
  const { t, locale: ctxLocale } = useLocale();
  const locale = localeProp ?? ctxLocale;
  const [sort, setSort] = useControllable<SortState>(sortProp, defaultSort, onSortChange);
  const [query, setQuery] = useControllable(queryProp, "", onQueryChange);
  const [page, setPage] = useControllable(pageProp, 1, onPageChange);
  const [size, setSize] = React.useState(pageSizeProp);
  const [selected, setSelected] = useControllable(selectedProp, defaultSelected, onSelectedChange);
  React.useEffect(() => setSize(pageSizeProp), [pageSizeProp]);

  const raw = (row: T, col: DataTableColumn<T>): Primitive => (col.value ? col.value(row) : ((row as Record<string, unknown>)[col.key] as Primitive));
  const idOf = (row: T, i: number) => (getRowId ? getRowId(row, i) : String(i));
  const headerKey = rowHeader ?? columns[0]?.key;

  const processed = React.useMemo(() => {
    let out = rows.map((row, i) => ({ row, id: idOf(row, i) }));
    if (manual) return out;
    const q = fold(query.trim());
    if (q) out = out.filter(({ row }) => columns.some((c) => c.searchable !== false && fold(text(raw(row, c), locale)).includes(q)));
    const col = sort && columns.find((c) => c.key === sort.key);
    if (sort && col) {
      const collator = new Intl.Collator(locale, { numeric: true, sensitivity: "base" });
      const dir = sort.direction === "ascending" ? 1 : -1;
      out = [...out].sort((a, b) => {
        const x = raw(a.row, col);
        const y = raw(b.row, col);
        if (x == null || x === "") return y == null || y === "" ? 0 : 1; // empty values last, either way
        if (y == null || y === "") return -1;
        if (typeof x === "number" && typeof y === "number") return (x - y) * dir;
        if (x instanceof Date && y instanceof Date) return (x.getTime() - y.getTime()) * dir;
        return collator.compare(String(x), String(y)) * dir;
      });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, columns, query, sort, manual, locale]);

  const total = manual ? rowCount ?? rows.length : processed.length;
  const pageCount = size ? Math.max(1, Math.ceil(total / size)) : 1;
  const current = Math.min(page, pageCount);
  const from = size ? (current - 1) * size : 0;
  const pageRows = manual || !size ? processed : processed.slice(from, from + size);
  const pageIds = pageRows.map((r) => r.id);
  const picked = pageIds.filter((id) => selected.includes(id)).length;

  const cycle = (key: string) => {
    setSort(sort?.key !== key ? { key, direction: "ascending" } : sort.direction === "ascending" ? { key, direction: "descending" } : null);
    setPage(1);
  };
  const sortable = columns.filter((c) => c.sortable);

  return (
    <div className={cx("lg-datatable", className)} {...rest}>
      {(searchable || toolbar || (selectable && selected.length > 0)) && (
        <div className="lg-datatable__toolbar">
          {searchable && (
            <SearchInput
              className="lg-datatable__search"
              value={query}
              onValueChange={(v) => {
                setQuery(v);
                setPage(1);
              }}
              placeholder={searchPlaceholder ?? t.search}
              aria-label={`${t.search}: ${caption}`}
            />
          )}
          {toolbar}
          {selectable && selected.length > 0 && (
            <div className="lg-datatable__bulk">
              <span>{t.rowsSelected(selected.length, total)}</span>
              {bulkActions?.(selected)}
            </div>
          )}
        </div>
      )}
      {/* A stacked table has no header row to press on a narrow screen: there, sorting moves to a select. */}
      {stack && sortable.length > 0 && (
        <label className="lg-datatable__sort">
          <span>{t.sortLabel}</span>
          <NativeSelect
            size="sm"
            value={sort ? `${sort.key}:${sort.direction}` : ""}
            options={[{ value: "", label: t.sortOriginal }, ...sortable.flatMap((c) => [{ value: `${c.key}:ascending`, label: t.sortAscending(c.header) }, { value: `${c.key}:descending`, label: t.sortDescending(c.header) }])]}
            onChange={(e) => {
              const at = e.target.value.lastIndexOf(":");
              setSort(at < 0 ? null : { key: e.target.value.slice(0, at), direction: e.target.value.slice(at + 1) === "descending" ? "descending" : "ascending" });
              setPage(1);
            }}
          />
        </label>
      )}
      <Table caption={caption} captionHidden={captionHidden ?? true} striped={striped} density={density} stickyHeader={stickyHeader} maxHeight={maxHeight} stack={stack} minWidth={minWidth} hoverable aria-busy={loading || undefined} data-loading={flag(loading)}>
        <THead>
          <tr>
            {selectable && (
              <th scope="col" className="lg-datatable__check">
                <Checkbox
                  aria-label={t.selectAllRows}
                  checked={pageIds.length > 0 && picked === pageIds.length}
                  indeterminate={picked > 0 && picked < pageIds.length}
                  disabled={!pageIds.length}
                  onChange={(e) => setSelected(e.target.checked ? [...new Set([...selected, ...pageIds])] : selected.filter((id) => !pageIds.includes(id)))}
                />
              </th>
            )}
            {columns.map((c) => (
              <TH key={c.key} numeric={c.numeric} style={c.width ? { width: c.width } : undefined} sort={c.sortable ? (sort?.key === c.key ? sort.direction : "none") : undefined} onSort={c.sortable ? () => cycle(c.key) : undefined}>
                {c.header}
              </TH>
            ))}
          </tr>
        </THead>
        <TBody>
          {pageRows.length === 0 && (
            <tr>
              <td colSpan={columns.length + (selectable ? 1 : 0)} className="lg-datatable__empty">
                {empty ?? (loading ? t.loading : t.noResults)}
              </td>
            </tr>
          )}
          {pageRows.map(({ row, id }) => {
            const on = selected.includes(id);
            const head = columns.find((c) => c.key === headerKey);
            return (
              <TR key={id} selected={selectable ? on : undefined}>
                {selectable && (
                  <td className="lg-datatable__check">
                    <Checkbox aria-label={`${t.selectRow}: ${head ? text(raw(row, head), locale) : id}`} checked={on} onChange={(e) => setSelected(e.target.checked ? [...selected, id] : selected.filter((s) => s !== id))} />
                  </td>
                )}
                {columns.map((c) => {
                  const content = c.cell ? c.cell(row) : text(raw(row, c), locale);
                  return c.key === headerKey ? (
                    <th key={c.key} scope="row" data-numeric={flag(c.numeric)} data-label={c.header}>
                      {content}
                    </th>
                  ) : (
                    <TD key={c.key} numeric={c.numeric} label={c.header}>
                      {content}
                    </TD>
                  );
                })}
              </TR>
            );
          })}
        </TBody>
      </Table>
      <div className="lg-datatable__footer">
        <p className="lg-datatable__status" role="status">
          {total === 0 ? t.noResults : t.rangeOf(from + 1, size ? Math.min(from + size, total) : total, total)}
        </p>
        {size !== undefined && pageSizeOptions && (
          <label className="lg-datatable__size">
            <span>{t.rowsPerPage}</span>
            <NativeSelect
              size="sm"
              value={String(size)}
              options={pageSizeOptions.map((n) => ({ value: String(n), label: String(n) }))}
              onChange={(e) => {
                const n = Number(e.target.value);
                setSize(n);
                onPageSizeChange?.(n);
                setPage(1);
              }}
            />
          </label>
        )}
        {size !== undefined && pageCount > 1 && <Pagination page={current} pageCount={pageCount} onPageChange={setPage} />}
      </div>
    </div>
  );
}
