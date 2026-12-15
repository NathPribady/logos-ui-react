import * as React from "react";
import { Button, Checkbox, Field, Fieldset, Form, Input, NativeSelect, Textarea, toast } from "@logosid/ui";
import { Col, Row, definePage } from "../lib/page";

export function Basic() {
  return (
    <Col max={420}>
      <Field label="Full name" required>
        <Input name="name" autoComplete="name" />
      </Field>
      <Field label="Email" hint="We only use it to send your reading-room pass.">
        <Input type="email" name="email" autoComplete="email" />
      </Field>
      <Field label="Membership number" optional error="This number is not in our records. Check the six digits on your card.">
        <Input name="member" defaultValue="12345" inputMode="numeric" />
      </Field>
    </Col>
  );
}

export function Validation() {
  return (
    <Form
      style={{ maxWidth: 420 }}
      onSubmit={(data) => {
        toast.success(`Request sent for ${data.get("name")}`);
      }}
    >
      <Col>
        <Field label="Full name" required>
          <Input name="name" autoComplete="name" minLength={2} />
        </Field>
        <Field label="Email" required>
          <Input type="email" name="email" autoComplete="email" />
        </Field>
        <Field label="Purpose of visit" required>
          <NativeSelect
            name="purpose"
            placeholder="Choose one"
            options={[
              { value: "research", label: "Research" },
              { value: "teaching", label: "Teaching" },
              { value: "family", label: "Family history" },
            ]}
          />
        </Field>
        <Field label="What would you like to see?" hint="Titles or shelf marks, if you know them.">
          <Textarea name="request" autoResize rows={3} />
        </Field>
        <Checkbox name="terms" required label="I have read the reading-room rules" />
        <Row>
          <Button type="submit">Send request</Button>
        </Row>
      </Col>
    </Form>
  );
}

export function Groups() {
  return (
    <Fieldset legend="Postal address" hint="For sending copies you order.">
      <Col max={420}>
        <Field label="Street and number">
          <Input autoComplete="address-line1" />
        </Field>
        <Row align="start">
          <div style={{ flex: "1 1 120px" }}>
            <Field label="Postcode">
              <Input autoComplete="postal-code" inputMode="numeric" />
            </Field>
          </div>
          <div style={{ flex: "2 1 180px" }}>
            <Field label="City">
              <Input autoComplete="address-level2" />
            </Field>
          </div>
        </Row>
      </Col>
    </Fieldset>
  );
}

export default definePage({
  title: "Field and form",
  summary: "Field ties a label, a hint and an error to one control. Form adds validation that speaks your language and sends focus to the first problem.",
  components: ["Field", "Fieldset", "Form", "Label"],
  demos: [
    { id: "Basic", title: "Label, hint and error", description: "Wrap any single control. Field gives it an id, connects the hint and error with aria-describedby, and marks it invalid when there is an error.", render: Basic },
    { id: "Validation", title: "Validation", description: "Submit this form empty. Native constraints (required, type, minLength) are checked, each message appears under its field, and focus moves to the first invalid one.", render: Validation },
    { id: "Groups", title: "Fieldset", description: "Groups related fields under a legend.", render: Groups },
  ],
  usage: [
    "Write errors that say what to do: “Enter a date after today”, not “Invalid”.",
    "Mark the less common case. If most fields are required, mark the optional ones.",
    "Put hints under the label before the user types, not in placeholders: placeholders vanish and often fail contrast.",
    "Set autocomplete on personal fields so browsers can fill them (WCAG 1.3.5).",
  ],
  a11y: [
    "The label is a real <label> bound to the control; clicking it focuses the control.",
    "Errors are text with an icon, linked to the field, and the field gets aria-invalid. Colour is never the only signal.",
    "Form turns off the browser's own bubbles (they cannot be styled or translated) and shows the same constraint messages inline, from LocaleProvider.",
    "Required fields show an asterisk with the word “required” for screen readers.",
  ],
});
