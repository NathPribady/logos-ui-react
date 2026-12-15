import * as React from "react";
import { Breadcrumb, Pagination, Text } from "@logosid/ui";
import { Col, definePage } from "../lib/page";

export function Crumbs() {
  return (
    <Col>
      <Breadcrumb items={[{ label: "Home", href: "?p=pagination" }, { label: "Oral history", href: "?p=pagination" }, { label: "Weavers and dyers", href: "?p=pagination" }, { label: "Interview with a batik workshop owner" }]} />
      <Breadcrumb label="Breadcrumb with a chevron" separator="›" items={[{ label: "Library", href: "?p=pagination" }, { label: "Books", href: "?p=pagination" }, { label: "Reading rooms for every village" }]} />
    </Col>
  );
}

export function Pages() {
  const [page, setPage] = React.useState(6);
  return (
    <Col>
      <Pagination page={page} pageCount={24} onPageChange={setPage} />
      <Text size="sm" tone="muted" role="status">
        Page {page} of 24
      </Text>
    </Col>
  );
}

export function PageLinks() {
  return <Pagination label="Pages, as links" page={2} pageCount={5} getHref={(p) => `?p=pagination#page-${p}`} />;
}

export default definePage({
  title: "Breadcrumb and pagination",
  summary: "Where you are in the site, and which page of a long list you are on.",
  components: ["Breadcrumb", "Pagination"],
  demos: [
    { id: "Crumbs", title: "Breadcrumb", description: "The last item is the current page and is not a link. Long trails wrap.", render: Crumbs },
    { id: "Pages", title: "Pagination", description: "Fewer page numbers are shown on phones, so the row always fits.", render: Pages },
    { id: "PageLinks", title: "Pagination with links", description: "With getHref the pages are real links: they can be opened in a new tab and followed by search engines.", render: PageLinks },
  ],
  a11y: [
    "Both are <nav> landmarks with their own names.",
    "The current page has aria-current and an inverse fill; the previous and next buttons are named and disabled at the ends.",
    "Breadcrumb separators are decorative and hidden from assistive technology.",
  ],
});
