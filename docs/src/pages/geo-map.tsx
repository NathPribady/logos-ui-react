import * as React from "react";
import { ChartFrame, GeoMap, Text, type GeoFeature } from "@logosid/ui";
import shapes from "../data/southeast-asia.json";
import { Col, definePage } from "../lib/page";

const features = shapes as unknown as GeoFeature[];
// Invented figures, keyed by the ISO numeric code that is each feature's id.
const libraries: Record<string, number> = { "360": 412, "458": 138, "608": 174, "764": 96, "704": 121, "104": 22, "116": 31, "702": 18, "626": 9, "598": 14 };
const nameOf = (id: string) => String(features.find((f) => f.id === id)?.properties?.name);

export function Choropleth() {
  return (
    <ChartFrame title="Partner libraries by country" description="Sample data. Countries without a figure are grey." table={{ columns: ["Country", "Libraries"], rows: Object.entries(libraries).map(([id, n]) => [nameOf(id), n]) }} footer="Shapes: Natural Earth.">
      <GeoMap label="Partner libraries by country" features={features} values={libraries} valueLabel="Libraries" />
    </ChartFrame>
  );
}

export function Selectable() {
  const [selected, setSelected] = React.useState<string | null>("360");
  return (
    <Col>
      <GeoMap label="Choose a country" features={features} values={libraries} valueLabel="Libraries" thresholds={[25, 100, 200]} selected={selected} onSelectedChange={setSelected} />
      <Text size="sm" tone="muted" role="status">
        {selected ? `${nameOf(selected)}: ${libraries[selected] ?? "no"} libraries` : "Nothing selected"}
      </Text>
    </Col>
  );
}

export default definePage({
  title: "Region map",
  summary: "Colours regions by a number (a choropleth), drawn straight from GeoJSON with no tiles and no map library.",
  components: ["GeoMap"],
  demos: [
    { id: "Choropleth", title: "A choropleth in a chart frame", description: "The colour runs from light to dark on one hue, in rounded steps. The frame adds the table of the same numbers.", render: Choropleth },
    { id: "Selectable", title: "Selectable regions, custom thresholds", description: "Pass thresholds to set the class boundaries yourself, and onSelectedChange to make regions selectable.", render: Selectable },
  ],
  usage: [
    "Map rates, not raw counts, when regions differ in size or population; otherwise the map mostly shows where people live.",
    "Large regions dominate the picture. Pair the map with a ranked BarList so small regions are not lost.",
    "Regions without data are drawn grey and labelled “No data”. Never colour them as zero.",
    "Pass the features array of a GeoJSON FeatureCollection. Simplify the shapes first; a regional map rarely needs more than a few thousand points.",
  ],
  a11y: [
    "The map is one tab stop. The arrow keys move to the neighbouring region in that direction, and its name and value are announced.",
    "Light steps of the ramp do not reach 3 to 1 against the page, so regions are separated by outlines and the value is always available as text: in the tooltip, in the announcement, and in the table you provide.",
    "The colour scale has a legend with its boundaries written out.",
  ],
  keyboard: [
    ["↑ / ↓ / ← / →", "Moves to the nearest region in that direction"],
    ["Enter / Space", "Selects the region, when regions are selectable"],
    ["Escape", "Hides the tooltip"],
  ],
});
