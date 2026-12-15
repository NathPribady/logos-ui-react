import * as React from "react";
import { Button, Text, Trace, TraceStep } from "@logosid/ui";
import { Col, Row, definePage } from "../lib/page";

export function Steps() {
  return (
    <Col max={520}>
      <Trace label="Import of the cooperative's papers">
        <TraceStep title="Uploaded 42 scans" description="1.3 GB" />
        <TraceStep title="Read the text on each page" description="3 minutes" />
        <TraceStep status="running" title="Matching names and places" description="28 of 42 pages" />
        <TraceStep status="pending" title="Publish the records" />
      </Trace>
    </Col>
  );
}

export function WithDetail() {
  return (
    <Col max={520}>
      <Trace label="How the answer was found">
        <TraceStep title="Searched the archive" description="12 records" defaultOpen>
          <Trace label="Searches">
            <TraceStep title="“market women cooperative 1957”" description="9 records" />
            <TraceStep title="“koperasi wanita pasar Semarang”" description="3 records" />
          </Trace>
        </TraceStep>
        <TraceStep title="Read three documents">
          <Text size="sm">Annual report 1957, minutes of the March meeting, and a newspaper notice. All sample content.</Text>
        </TraceStep>
        <TraceStep status="failed" title="Open the membership ledger" description="No permission">
          <Text size="sm">The ledger is restricted to members. Sign in to include it.</Text>
        </TraceStep>
      </Trace>
    </Col>
  );
}

const stages = ["Check the files", "Read the text", "Match names and places", "Publish"];

export function Live() {
  const [at, setAt] = React.useState(1);
  return (
    <Col max={520} gap={16}>
      <Trace label="Import steps">
        {stages.map((title, i) => (
          <TraceStep key={title} title={title} status={i < at ? "done" : i === at ? "running" : "pending"} />
        ))}
      </Trace>
      <Row>
        <Button variant="outline" size="sm" disabled={at >= stages.length} onClick={() => setAt((a) => a + 1)}>
          Finish this step
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setAt(0)}>
          Start again
        </Button>
      </Row>
    </Col>
  );
}

export default definePage({
  title: "Step log",
  summary: "A compact list of what a process did, is doing and has still to do: an import, a search, a review.",
  components: ["Trace", "TraceStep"],
  demos: [
    { id: "Steps", title: "States", description: "A step is done unless you say it is running, pending or failed.", render: Steps },
    { id: "WithDetail", title: "Steps that open", description: "Children become detail the reader can open. A log inside a step nests.", render: WithDetail },
    { id: "Live", title: "A process in progress", render: Live },
  ],
  usage: ["Use Timeline for things that happened on dates, Stepper for steps the person takes, and the step log for work a system does for them.", "Keep titles short and put counts or durations in the description."],
  a11y: ["It is an ordered list. Each step's state is also given in words for screen readers, so it never depends on the icon or its colour.", "A step with detail is a native disclosure: Enter or Space opens it.", "The running step is marked busy."],
  keyboard: [["Enter or Space", "Opens or closes a step that has detail"]],
});
