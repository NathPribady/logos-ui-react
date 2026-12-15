import * as React from "react";
import { Field, IconBook, IconImage, IconMusic, Select } from "@logosid/ui";
import { Col, definePage } from "../lib/page";
import { places } from "../lib/sample";

export function Basic() {
  const [value, setValue] = React.useState("photo");
  return (
    <Col max={360}>
      <Field label="Format">
        <Select
          value={value}
          onValueChange={setValue}
          options={[
            { value: "book", label: "Book", description: "Printed and bound", icon: <IconBook size={16} /> },
            { value: "photo", label: "Photograph", description: "Prints, negatives, slides", icon: <IconImage size={16} /> },
            { value: "audio", label: "Recording", description: "Tape, disc, digital", icon: <IconMusic size={16} /> },
          ]}
        />
      </Field>
    </Col>
  );
}

export function Grouped() {
  const west = ["Banda Aceh", "Medan", "Padang", "Palembang", "Jakarta", "Bandung", "Semarang", "Yogyakarta", "Surabaya", "Pontianak"];
  return (
    <Col max={360}>
      <Field label="City" hint="Type a letter to jump to a city.">
        <Select name="city" placeholder="Choose a city" options={places.map((p) => ({ value: p.name, label: p.name, group: west.includes(p.name) ? "West" : "East" }))} />
      </Field>
    </Col>
  );
}

export default definePage({
  title: "Select",
  summary: "Chooses one option from a list. Unlike the native select, options can carry icons, descriptions and groups.",
  components: ["Select"],
  demos: [
    { id: "Basic", title: "With icons and descriptions", render: Basic },
    { id: "Grouped", title: "Grouped, with type-ahead", render: Grouped },
  ],
  usage: ["For plain text options, NativeSelect is lighter and gives phones their own picker.", "From about fifteen options, use Combobox so people can type to filter."],
  a11y: [
    "The select-only combobox pattern: the button has role combobox and controls a listbox; the highlighted option is tracked with aria-activedescendant while focus stays on the button.",
    "The current option is marked with a check and a brand bar, not just a tint.",
    "With name, the value posts with a form through a hidden input.",
  ],
  keyboard: [
    ["Enter / Space / ↓", "Opens the list"],
    ["↑ / ↓", "Moves the highlight"],
    ["Home / End", "Jumps to the first or last option"],
    ["A–Z", "Jumps to the next option starting with the typed letters"],
    ["Enter", "Chooses the highlighted option"],
    ["Escape", "Closes without changing the value"],
  ],
});
