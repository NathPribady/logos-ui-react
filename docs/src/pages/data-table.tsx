import * as React from "react";
import { Badge, Button, DataTable, NativeSelect, toast, type DataTableColumn } from "@logosid/ui";
import { definePage } from "../lib/page";
import { records, recordTypes, type ArchiveRecord } from "../lib/sample";

const columns: DataTableColumn<ArchiveRecord>[] = [
  { key: "title", header: "Title", sortable: true },
  { key: "type", header: "Type", sortable: true },
  { key: "place", header: "Place", sortable: true },
  { key: "year", header: "Year", sortable: true, numeric: true, value: (r) => r.year, cell: (r) => r.year },
  { key: "pages", header: "Pages", sortable: true, numeric: true },
  { key: "access", header: "Access", cell: (r) => <Badge size="sm" variant={r.access === "Open" ? "success" : "neutral"}>{r.access}</Badge> },
];

export function Full() {
  const [type, setType] = React.useState("");
  const rows = type ? records.filter((r) => r.type === type) : records;
  return (
    <DataTable
      caption="Sample records"
      columns={columns}
      rows={rows}
      getRowId={(r) => r.id}
      searchable
      searchPlaceholder="Search records"
      toolbar={<NativeSelect aria-label="Type" value={type} onChange={(e) => setType(e.target.value)} placeholder="All types" options={recordTypes.map((t) => ({ value: t, label: t }))} style={{ width: "auto" }} />}
      defaultSort={{ key: "year", direction: "ascending" }}
      pageSize={5}
      pageSizeOptions={[5, 10, 20]}
      selectable
      bulkActions={(ids) => (
        <Button size="sm" variant="outline" onClick={() => toast(`${ids.length} records added to your list`)}>
          Add to list
        </Button>
      )}
      stack
    />
  );
}

export function Simple() {
  return <DataTable caption="Sample records, compact" columns={columns.slice(0, 4)} rows={records.slice(0, 6)} getRowId={(r) => r.id} density="compact" striped />;
}

export default definePage({
  title: "Data table",
  summary: "A table that sorts, searches, pages and selects by itself. Pass rows and column definitions; switch to manual mode when your server does the work.",
  components: ["DataTable"],
  demos: [
    { id: "Full", title: "Sorting, search, paging and selection", description: "Click a header to sort (ascending, descending, then back to the original order). The search matches every column, ignoring case and accents.", render: Full },
    { id: "Simple", title: "Just sorting", render: Simple },
  ],
  usage: [
    "Keep to the columns people compare. Details belong on the record's own page.",
    "For server-side data, pass manual and rowCount, and react to onSortChange, onQueryChange and onPageChange.",
    "Turn on stack for tables that must work on phones; otherwise the table scrolls sideways. A stacked table has no header row to press, so on narrow screens a “Sort by” control appears above the rows.",
  ],
  a11y: [
    "Built on Table: real markup, a caption, scoped headers and aria-sort.",
    "The range line (“1–5 of 16”) is a live region, so sorting, searching and paging are announced.",
    "Row checkboxes are named after their row (“Select row: Harbour census”); the header checkbox shows a mixed state when some rows are selected.",
    "Sorting uses the browser's collation for the current locale, with numbers in natural order.",
  ],
});
