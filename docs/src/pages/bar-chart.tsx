import { BarChart } from "@logosid/ui";
import { definePage } from "../lib/page";
import { periods, years } from "../lib/sample";

export function Single() {
  return <BarChart title="Records received per year" description="Sample data, 1950 to 1994." data={years} x="year" xLabel="Year" series={[{ key: "records", label: "Records" }]} footer="Source: sample data for this documentation." />;
}

export function Grouped() {
  return (
    <BarChart
      title="Records received by type"
      data={periods}
      x="period"
      xLabel="Period"
      series={[
        { key: "documents", label: "Documents" },
        { key: "photographs", label: "Photographs" },
        { key: "recordings", label: "Recordings" },
      ]}
    />
  );
}

export function Stacked() {
  return (
    <BarChart
      title="Records received, all types"
      description="Stacked to show the total; the parts are separated by a thin gap."
      stacked
      data={periods}
      x="period"
      xLabel="Period"
      valueFormat={(v) => `${v.toLocaleString("en")} items`}
      series={[
        { key: "documents", label: "Documents" },
        { key: "photographs", label: "Photographs" },
        { key: "recordings", label: "Recordings" },
      ]}
    />
  );
}

export default definePage({
  title: "Bar chart",
  summary: "Compares amounts across categories or years. Bars start at zero, stay thin and are rounded only at the value end.",
  components: ["BarChart"],
  demos: [
    { id: "Single", title: "One series", description: "With a single series there is no legend: the title says what the bars are. Hover, tap, or focus the chart and use the arrow keys to read values.", render: Single },
    { id: "Grouped", title: "Several series", description: "Colours follow the order of series. Keep that order the same in every chart so a colour always means the same thing.", render: Grouped },
    { id: "Stacked", title: "Stacked", render: Stacked },
  ],
  usage: [
    "Bars need a zero baseline; the chart always includes it.",
    "More than about six series is too many to tell apart. Fold the small ones into “Other”, or split into several charts.",
    "To compare many named things (places, authors), a BarList reads better than vertical bars with slanted labels.",
    "Two measures with different units need two charts, not two axes.",
  ],
  a11y: [
    "Every chart offers “View as table” with the same numbers, and the table is always present for screen readers.",
    "The plot is one tab stop. The arrow keys move through the categories, and each value is announced.",
    "Series colours meet 3 to 1 against the surface and stay distinguishable for colour-blind readers; values and labels are always in text colour.",
    "Give the chart a title that states what it shows. It names the figure for assistive technology.",
  ],
  keyboard: [
    ["← / →", "Moves to the previous or next category and reads its values"],
    ["Home / End", "Jumps to the first or last category"],
    ["Escape", "Hides the tooltip"],
  ],
});
