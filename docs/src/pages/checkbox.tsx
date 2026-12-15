import * as React from "react";
import { Checkbox, CheckboxGroup, RadioGroup, Switch } from "@logosid/ui";
import { Col, definePage } from "../lib/page";

export function Checkboxes() {
  const all = ["Books", "Photographs", "Recordings"];
  const [picked, setPicked] = React.useState(["Books"]);
  return (
    <Col gap={10}>
      <Checkbox label="All formats" checked={picked.length === all.length} indeterminate={picked.length > 0 && picked.length < all.length} onChange={(e) => setPicked(e.target.checked ? all : [])} />
      <div style={{ display: "grid", gap: 10, paddingLeft: 32 }}>
        {all.map((f) => (
          <Checkbox key={f} label={f} checked={picked.includes(f)} onChange={(e) => setPicked(e.target.checked ? [...picked, f] : picked.filter((x) => x !== f))} />
        ))}
      </div>
      <Checkbox label="Send me the monthly letter" description="One email a month. Unsubscribe at any time." />
      <Checkbox label="Unavailable" disabled />
    </Col>
  );
}

export function CheckGroup() {
  return (
    <CheckboxGroup
      label="Notify me about"
      hint="Choose any."
      defaultValue={["classes"]}
      options={[
        { value: "classes", label: "New classes" },
        { value: "books", label: "New books in the library" },
        { value: "events", label: "Events near me" },
      ]}
    />
  );
}

export function Radios() {
  return (
    <RadioGroup
      label="Delivery"
      name="delivery"
      defaultValue="post"
      options={[
        { value: "post", label: "By post", description: "Five to seven working days." },
        { value: "pickup", label: "Collect at the reading room", description: "Ready the next working day." },
        { value: "scan", label: "Digital copy", disabled: true },
      ]}
    />
  );
}

export function Cards() {
  return (
    <RadioGroup
      label="Membership"
      name="plan"
      variant="cards"
      defaultValue="reader"
      options={[
        { value: "reader", label: "Reader", description: "Free. Read everything that is open access." },
        { value: "member", label: "Member", description: "Rp 50,000 a month. Members' collections and classes." },
        { value: "patron", label: "Patron", description: "Rp 250,000 a month. Supports digitisation." },
      ]}
    />
  );
}

export function Switches() {
  return (
    <Col gap={12} max={420}>
      <Switch label="Show records without a date" defaultChecked />
      <Switch label="Email receipts" description="Sent after every donation." />
      <Switch label="Compact rows" size="sm" labelPosition="start" />
    </Col>
  );
}

export default definePage({
  title: "Checkbox, radio, switch",
  summary: "Real inputs with a custom look. Checkboxes for any number of choices, radios for exactly one, a switch for a setting that applies at once.",
  components: ["Checkbox", "CheckboxGroup", "Radio", "RadioGroup", "Switch"],
  demos: [
    { id: "Checkboxes", title: "Checkbox", description: "With a description, a disabled state, and the indeterminate state of a parent.", render: Checkboxes },
    { id: "CheckGroup", title: "Checkbox group", render: CheckGroup },
    { id: "Radios", title: "Radio group", render: Radios },
    { id: "Cards", title: "As cards", description: "The same radio group with larger targets, for a few important options.", render: Cards },
    { id: "Switches", title: "Switch", render: Switches },
  ],
  usage: ["Use a switch only when the change takes effect immediately. In a form with a Save button, use a checkbox.", "With more than about seven options, use a Select or Combobox instead of radios."],
  a11y: [
    "Groups are a <fieldset> with a <legend>, so the question is announced with each option.",
    "The whole label is the click target, and on touch screens rows grow to 44 pixels.",
    "Checked states are drawn with a mark or a moved thumb as well as a colour.",
    "Switch is a checkbox with role switch, announced as on or off.",
  ],
  keyboard: [
    ["Space", "Toggles a checkbox or switch"],
    ["↑ / ↓ / ← / →", "Moves the choice within a radio group"],
  ],
});
