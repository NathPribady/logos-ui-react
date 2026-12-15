import { BarList, SegmentedBar, Sparkline, TBody, TD, TH, THead, Table } from "@logosid/ui";
import { Col, definePage } from "../lib/page";
import { places, records, years } from "../lib/sample";

export function Ranked() {
  const items = places.map((p, i) => ({ label: p.name, value: 48 + ((i * 37) % 160), href: "?p=mini-charts" }));
  return (
    <Col max={460}>
      <BarList label="Records by city (sample data)" items={items} limit={6} ranked />
    </Col>
  );
}

export function Parts() {
  return (
    <Col max={520}>
      <SegmentedBar
        label="Collection by format (sample data)"
        segments={[
          { label: "Documents", value: 5210 },
          { label: "Photographs", value: 3412 },
          { label: "Newspapers", value: 2652 },
          { label: "Recordings", value: 1206 },
        ]}
      />
    </Col>
  );
}

export function Sparks() {
  const byType = ["Documents", "Photographs", "Recordings"] as const;
  return (
    <Table caption="Yearly intake by type (sample data)" captionHidden density="compact">
      <THead>
        <tr>
          <TH>Type</TH>
          <TH numeric>Total</TH>
          <TH>Trend, 1950 to 1994</TH>
        </tr>
      </THead>
      <TBody>
        {byType.map((type, i) => {
          const series = years.map((y) => (i === 1 ? y.photographs : Math.round(y.records * (i === 0 ? 1 : 0.3) + (i === 2 ? y.year - 1950 : 0))));
          return (
            <tr key={type}>
              <th scope="row">{type}</th>
              <TD numeric>{series.reduce((a, b) => a + b, 0).toLocaleString("en")}</TD>
              <TD>
                <Sparkline data={series} type={i === 2 ? "area" : "line"} label={`${type}: from ${series[0]} in 1950 to ${series[series.length - 1]} in 1994`} />
              </TD>
            </tr>
          );
        })}
      </TBody>
    </Table>
  );
}

export function Counted() {
  const count = (place: string) => records.filter((r) => r.place === place).length;
  return (
    <Col max={460}>
      <BarList label="Sample records by place" color="var(--lg-chart-2)" items={["Yogyakarta", "Jakarta", "Bandung", "Surabaya"].map((p) => ({ label: p, value: count(p) }))} valueFormat={(v) => `${v} records`} />
    </Col>
  );
}

export default definePage({
  title: "Bar list, sparkline, parts of a whole",
  summary: "Three small charts that print their numbers: a ranked list of bars, a word-sized trend line, and one bar split into parts.",
  components: ["BarList", "Sparkline", "SegmentedBar"],
  demos: [
    { id: "Ranked", title: "Bar list", description: "The clearest way to compare many named things. Every value is written out, so nothing depends on hover.", render: Ranked },
    { id: "Counted", title: "Bar list with units", render: Counted },
    { id: "Parts", title: "Segmented bar", description: "Parts of a whole on a single line. Lengths on a shared baseline compare more easily than the slices of a donut, which is why there is no donut chart.", render: Parts },
    { id: "Sparks", title: "Sparkline", description: "A trend at the size of a word, for tables and stat tiles.", render: Sparks },
  ],
  usage: ["Sort a bar list from largest to smallest unless the order itself means something (age groups, months).", "Keep a segmented bar to five parts or fewer, and fold the rest into “Other”.", "A sparkline has no axes. Say the takeaway in its label."],
  a11y: ["BarList is an ordered list of names and values; the bars are decoration.", "SegmentedBar's legend carries every value and share as text.", "Sparkline is an image with a required text alternative."],
});
