import * as React from "react";
import { Combobox, Field, IconSearch, MultiSelect, Text, type SelectOption } from "@logosid/ui";
import { Col, definePage } from "../lib/page";
import { places, records } from "../lib/sample";

const cities: SelectOption[] = places.map((p) => ({ value: p.name, label: p.name }));

export function Basic() {
  const [city, setCity] = React.useState<string | null>("Yogyakarta");
  return (
    <Col max={360}>
      <Field label="City">
        <Combobox options={cities} value={city} onValueChange={setCity} placeholder="Type to filter" />
      </Field>
      <Text size="sm" tone="muted">
        Value: {city ?? "none"}
      </Text>
    </Col>
  );
}

export function Remote() {
  const [text, setText] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [results, setResults] = React.useState<SelectOption[]>([]);
  // Stands in for a request to your search API.
  React.useEffect(() => {
    if (!text.trim()) return setResults([]);
    setLoading(true);
    const timer = setTimeout(() => {
      setResults(records.filter((r) => r.title.toLowerCase().includes(text.toLowerCase())).map((r) => ({ value: r.id, label: r.title, description: `${r.type}, ${r.place}, ${r.year}` })));
      setLoading(false);
    }, 400);
    return () => clearTimeout(timer);
  }, [text]);
  return (
    <Col max={460}>
      <Field label="Find a record" hint="Try “harbour” or “women”.">
        <Combobox options={results} filter={false} inputValue={text} onInputValueChange={setText} loading={loading} startIcon={<IconSearch size={16} />} emptyText={text ? "No records match" : "Start typing a title"} allowCustomValue />
      </Field>
    </Col>
  );
}

export function Multi() {
  const [tags, setTags] = React.useState(["Yogyakarta", "Surabaya"]);
  return (
    <Col max={460}>
      <Field label="Places" hint="Backspace removes the last one.">
        <MultiSelect options={cities} value={tags} onValueChange={setTags} placeholder="Add a place" />
      </Field>
      <Field label="Keywords" hint="Type a new word and press Enter to create it.">
        <MultiSelect allowCustomValue defaultValue={["labour", "education"]} options={["labour", "education", "press", "trade", "music"].map((k) => ({ value: k, label: k }))} />
      </Field>
    </Col>
  );
}

export default definePage({
  title: "Combobox",
  summary: "A text field that filters a list as you type: an autocomplete for one value, or a tag field for several.",
  components: ["Combobox", "MultiSelect"],
  demos: [
    { id: "Basic", title: "Combobox", description: "Matching ignores case and accents.", render: Basic },
    { id: "Remote", title: "Search suggestions", description: "Pass filter={false} and your own results to use it as a search-as-you-type field. allowCustomValue keeps whatever was typed.", render: Remote },
    { id: "Multi", title: "Multi-select", render: Multi },
  ],
  a11y: [
    "The editable combobox pattern with list autocomplete: focus stays in the input and the highlighted option is announced through aria-activedescendant.",
    "The number of results and the empty state are part of the listbox, so they are read out.",
    "Selected tags are buttons with a name such as “Remove Yogyakarta”.",
  ],
  keyboard: [
    ["↓ / ↑", "Opens the list and moves the highlight"],
    ["Enter", "Chooses the highlighted option"],
    ["Escape", "Closes the list; pressed again, clears the field"],
    ["Backspace", "In an empty multi-select, removes the last tag"],
  ],
});
