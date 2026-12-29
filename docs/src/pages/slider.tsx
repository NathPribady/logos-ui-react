import * as React from "react";
import { Field, RangeSlider, Slider } from "@logosid/ui";
import { Col, definePage } from "../lib/page";
import { years } from "../lib/sample";

export function Basic() {
  const [volume, setVolume] = React.useState(40);
  return (
    <Col max={420}>
      <Field label="Volume">
        <Slider value={volume} onValueChange={setVolume} showValue valueFormat={(v) => `${v}%`} />
      </Field>
      <Field label="Text size">
        <Slider min={14} max={22} step={2} defaultValue={16} showValue valueFormat={(v) => `${v} px`} />
      </Field>
    </Col>
  );
}

export function Range() {
  const [range, setRange] = React.useState<[number, number]>([1958, 1972]);
  return (
    <Col max={520}>
      <RangeSlider label="Years" min={1950} max={1994} value={range} onValueChange={setRange} histogram={years.map((y) => y.records)} showValues names={["from", "to"]} />
    </Col>
  );
}

export default definePage({
  title: "Slider",
  summary: "Picks a number, or a range between two numbers, by dragging. The range slider can show how the data is spread behind the track.",
  components: ["Slider", "RangeSlider"],
  demos: [
    { id: "Basic", title: "Slider", render: Basic },
    { id: "Range", title: "Range slider with a histogram", description: "The bars show records per year, so people can see where the data is before they filter. Bars outside the range fade.", render: Range },
  ],
  usage: ["Use a slider when an approximate value is fine. For an exact number, offer a NumberInput as well.", "Always show the current value: the thumb's position alone is hard to read."],
  a11y: [
    "Both are native range inputs, so touch, keyboard and screen readers work as the platform intends; valueFormat sets what is announced.",
    "RangeSlider is two labelled inputs (“Years, from” and “Years, to”) that cannot cross.",
    "On touch screens the thumb grows from 20 to 28 pixels and the track's touch area to 32.",
    "A press on the track moves the thumb there, the nearer one of two, so nothing has to be dragged (WCAG 2.5.7).",
  ],
  keyboard: [
    ["← / → / ↑ / ↓", "Changes the value by one step"],
    ["Page Up / Page Down", "Changes the value by a larger step"],
    ["Home / End", "Jumps to the minimum or maximum"],
  ],
});
