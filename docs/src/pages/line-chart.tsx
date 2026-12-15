import { LineChart } from "@logosid/ui";
import { definePage } from "../lib/page";
import { years } from "../lib/sample";

const gaps = years.slice(0, 20).map((y, i) => ({ ...y, records: i >= 8 && i <= 10 ? null : y.records }));

export function Lines() {
  return (
    <LineChart
      title="Records and photographs received per year"
      description="Sample data."
      data={years}
      x="year"
      xLabel="Year"
      series={[
        { key: "records", label: "Records" },
        { key: "photographs", label: "Photographs" },
      ]}
    />
  );
}

export function Area() {
  return <LineChart title="Records received per year" area data={years.slice(0, 12)} x="year" xLabel="Year" series={[{ key: "records", label: "Records" }]} height={220} />;
}

export function Gaps() {
  return <LineChart title="Records received per year, with missing years" description="No counts survive for 1958 to 1960, so the line stops and starts again." data={gaps} x="year" xLabel="Year" series={[{ key: "records", label: "Records" }]} height={220} />;
}

export default definePage({
  title: "Line chart",
  summary: "Shows change over time. A crosshair reads every series at one position, and missing values leave a gap instead of a guess.",
  components: ["LineChart"],
  demos: [
    { id: "Lines", title: "Two series", render: Lines },
    { id: "Area", title: "Area, with markers", description: "With twelve points or fewer, every point gets a marker.", render: Area },
    { id: "Gaps", title: "Missing values", render: Gaps },
  ],
  usage: [
    "Use lines for a continuous measure over time; use bars for separate categories.",
    "Keep zeroBased on unless small changes around a large value are the whole point, and say so when you turn it off.",
    "If the years in your data are unevenly spaced, set xScale to linear so the spacing on screen matches.",
  ],
  a11y: ["The same table view, keyboard reading and live announcements as BarChart.", "Lines are 2 pixels and markers 8 pixels with a ring of the surface colour, so they stay visible where they cross."],
  keyboard: [
    ["← / →", "Moves the crosshair and reads the values there"],
    ["Home / End", "Jumps to the first or last point"],
  ],
});
