import { Avatar, Button, Field, HoverCard, IconInfo, InfoTip, Input, Link, Popover, Text, Tooltip } from "@logosid/ui";
import { Col, Row, definePage } from "../lib/page";

export function Popovers() {
  return (
    <Row>
      <Popover label="Display settings" trigger={<Button variant="outline">Display</Button>}>
        <Col gap={12}>
          <Field label="Rows per page">
            <Input type="number" defaultValue={25} min={5} max={100} />
          </Field>
          <Text size="sm" tone="muted">
            Applies to every list.
          </Text>
        </Col>
      </Popover>
      <Popover label="About this collection" side="top" align="center" trigger={<Button variant="ghost">Opens above</Button>}>
        Flips to the other side when there is no room, and never leaves the screen.
      </Popover>
    </Row>
  );
}

export function Tooltips() {
  return (
    <Row>
      <Tooltip content="Download as PDF">
        <Button variant="outline">Download</Button>
      </Tooltip>
      <Tooltip content="More about access levels" side="right">
        <Button variant="ghost" size="icon" aria-label="More about access levels">
          <IconInfo />
        </Button>
      </Tooltip>
    </Row>
  );
}

export function InfoTips() {
  return (
    <Text>
      Estimated records: 3,400–4,100 <InfoTip label="About this estimate">A range, because two donated collections are still being counted.</InfoTip>
    </Text>
  );
}

export function HoverCards() {
  return (
    <Text>
      Interview recorded by{" "}
      <HoverCard
        content={
          <Row align="start">
            <Avatar name="Siti Rahayu" />
            <div>
              <Text weight="semibold" tone="default">
                Siti Rahayu
              </Text>
              <Text size="sm" tone="muted">
                Archivist in Yogyakarta. 128 interviews since 2019.
              </Text>
            </div>
          </Row>
        }
      >
        <Link href="?p=popover">Siti Rahayu</Link>
      </HoverCard>{" "}
      in March 1961.
    </Text>
  );
}

export default definePage({
  title: "Popover and tooltip",
  summary: "Small layers anchored to a control: a popover you open on purpose, a tooltip that names a control, an info tip for a short explanation, and a hover card that previews a link.",
  components: ["Popover", "Tooltip", "InfoTip", "HoverCard"],
  demos: [
    { id: "Popovers", title: "Popover", description: "Opens on click and may contain controls.", render: Popovers },
    { id: "Tooltips", title: "Tooltip", description: "Appears on hover and on keyboard focus. Text only, and never the only place a piece of information lives.", render: Tooltips },
    { id: "InfoTips", title: "Info tip", description: "The ⓘ button beside a figure. It opens on click or tap, so it works on touch screens, where tooltips do not.", render: InfoTips },
    { id: "HoverCards", title: "Hover card", description: "A preview of what a link leads to. Everything in it must also be on the linked page.", render: HoverCards },
  ],
  usage: ["If people need the information to complete a task, put it on the page, not in a tooltip.", "Do not put a tooltip on a disabled button; explain nearby why it is disabled."],
  a11y: [
    "Tooltips follow WCAG 1.4.13: they stay while hovered, can be dismissed with Escape, and do not vanish on their own while focused.",
    "A popover is a dialog without a backdrop: focus moves in, Escape closes it and returns focus to its button.",
    "InfoTip announces its text through a status region when opened, so screen-reader users hear it without moving.",
    "HoverCard content is supplementary; it is shown to keyboard users on focus.",
  ],
  keyboard: [
    ["Enter / Space", "Opens a popover or info tip"],
    ["Escape", "Closes the layer"],
  ],
});
