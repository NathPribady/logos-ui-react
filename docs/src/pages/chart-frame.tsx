import { ChartFrame, Legend, LegendRamp, SegmentedControl } from "@logosid/ui";
import { Col, definePage } from "../lib/page";

export function Legends() {
  return (
    <Col>
      <Legend items={[{ label: "Documents" }, { label: "Photographs" }, { label: "Recordings" }]} />
      <Legend
        orientation="vertical"
        items={[
          { label: "Railway", shape: "line", color: "var(--lg-chart-2)" },
          { label: "Planned railway", shape: "dashed", color: "var(--lg-chart-2)" },
          { label: "Station", shape: "dot", color: "var(--lg-chart-1)" },
          { label: "Reading room", shape: "dot", color: "var(--lg-chart-4)", value: 12 },
        ]}
      />
    </Col>
  );
}

export function Ramps() {
  return (
    <Col>
      <LegendRamp title="Records per regency" ticks={["0", "50", "100", "150", "200", "250", "300"]} noData="No data" />
      <LegendRamp title="Share of open access" ticks={["Low", "High"]} />
    </Col>
  );
}

export function Frame() {
  return (
    <ChartFrame
      title="Reading room visits by weekday"
      description="A custom graphic inside the standard frame."
      legend={<Legend items={[{ label: "Visits", color: "var(--lg-chart-4)" }]} />}
      actions={
        <SegmentedControl
          label="Period"
          size="sm"
          defaultValue="month"
          options={[
            { value: "week", label: "Week" },
            { value: "month", label: "Month" },
          ]}
        />
      }
      table={{ columns: ["Day", "Visits"], rows: [["Tuesday", 42], ["Wednesday", 58], ["Thursday", 61], ["Friday", 77], ["Saturday", 93]] }}
      footer="Source: sample data."
    >
      <svg viewBox="0 0 500 120" role="img" aria-label="Visits rise from Tuesday to Saturday" style={{ width: "100%", height: "auto" }}>
        {[42, 58, 61, 77, 93].map((v, i) => (
          <rect key={i} x={30 + i * 95} y={110 - v} width={56} height={v} rx={4} style={{ fill: "var(--lg-chart-4)" }} />
        ))}
        <line x1="10" x2="490" y1="110" y2="110" style={{ stroke: "var(--lg-chart-axis)" }} />
      </svg>
    </ChartFrame>
  );
}

export default definePage({
  title: "Legend and chart frame",
  summary: "The parts the charts are made of, for your own graphics: a colour key, a stepped colour scale, and the frame with a title, a table switch and a source line.",
  imports: ["Legend", "LegendRamp", "ChartFrame", "ChartTooltip", "chartColor"],
  components: ["Legend", "LegendRamp", "ChartFrame"],
  demos: [
    { id: "Legends", title: "Legend", description: "Match the swatch to the mark: a square for bars, a line for lines, a dot for points.", render: Legends },
    { id: "Ramps", title: "Colour ramp", description: "For maps and heatmaps. Give one tick per boundary, or just the two ends.", render: Ramps },
    { id: "Frame", title: "Chart frame", description: "Pass table and the frame adds the “View as table” switch and a hidden table for screen readers.", render: Frame },
  ],
  a11y: ["Legend labels are in text colour; only the swatch carries the series colour, so the legend is readable for everyone.", "ChartFrame is a figure named by its title.", "Charts never rely on a legend alone when one series would do: a single series is named by the title."],
});
