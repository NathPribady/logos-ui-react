import { DescriptionList, Link } from "@logosid/ui";
import { Col, definePage } from "../lib/page";

const facts = [
  { term: "Creator", description: "Oral history team" },
  { term: "Date", description: "14 March 1961" },
  { term: "Place", description: <Link href="?p=description-list">Yogyakarta</Link> },
  { term: "Format", description: "Recording, 42 minutes" },
  { term: "Language", description: "Javanese, Indonesian" },
  { term: "Shelf mark", description: "OH-0612" },
];

export function Stacked() {
  return (
    <Col max={320}>
      <DescriptionList items={facts.slice(0, 4)} divided />
    </Col>
  );
}

export function Inline() {
  return (
    <Col max={420}>
      <DescriptionList items={facts} layout="inline" divided />
    </Col>
  );
}

export function AsGrid() {
  return <DescriptionList items={facts} layout="grid" />;
}

export default definePage({
  title: "Description list",
  summary: "Label and value pairs: the metadata of a record, key facts of a case, order details.",
  components: ["DescriptionList"],
  demos: [
    { id: "Stacked", title: "Stacked", description: "The value under its label. Works in a narrow sidebar.", render: Stacked },
    { id: "Inline", title: "Inline", render: Inline },
    { id: "AsGrid", title: "Grid", description: "Pairs flow into as many columns as fit.", render: AsGrid },
  ],
  a11y: ["Rendered as a real <dl>, so screen readers announce each value with its term and say how many pairs there are."],
});
