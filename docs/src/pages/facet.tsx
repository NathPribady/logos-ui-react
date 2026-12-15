import * as React from "react";
import { FacetGroup, FacetList, RangeSlider } from "@logosid/ui";
import { definePage } from "../lib/page";
import { places, recordTypes, records, years } from "../lib/sample";

export function Sidebar() {
  const [types, setTypes] = React.useState<string[]>(["Photograph"]);
  const [cities, setCities] = React.useState<string[]>([]);
  const [access, setAccess] = React.useState<string[]>([]);
  const [range, setRange] = React.useState<[number, number]>([1950, 1994]);
  const count = (key: "type" | "place", value: string) => records.filter((r) => r[key] === value).length;
  return (
    <div style={{ maxWidth: 300 }}>
      <FacetGroup title="Type" activeCount={types.length} onClear={() => setTypes([])}>
        <FacetList label="Type" value={types} onValueChange={setTypes} options={recordTypes.map((t) => ({ value: t, label: t, count: count("type", t) }))} />
      </FacetGroup>
      <FacetGroup title="Place" activeCount={cities.length} onClear={() => setCities([])}>
        <FacetList label="Place" searchable limit={5} value={cities} onValueChange={setCities} options={places.map((p) => ({ value: p.name, label: p.name, count: count("place", p.name) }))} />
      </FacetGroup>
      <FacetGroup title="Years" activeCount={range[0] !== 1950 || range[1] !== 1994 ? 1 : 0} onClear={() => setRange([1950, 1994])}>
        <RangeSlider label="Years" min={1950} max={1994} value={range} onValueChange={setRange} histogram={years.map((y) => y.records)} showValues />
      </FacetGroup>
      <FacetGroup title="Access" defaultOpen={false} activeCount={access.length}>
        <FacetList
          label="Access"
          single
          value={access}
          onValueChange={setAccess}
          options={[
            { value: "open", label: "Open access", count: 11 },
            { value: "members", label: "Members", count: 5 },
          ]}
        />
      </FacetGroup>
    </div>
  );
}

export function Links() {
  return (
    <div style={{ maxWidth: 300 }}>
      <FacetList
        label="Type"
        value={["Document"]}
        getHref={(value, selected) => `?p=facet#${selected ? "" : value.toLowerCase()}`}
        options={recordTypes.map((t) => ({ value: t, label: t, count: records.filter((r) => r.type === t).length }))}
      />
    </div>
  );
}

export default definePage({
  title: "Facets",
  summary: "The filter sidebar of a search page: collapsible groups of options with result counts.",
  components: ["FacetGroup", "FacetList"],
  demos: [
    { id: "Sidebar", title: "A filter sidebar", description: "Checkboxes for any number of values, a search box and “Show all” for long lists, a range slider for years, radios for a single choice.", render: Sidebar },
    { id: "Links", title: "Filters as links", description: "On server-rendered pages each filter is a URL. Pass getHref and the options become links; the current ones are marked with aria-current.", render: Links },
  ],
  usage: ["Show counts so people do not filter down to nothing.", "On phones, put the sidebar in a Sheet or Drawer opened by a “Filters” button.", "Echo active filters above the results as removable Chips."],
  a11y: [
    "Each group is a native <details>, so it works before JavaScript loads and its options are found by in-page search.",
    "The options are a fieldset named after the group; counts are read after each label.",
    "The number of active filters is shown as a badge and spoken as “2 selected”.",
  ],
});
