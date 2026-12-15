import * as React from "react";
import { Button, ButtonGroup, IconDownload, IconPlus, IconTrash } from "@logosid/ui";
import { Row, definePage } from "../lib/page";

export function Variants() {
  return (
    <Row>
      <Button>Save changes</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="soft">Soft</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="danger">Delete</Button>
      <Button variant="link">Read more</Button>
    </Row>
  );
}

export function Sizes() {
  return (
    <Row>
      <Button size="sm">Small</Button>
      <Button>Medium</Button>
      <Button size="lg">Large</Button>
      <Button pill variant="outline">
        Pill
      </Button>
      <Button size="icon" variant="outline" aria-label="Add record">
        <IconPlus />
      </Button>
      <Button size="icon-sm" variant="ghost" aria-label="Delete record">
        <IconTrash size={16} />
      </Button>
    </Row>
  );
}

export function States() {
  const [saving, setSaving] = React.useState(false);
  return (
    <Row>
      <Button
        loading={saving}
        onClick={() => {
          setSaving(true);
          setTimeout(() => setSaving(false), 1600);
        }}
      >
        Save changes
      </Button>
      <Button disabled>Disabled</Button>
      <Button variant="outline">
        <IconDownload size={16} />
        Download PDF
      </Button>
      <Button asChild variant="outline">
        <a href="https://logosid.app">A link styled as a button</a>
      </Button>
    </Row>
  );
}

export function Group() {
  return (
    <ButtonGroup label="Text alignment">
      <Button variant="outline">Left</Button>
      <Button variant="outline">Centre</Button>
      <Button variant="outline">Right</Button>
    </ButtonGroup>
  );
}

export default definePage({
  title: "Button",
  summary: "Starts an action: saving, sending, opening a dialog. For going to another page, style a link as a button with asChild.",
  components: ["Button", "ButtonGroup"],
  demos: [
    { id: "Variants", title: "Variants", description: "One primary button per view marks the main action. Everything else steps down in weight.", render: Variants },
    { id: "Sizes", title: "Sizes and icon buttons", description: "Icon-only buttons need an aria-label. On touch screens every size grows to a 44 pixel target.", render: Sizes },
    { id: "States", title: "Loading, disabled, with an icon, as a link", render: States },
    { id: "Group", title: "Button group", render: Group },
  ],
  usage: [
    "Label buttons with what happens: “Save changes”, not “Submit”. Keep the same word in the confirmation that follows.",
    "Use danger only for actions that destroy data, and confirm them with an AlertDialog.",
    "A disabled button gives no reason. Where you can, leave it enabled and explain what is missing when it is pressed.",
  ],
  a11y: [
    "A native <button>, so Enter and Space, form submission and focus work without extra code.",
    "While loading it sets aria-busy and ignores clicks, keeping its label so screen readers still announce what it does.",
    "The focus ring is a 2 pixel outline in the brand colour, offset from the button, visible on every background.",
  ],
  keyboard: [
    ["Enter / Space", "Activates the button"],
    ["Tab", "Moves to the next control"],
  ],
});
