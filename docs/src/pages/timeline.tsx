import * as React from "react";
import { Button, IconCheck, Stepper, Timeline, TimelineItem } from "@logosid/ui";
import { Col, Row, definePage } from "../lib/page";

export function Chronology() {
  return (
    <Col max={560}>
      <Timeline>
        <TimelineItem time="12 March 1961" dateTime="1961-03-12" title="Workers at two presses vote to strike" tone="primary">
          The vote follows three months of talks over night-shift pay.
        </TimelineItem>
        <TimelineItem time="15 March 1961" dateTime="1961-03-15" title="Four dailies fail to appear">
          Typesetters at the remaining presses refuse to handle transferred work.
        </TimelineItem>
        <TimelineItem time="2 April 1961" dateTime="1961-04-02" title="Agreement signed" tone="success" icon={<IconCheck size={16} />}>
          Night work is paid at time and a half. Printing resumes the next morning.
        </TimelineItem>
      </Timeline>
    </Col>
  );
}

export function Compact() {
  return (
    <Timeline density="compact">
      <TimelineItem time="1952" title="Collection founded" />
      <TimelineItem time="1964" title="First catalogue printed" />
      <TimelineItem time="1998" title="Reading room opens to the public" />
      <TimelineItem time="2019" title="Digitisation begins" />
    </Timeline>
  );
}

export function Steps() {
  const [step, setStep] = React.useState(1);
  const steps = [{ label: "Amount" }, { label: "Your details", description: "Name and email" }, { label: "Payment" }, { label: "Done" }];
  return (
    <Col>
      <Stepper label="Donation progress" steps={steps} current={step} onStepClick={setStep} />
      <Row>
        <Button variant="outline" size="sm" disabled={step === 0} onClick={() => setStep(step - 1)}>
          Back
        </Button>
        <Button size="sm" disabled={step === steps.length - 1} onClick={() => setStep(step + 1)}>
          Continue
        </Button>
      </Row>
    </Col>
  );
}

export function VerticalSteps() {
  return <Stepper label="Request status" orientation="vertical" current={2} steps={[{ label: "Request received", description: "3 June" }, { label: "Items located", description: "4 June" }, { label: "Scanning", description: "In progress" }, { label: "Ready to download" }]} />;
}

export default definePage({
  title: "Timeline and stepper",
  summary: "A timeline tells what happened, in order. A stepper shows where someone is in a short process.",
  components: ["Timeline", "TimelineItem", "Stepper"],
  demos: [
    { id: "Chronology", title: "Timeline", render: Chronology },
    { id: "Compact", title: "Compact timeline", render: Compact },
    { id: "Steps", title: "Stepper", description: "Completed steps can be made clickable to go back. On phones the horizontal stepper stacks.", render: Steps },
    { id: "VerticalSteps", title: "Vertical stepper", render: VerticalSteps },
  ],
  a11y: [
    "Both are ordered lists, so the number of entries and the order are announced.",
    "Dates are <time> elements; pass dateTime for a machine-readable value.",
    "The stepper marks the current step with aria-current and says “completed” for finished ones; state is shown by a check mark and weight as well as colour.",
  ],
});
