import * as React from "react";
import { Button, Meter, Progress, ProgressRing, Skeleton, Spinner } from "@logosid/ui";
import { Col, Row, definePage } from "../lib/page";

export function Bars() {
  const [value, setValue] = React.useState(35);
  return (
    <Col max={420}>
      <Progress value={value} label="Uploading scans" />
      <Progress label="Preparing the download" />
      <Row>
        <Button size="sm" variant="outline" onClick={() => setValue((v) => (v >= 100 ? 0 : v + 15))}>
          Advance
        </Button>
      </Row>
    </Col>
  );
}

export function Rings() {
  return (
    <Row gap={20}>
      <ProgressRing value={72} label="Digitised" />
      <ProgressRing value={72} size={72} thickness={6} label="Digitised">
        72%
      </ProgressRing>
      <ProgressRing size={32} label="Loading" />
    </Row>
  );
}

export function Meters() {
  return (
    <Col max={420}>
      <Meter label="Storage used" value={64} valueLabel="64 of 100 GB" />
      <Meter label="Monthly goal" value={8.2} max={10} tone="success" valueLabel="Rp 8.2 of 10 million" />
      <Meter label="Seats taken today" value={19} max={20} tone="warning" valueLabel="19 of 20" size="sm" />
    </Col>
  );
}

export function Loading() {
  return (
    <Row gap={24} align="start">
      <Row>
        <Spinner size="sm" />
        <Spinner />
        <Spinner size="lg" label="Loading records" />
      </Row>
      <div style={{ display: "flex", gap: 12, flex: "1 1 240px", maxWidth: 360 }}>
        <Skeleton shape="circle" width={40} height={40} />
        <div style={{ flex: 1, display: "grid", gap: 8 }}>
          <Skeleton shape="text" width="70%" />
          <Skeleton shape="text" />
          <Skeleton shape="text" width="40%" />
        </div>
      </div>
    </Row>
  );
}

export default definePage({
  title: "Progress and loading",
  summary: "Progress shows how far a task has come. A meter shows a level within a range. Spinners and skeletons hold the place of content that is on its way.",
  components: ["Progress", "ProgressRing", "Meter", "Spinner", "Skeleton"],
  demos: [
    { id: "Bars", title: "Progress bar", description: "Leave value out when the duration is unknown.", render: Bars },
    { id: "Rings", title: "Progress ring", render: Rings },
    { id: "Meters", title: "Meter", description: "A measurement, not a task: storage used, a fundraising goal, seats taken.", render: Meters },
    { id: "Loading", title: "Spinner and skeleton", description: "Use a skeleton when you know the shape of what is loading; a spinner when you do not.", render: Loading },
  ],
  a11y: [
    "Progress has role progressbar with its value; Meter has role meter with a text value such as “64 of 100 GB”.",
    "A Spinner with a label is announced; without one it is decorative, for use beside visible “Loading” text.",
    "Skeletons are hidden from assistive technology. Set aria-busy on the region that is loading.",
    "The spinner keeps turning under reduced motion, because it carries meaning; the skeleton's shimmer stops.",
  ],
});
