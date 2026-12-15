import * as React from "react";
import { Button, CheckboxGroup, Drawer, Sheet } from "@logosid/ui";
import { Row, definePage } from "../lib/page";
import { recordTypes } from "../lib/sample";

export function Sides() {
  return (
    <Row>
      {(["right", "left", "top", "bottom"] as const).map((side) => (
        <Sheet key={side} side={side} trigger={<Button variant="outline">{side}</Button>} title={`A sheet from the ${side}`} description="Use the long edges for navigation and detail, the short ones for brief notices.">
          Content
        </Sheet>
      ))}
    </Row>
  );
}

export function Filters() {
  const [open, setOpen] = React.useState(false);
  return (
    <Drawer
      open={open}
      onOpenChange={setOpen}
      trigger={<Button>Filters</Button>}
      title="Filters"
      footer={
        <Button fullWidth onClick={() => setOpen(false)}>
          Show results
        </Button>
      }
    >
      <CheckboxGroup label="Type" options={recordTypes.map((t) => ({ value: t, label: t }))} defaultValue={["Photograph"]} />
    </Drawer>
  );
}

export default definePage({
  title: "Sheet and drawer",
  summary: "Panels that slide in from an edge. A sheet holds navigation or details; a drawer is the bottom sheet for phones, which can be dragged away.",
  components: ["Sheet", "Drawer"],
  demos: [
    { id: "Sides", title: "Sheet", render: Sides },
    { id: "Filters", title: "Drawer", description: "Drag the grip down, press Escape, or tap outside to close. The usual home for filters on a phone.", render: Filters },
  ],
  a11y: ["Both are modal dialogs with the same focus handling as Dialog.", "Dragging is a shortcut, never the only way: the close button and Escape always work (WCAG 2.5.7)."],
  keyboard: [["Escape", "Closes the panel"]],
});
