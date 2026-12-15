import { Field, IconSearch, Input, InputAddon, InputGroup, NativeSelect, Textarea } from "@logosid/ui";
import { Col, definePage } from "../lib/page";

export function Sizes() {
  return (
    <Col max={420}>
      <Input size="sm" aria-label="Small" placeholder="Small" />
      <Input aria-label="Medium" placeholder="Medium" />
      <Input size="lg" aria-label="Large" placeholder="Large, for a page's main search" />
    </Col>
  );
}

export function States() {
  return (
    <Col max={420}>
      <Input aria-label="Disabled" disabled defaultValue="Disabled" />
      <Input aria-label="Read only" readOnly defaultValue="Read only" />
      <Input aria-label="Invalid" invalid defaultValue="Invalid value" />
    </Col>
  );
}

export function Groups() {
  return (
    <Col max={420}>
      <Field label="Website">
        <InputGroup>
          <InputAddon>https://</InputAddon>
          <Input placeholder="example.org" />
        </InputGroup>
      </Field>
      <Field label="Monthly donation">
        <InputGroup>
          <InputAddon>Rp</InputAddon>
          <Input inputMode="numeric" defaultValue="50.000" />
          <InputAddon>per month</InputAddon>
        </InputGroup>
      </Field>
      <Field label="Shelf mark">
        <InputGroup>
          <InputAddon>
            <IconSearch size={16} />
          </InputAddon>
          <Input placeholder="KITLV 1234" />
        </InputGroup>
      </Field>
    </Col>
  );
}

export function TextArea() {
  return (
    <Col max={420}>
      <Field label="Notes" hint="Grows as you type.">
        <Textarea autoResize rows={2} defaultValue="The second reel is damaged near the start." />
      </Field>
    </Col>
  );
}

export function Native() {
  return (
    <Col max={420}>
      <Field label="Language of the record">
        <NativeSelect
          placeholder="Any language"
          options={[
            { value: "id", label: "Indonesian" },
            { value: "jv", label: "Javanese" },
            { value: "nl", label: "Dutch" },
            { value: "en", label: "English" },
          ]}
        />
      </Field>
    </Col>
  );
}

export default definePage({
  title: "Input",
  summary: "Text fields, multi-line text, add-ons, and the browser's own select.",
  imports: ["Input", "Textarea", "InputGroup", "InputAddon", "NativeSelect"],
  components: ["Input", "Textarea", "NativeSelect"],
  demos: [
    { id: "Sizes", title: "Sizes", render: Sizes },
    { id: "States", title: "States", render: States },
    { id: "Groups", title: "With add-ons", description: "InputGroup joins an input with text or icons before or after it.", render: Groups },
    { id: "TextArea", title: "Textarea", render: TextArea },
    { id: "Native", title: "Native select", description: "Opens the platform's own picker, which is the best experience on phones. Reach for Select only when options need icons or descriptions.", render: Native },
  ],
  a11y: [
    "The border is dark enough (3 to 1) to show where the field is without relying on its background.",
    "On touch screens the text is 16 pixels, so iOS does not zoom in when a field is focused.",
    "Always give a field a visible label with Field. A placeholder is not a label.",
  ],
});
