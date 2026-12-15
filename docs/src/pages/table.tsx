import * as React from "react";
import { Badge, TBody, TD, TFoot, TH, THead, TR, Table } from "@logosid/ui";
import { definePage } from "../lib/page";
import { periods, records } from "../lib/sample";

export function Basic() {
  return (
    <Table caption="Records received by period (sample data)" hoverable minWidth={440}>
      <THead>
        <tr>
          <TH>Period</TH>
          <TH numeric>Documents</TH>
          <TH numeric>Photographs</TH>
          <TH numeric>Recordings</TH>
        </tr>
      </THead>
      <TBody>
        {periods.slice(0, 5).map((p) => (
          <tr key={p.period}>
            <th scope="row">{p.period}</th>
            <TD numeric>{p.documents}</TD>
            <TD numeric>{p.photographs}</TD>
            <TD numeric>{p.recordings}</TD>
          </tr>
        ))}
      </TBody>
      <TFoot>
        <tr>
          <th scope="row">Total</th>
          <TD numeric>{periods.slice(0, 5).reduce((n, p) => n + p.documents, 0)}</TD>
          <TD numeric>{periods.slice(0, 5).reduce((n, p) => n + p.photographs, 0)}</TD>
          <TD numeric>{periods.slice(0, 5).reduce((n, p) => n + p.recordings, 0)}</TD>
        </tr>
      </TFoot>
    </Table>
  );
}

export function Sortable() {
  const [sort, setSort] = React.useState<{ key: "title" | "year"; dir: "ascending" | "descending" }>({ key: "year", dir: "ascending" });
  const rows = [...records.slice(0, 6)].sort((a, b) => (sort.key === "year" ? a.year - b.year : a.title.localeCompare(b.title)) * (sort.dir === "ascending" ? 1 : -1));
  const flip = (key: "title" | "year") => setSort({ key, dir: sort.key === key && sort.dir === "ascending" ? "descending" : "ascending" });
  return (
    <Table caption="Sample records" captionHidden striped minWidth={520}>
      <THead>
        <tr>
          <TH sort={sort.key === "title" ? sort.dir : "none"} onSort={() => flip("title")}>
            Title
          </TH>
          <TH>Type</TH>
          <TH numeric sort={sort.key === "year" ? sort.dir : "none"} onSort={() => flip("year")}>
            Year
          </TH>
        </tr>
      </THead>
      <TBody>
        {rows.map((r) => (
          <TR key={r.id}>
            <th scope="row">{r.title}</th>
            <TD>{r.type}</TD>
            <TD numeric>{r.year}</TD>
          </TR>
        ))}
      </TBody>
    </Table>
  );
}

export function Stacked() {
  return (
    <div className="demo-phone" style={{ padding: 12 }}>
      <Table caption="Sample records, stacked" captionHidden stack>
        <THead>
          <tr>
            <TH>Title</TH>
            <TH>Place</TH>
            <TH>Access</TH>
          </tr>
        </THead>
        <TBody>
          {records.slice(0, 3).map((r) => (
            <tr key={r.id}>
              <th scope="row" data-label="Title">
                {r.title}
              </th>
              <TD label="Place">{r.place}</TD>
              <TD label="Access">
                <Badge size="sm" variant={r.access === "Open" ? "success" : "neutral"}>
                  {r.access}
                </Badge>
              </TD>
            </tr>
          ))}
        </TBody>
      </Table>
    </div>
  );
}

export default definePage({
  title: "Table",
  summary: "Rows and columns of data, with real table markup. For sorting, search and paging in one component, see Data table.",
  imports: ["Table", "THead", "TBody", "TFoot", "TR", "TH", "TD"],
  components: ["Table", "TH", "TD"],
  demos: [
    { id: "Basic", title: "A table", description: "Numbers are right-aligned in tabular figures so digits line up.", render: Basic },
    { id: "Sortable", title: "Sortable headers", description: "A header with onSort becomes a button and reports its state with aria-sort.", render: Sortable },
    { id: "Stacked", title: "Stacked on phones", description: "With stack, each row becomes a card of labelled values below 640 pixels. Shown here in a phone-width frame: narrow your window to see it switch.", render: Stacked },
  ],
  usage: [
    "Give every table a caption. If a heading above already names it, hide the caption visually with captionHidden.",
    "Mark the cell that identifies a row as a row header (th scope=\"row\").",
    "On phones a table either scrolls sideways or stacks. Set minWidth so a scrolling table keeps readable columns instead of squeezing them, or set stack for tables people read row by row.",
  ],
  a11y: [
    "A wide table scrolls sideways inside its own region rather than the page (WCAG 1.4.10). The region is a named tab stop, so keyboard users can scroll it.",
    "Column headers have scope set; sort state is exposed with aria-sort and shown with an arrow.",
    "Stacked mode keeps the table semantics and repeats each column name next to its value.",
  ],
});
