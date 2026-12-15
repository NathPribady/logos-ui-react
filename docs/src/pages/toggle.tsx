import * as React from "react";
import { Chip, IconHeart, SegmentedControl, Toggle, ToggleGroup } from "@logosid/ui";
import { Col, Row, definePage } from "../lib/page";

export function Toggles() {
  return (
    <Row>
      <Toggle aria-label="Favourite" defaultPressed>
        <IconHeart size={16} />
      </Toggle>
      <Toggle variant="outline">Show map</Toggle>
      <Toggle variant="outline" size="sm">
        Only open access
      </Toggle>
    </Row>
  );
}

export function Segmented() {
  const [view, setView] = React.useState("list");
  const [period, setPeriod] = React.useState("all");
  return (
    <Col>
      <SegmentedControl
        label="View"
        value={view}
        onValueChange={setView}
        options={[
          { value: "list", label: "List" },
          { value: "grid", label: "Grid" },
          { value: "map", label: "Map" },
        ]}
      />
      <SegmentedControl
        label="Period"
        variant="pills"
        value={period}
        onValueChange={setPeriod}
        options={[
          { value: "all", label: "All years", count: 482 },
          { value: "1950", label: "1950s", count: 96 },
          { value: "1960", label: "1960s", count: 231 },
          { value: "1970", label: "1970s", count: 155 },
        ]}
      />
    </Col>
  );
}

export function Group() {
  const [types, setTypes] = React.useState(["book"]);
  return (
    <ToggleGroup
      label="Record types"
      variant="pills"
      value={types}
      onValueChange={setTypes}
      options={[
        { value: "book", label: "Books" },
        { value: "photo", label: "Photographs" },
        { value: "audio", label: "Recordings" },
        { value: "paper", label: "Newspapers" },
      ]}
    />
  );
}

export function Chips() {
  const [filters, setFilters] = React.useState(["Yogyakarta", "1960s", "Photographs"]);
  const [on, setOn] = React.useState(true);
  return (
    <Col>
      <Row gap={8}>
        {filters.map((f) => (
          <Chip key={f} onRemove={() => setFilters(filters.filter((x) => x !== f))} removeLabel={`Remove filter ${f}`}>
            {f}
          </Chip>
        ))}
        {filters.length === 0 && <span>No filters. Reload the page to bring them back.</span>}
      </Row>
      <Row gap={8}>
        <Chip selected={on} onSelectedChange={setOn}>
          Open access
        </Chip>
        <Chip href="?p=toggle" count={48}>
          Women's movement
        </Chip>
        <Chip size="sm">Small, static</Chip>
      </Row>
    </Col>
  );
}

export default definePage({
  title: "Toggle and chips",
  summary: "Controls that stay on or off: a single toggle, one choice from a few, several choices from a few, and chips for filters and topics.",
  components: ["Toggle", "SegmentedControl", "ToggleGroup", "Chip"],
  demos: [
    { id: "Toggles", title: "Toggle", description: "A button with a pressed state.", render: Toggles },
    { id: "Segmented", title: "Segmented control", description: "Exactly one option is chosen. It is a radio group, so the arrow keys move the choice. The pills variant wraps and can show counts.", render: Segmented },
    { id: "Group", title: "Toggle group", description: "Any number of options can be on.", render: Group },
    { id: "Chips", title: "Chip", description: "Removable for active filters, selectable for quick filters, or a link to a topic.", render: Chips },
  ],
  usage: ["Use a segmented control for two to five short options that change the view at once. For settings saved with a form, use radio buttons.", "A toggle changes something immediately. If it only takes effect after Save, use a checkbox."],
  a11y: ["Toggle and ToggleGroup use aria-pressed; SegmentedControl is a radiogroup with roving focus.", "The chosen state is shown with a filled background, not only a colour change, so it survives greyscale and forced-colours modes.", "A chip's remove button has its own accessible name; pass removeLabel to name what is removed."],
  keyboard: [
    ["Space / Enter", "Presses a toggle or chip"],
    ["← / →", "Moves the choice in a segmented control"],
    ["Tab", "Moves between the buttons of a toggle group"],
  ],
});
