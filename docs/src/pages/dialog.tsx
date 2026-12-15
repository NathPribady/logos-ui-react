import * as React from "react";
import { AlertDialog, Button, Dialog, Field, Input, Textarea, toast } from "@logosid/ui";
import { Col, Row, definePage } from "../lib/page";

export function Basic() {
  const [open, setOpen] = React.useState(false);
  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      trigger={<Button>Suggest a correction</Button>}
      title="Suggest a correction"
      description="Tell us what is wrong with this record. An archivist will review it."
      footer={
        <>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              setOpen(false);
              toast.success("Correction sent");
            }}
          >
            Send correction
          </Button>
        </>
      }
    >
      <Col>
        <Field label="What should change?">
          <Textarea rows={3} />
        </Field>
        <Field label="Your email" optional>
          <Input type="email" autoComplete="email" />
        </Field>
      </Col>
    </Dialog>
  );
}

export function Sizes() {
  return (
    <Row>
      {(["sm", "md", "lg"] as const).map((size) => (
        <Dialog key={size} size={size} trigger={<Button variant="outline">{size}</Button>} title={`A ${size} dialog`} description="The width adapts. On phones every size takes nearly the full width and the buttons stack, main action first.">
          Long content scrolls inside the dialog while the title and actions stay in place.
        </Dialog>
      ))}
      <Dialog fullScreenOnMobile trigger={<Button variant="outline">Full screen on phones</Button>} title="A long form" description="Fills the screen on phones, for forms with many fields.">
        Content
      </Dialog>
    </Row>
  );
}

export function Confirm() {
  return (
    <AlertDialog
      trigger={<Button variant="danger">Delete reading list</Button>}
      title="Delete “Harbour workers” and its 24 saved records?"
      description="This cannot be undone."
      confirmLabel="Delete list"
      cancelLabel="Keep list"
      destructive
      onConfirm={async () => {
        await new Promise((r) => setTimeout(r, 900));
        toast("Reading list deleted");
      }}
    />
  );
}

export default definePage({
  title: "Dialog",
  summary: "A window over the page for a short task or a decision. AlertDialog is the version that demands an answer.",
  components: ["Dialog", "AlertDialog"],
  demos: [
    { id: "Basic", title: "Dialog", render: Basic },
    { id: "Sizes", title: "Sizes", render: Sizes },
    { id: "Confirm", title: "Alert dialog", description: "It cannot be dismissed by clicking outside. The confirm button waits for an async onConfirm and shows a spinner meanwhile.", render: Confirm },
  ],
  usage: [
    "A dialog interrupts. Use it for one short task; send longer ones to their own page.",
    "Write the question in the title and the outcome on the buttons: “Delete list” and “Keep list”, not “Yes” and “No”.",
    "Prefer Undo (see Toast) over a confirmation whenever the action can be reversed.",
  ],
  a11y: [
    "The WAI-ARIA dialog pattern: focus moves in and stays in, the page behind is inert to assistive technology and cannot scroll, and closing returns focus to the button that opened it.",
    "The title names the dialog and the description is read with it.",
    "In an alert dialog, focus starts on the safe choice (Cancel) so Enter cannot destroy anything by accident.",
    "On phones the buttons stack at full width with the main action on top, and long content scrolls inside the dialog.",
  ],
  keyboard: [
    ["Escape", "Closes the dialog (not an alert dialog's question)"],
    ["Tab / Shift + Tab", "Cycles through the controls inside"],
  ],
});
