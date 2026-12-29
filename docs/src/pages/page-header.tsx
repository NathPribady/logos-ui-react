import { Badge, Breadcrumb, Button, PageHeader, SectionHeader, ShareButton } from "@logosid/ui";
import { Col, definePage } from "../lib/page";

export function Header() {
  return (
    <PageHeader
      titleLevel={2}
      breadcrumb={<Breadcrumb items={[{ label: "Home", href: "?p=page-header" }, { label: "Oral history", href: "?p=page-header" }, { label: "Interview" }]} />}
      eyebrow="Recording, 1961"
      title="Interview with a batik workshop owner"
      lead="She describes learning wax-resist dyeing from her mother and the workshop's first export order."
      meta={
        <>
          <Badge variant="neutral">Members</Badge>
          <span>42 minutes</span>
          <span>Javanese and Indonesian</span>
        </>
      }
      actions={
        <>
          <ShareButton size="sm" url="https://logosid.app" />
          <Button size="sm">Listen</Button>
        </>
      }
    />
  );
}

export function Sections() {
  return (
    <Col gap={24}>
      <SectionHeader title="Recently added" description="New in the library this month." actions={<Button variant="link">See all</Button>} />
      <SectionHeader titleLevel={3} title="From the same collection" />
    </Col>
  );
}

export default definePage({
  title: "Page header",
  summary: "The top of a page (where am I, what is this, what can I do) and the heading of a section within it.",
  components: ["PageHeader", "SectionHeader"],
  demos: [
    { id: "Header", title: "Page header", description: "Every part is optional. Actions sit beside the title on wide screens and under it on phones.", render: Header },
    { id: "Sections", title: "Section header", render: Sections },
  ],
  a11y: ["PageHeader renders the page's h1 by default. There should be exactly one; set titleLevel to 2 when you use it inside a page, as this demo does.", "SectionHeader's titleLevel sets the heading element, so the outline stays in order."],
});
