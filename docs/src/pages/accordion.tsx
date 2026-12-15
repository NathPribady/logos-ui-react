import { Accordion, AccordionItem, Button, Collapsible, Details, ShowMore, Text } from "@logosid/ui";
import { Col, definePage } from "../lib/page";

export function Basic() {
  return (
    <Col max={620}>
      <Accordion defaultValue={["visit"]}>
        <AccordionItem value="visit" title="Do I need to book before visiting?">
          No. Bring an identity card on your first visit and we will make a reader's pass while you wait.
        </AccordionItem>
        <AccordionItem value="copy" title="Can I get copies?">
          Yes. Scans of up to twenty pages are free; larger orders are charged at cost.
        </AccordionItem>
        <AccordionItem value="donate" title="How do I donate material?">
          Write to us with a short description. An archivist will reply within a week.
        </AccordionItem>
      </Accordion>
    </Col>
  );
}

export function Multiple() {
  return (
    <Col max={620}>
      <Accordion multiple headingLevel={3}>
        <AccordionItem value="a" title="Several panels can be open at once">
          With multiple, opening one panel leaves the others as they are.
        </AccordionItem>
        <AccordionItem value="b" title="Headings set the outline">
          headingLevel chooses the heading element around each button.
        </AccordionItem>
      </Accordion>
    </Col>
  );
}

export function Others() {
  return (
    <Col max={620}>
      <Details summary="Method and sources">Counts come from the catalogue as of December. The browser's own disclosure element: it works without JavaScript and is found by in-page search.</Details>
      <Collapsible trigger={<Button variant="outline" size="sm">Advanced search options</Button>}>
        <Text size="sm" style={{ paddingTop: 12 }}>
          Any element can be the trigger; it receives aria-expanded.
        </Text>
      </Collapsible>
      <ShowMore lines={2}>
        <Text>
          She describes learning wax-resist dyeing from her mother, the long hours at the copper pot, and the day the workshop received its first order from abroad. The interview goes on to the years when dyes were scarce, how patterns were traded between families, and what she taught the eleven women who worked beside her.
        </Text>
      </ShowMore>
    </Col>
  );
}

export default definePage({
  title: "Accordion and disclosure",
  summary: "Ways to show a heading and keep its content folded until asked: an accordion for a set of questions, and three lighter disclosures.",
  components: ["Accordion", "AccordionItem", "Collapsible", "Details", "ShowMore"],
  demos: [
    { id: "Basic", title: "Accordion", render: Basic },
    { id: "Multiple", title: "Several open at once", render: Multiple },
    { id: "Others", title: "Details, collapsible, show more", render: Others },
  ],
  usage: ["Do not fold away content most people need. Folding saves space at the cost of a click and of findability.", "Prefer Details when you can: it needs no script."],
  a11y: [
    "Each accordion header is a button inside a heading, with aria-expanded and a region for its panel.",
    "ShowMore clamps visually only: the full text stays available to screen readers and in-page search.",
    "Chevrons rotate to show state, and the animation is skipped under reduced motion.",
  ],
  keyboard: [["Enter / Space", "Opens or closes the focused section"]],
});
