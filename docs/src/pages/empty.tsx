import { Button, Empty, IconInbox, IconSearch } from "@logosid/ui";
import { Col, definePage } from "../lib/page";

export function Basic() {
  return (
    <Col>
      <Empty icon={<IconSearch />} title="No records match “harbor census 1874”" description="Check the spelling, try fewer words, or remove a filter." actions={<Button variant="outline">Clear filters</Button>} />
      <Empty plain icon={<IconInbox />} title="Your reading list is empty" description="Save records here to come back to them." actions={<Button>Browse the catalogue</Button>} />
    </Col>
  );
}

export default definePage({
  title: "Empty state",
  summary: "What to show when there is nothing to show: say why, and offer the next step.",
  components: ["Empty"],
  demos: [{ id: "Basic", title: "Empty states", description: "With a dashed frame for an area inside a page, or plain inside a card.", render: Basic }],
  usage: ["Tell first-time emptiness (“nothing here yet”) apart from no results (“nothing matches”): the next step differs.", "Repeat the search words in the title, so people can see what was actually searched."],
  a11y: ["The icon is decorative. When results change without a page load, announce it with a status region, as the Data table does."],
});
