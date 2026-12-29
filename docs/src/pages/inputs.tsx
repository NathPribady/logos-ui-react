import * as React from "react";
import { Field, InputOTP, Kbd, NumberInput, PasswordInput, SearchInput, Text } from "@logosid/ui";
import { Col, definePage } from "../lib/page";

export function Search() {
  const [value, setValue] = React.useState("");
  const [searched, setSearched] = React.useState("");
  return (
    <Col max={420}>
      <form role="search" onSubmit={(e) => e.preventDefault()}>
        <SearchInput aria-label="Search the catalogue" placeholder="Search the catalogue" value={value} onValueChange={setValue} onSearch={setSearched} endSlot={<Kbd>/</Kbd>} />
      </form>
      <SearchInput size="lg" aria-label="Search, large" placeholder="Title, person or place" loading />
      <Text size="sm" tone="muted">
        {searched ? `Last search: ${searched}` : "Type and press Enter."}
      </Text>
    </Col>
  );
}

export function Password() {
  return (
    <Col max={420}>
      <Field label="Password" hint="At least 12 characters.">
        <PasswordInput autoComplete="new-password" minLength={12} />
      </Field>
    </Col>
  );
}

export function Numbers() {
  const [amount, setAmount] = React.useState<number | null>(50000);
  return (
    <Col max={260}>
      <Field label="Copies">
        <NumberInput defaultValue={1} min={1} max={20} />
      </Field>
      <Field label="Donation" hint="Steps of Rp 10,000.">
        <NumberInput value={amount} onValueChange={setAmount} min={10000} step={10000} valueFormat={(v) => `Rp ${v.toLocaleString("id-ID")}`} />
      </Field>
    </Col>
  );
}

export function OneTimeCode() {
  const [done, setDone] = React.useState("");
  return (
    <Col>
      <Field label="Verification code" hint="We sent six digits to your phone.">
        <InputOTP groupSize={3} onComplete={setDone} />
      </Field>
      <Text size="sm" tone="muted" role="status">
        {done ? `Code entered: ${done}` : "Try typing or pasting 123456."}
      </Text>
    </Col>
  );
}

export default definePage({
  title: "Search, password, number, code",
  summary: "Four inputs with a job: a search box that clears, a password you can check, a number with steppers, and a one-time code.",
  components: ["SearchInput", "PasswordInput", "NumberInput", "InputOTP"],
  demos: [
    { id: "Search", title: "Search input", description: "Escape or the clear button empties it. Put it in a form with role search.", render: Search },
    { id: "Password", title: "Password input", render: Password },
    { id: "Numbers", title: "Number input", description: "Type, or step with the buttons and arrow keys. format changes how the value is shown when the field is not being edited.", render: Numbers },
    { id: "OneTimeCode", title: "One-time code", description: "A single real input sits behind the boxes, so pasting, SMS autofill and screen readers behave as with any text field.", render: OneTimeCode },
  ],
  a11y: [
    "PasswordInput lets people reveal what they typed and never blocks paste or password managers (WCAG 3.3.8).",
    "NumberInput is a spinbutton: the value, minimum and maximum are exposed, and the − and + buttons are extra pointer targets outside the tab order.",
    "InputOTP sets autocomplete to one-time-code and uses the numeric keypad on phones.",
  ],
  keyboard: [
    ["Escape", "Clears a search input"],
    ["↑ / ↓", "Steps a number input"],
    ["Page Up / Page Down", "Steps a number input by ten steps"],
    ["Home / End", "Jumps to the minimum or maximum"],
  ],
});
