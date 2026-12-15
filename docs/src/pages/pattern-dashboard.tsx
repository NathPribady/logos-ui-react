import { Badge, BarList, Card, CardHeader, CardTitle, DataTable, Grid, LineChart, SegmentedBar, Sparkline, Stat, type DataTableColumn } from "@logosid/ui";
import { definePage } from "../lib/page";
import { places, records, years, type ArchiveRecord } from "../lib/sample";

const columns: DataTableColumn<ArchiveRecord>[] = [
  { key: "title", header: "Title", sortable: true },
  { key: "type", header: "Type", sortable: true },
  { key: "year", header: "Year", sortable: true, numeric: true, cell: (r) => r.year },
  { key: "access", header: "Access", cell: (r) => <Badge size="sm" variant={r.access === "Open" ? "success" : "neutral"}>{r.access}</Badge> },
];

export function Dashboard() {
  const last = years.slice(-12).map((y) => y.records);
  return (
    <div style={{ padding: "clamp(16px, 3vw, 28px)", display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 20 }}>
      <Grid min="160px" gap={4}>
        <Stat card value="12,480" label="Records" description={<Sparkline data={last} label="Records added per year, last twelve years: steady" />} />
        <Stat card value="1,284" label="Readers this month" description="Up from 1,102 last month" />
        <Stat card value="64%" label="Open access" description="7,987 of 12,480 records" />
        <Stat card tone="primary" value="Rp 8.2 m" label="Donations this month" description="82% of the monthly goal" />
      </Grid>
      <Grid min="320px" gap={4}>
        <Card>
          <LineChart title="Records received per year" data={years} x="year" xLabel="Year" series={[{ key: "records", label: "Records" }, { key: "photographs", label: "Photographs" }]} height={240} />
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Where the records come from</CardTitle>
          </CardHeader>
          <BarList label="Records by city" limit={5} items={places.map((p, i) => ({ label: p.name, value: 48 + ((i * 37) % 160) }))} />
        </Card>
      </Grid>
      <Card>
        <CardHeader>
          <CardTitle>The collection by format</CardTitle>
        </CardHeader>
        <SegmentedBar label="Collection by format" segments={[{ label: "Documents", value: 5210 }, { label: "Photographs", value: 3412 }, { label: "Newspapers", value: 2652 }, { label: "Recordings", value: 1206 }]} />
      </Card>
      <DataTable caption="Recently catalogued" captionHidden={false} columns={columns} rows={records} getRowId={(r) => r.id} pageSize={5} searchable defaultSort={{ key: "year", direction: "descending" }} stack />
    </div>
  );
}

export default definePage({
  title: "Dashboard",
  summary: "A summary screen: a few headline figures, one trend, one ranking, one breakdown and the table behind them. All figures are sample data.",
  demos: [{ id: "Dashboard", title: "A working example", description: "The grid needs no breakpoints: tiles and charts wrap as the width allows.", render: Dashboard, frame: "plain" }],
  usage: [
    "Lead with at most four figures, each with a label that says what it counts and a line of context.",
    "Give every chart one job: a line for the trend, a bar list for the ranking, a segmented bar for the split.",
    "Keep series colours in the same order on every chart, so a colour always means the same thing.",
    "End with the table, so people can check the numbers behind the pictures.",
  ],
  a11y: ["Each chart has a title and a table view; the bar list and the segmented bar print every value.", "Stat tiles read value first, then label and context.", "The table stacks into cards on phones instead of scrolling sideways."],
});
