import { Avatar, Badge, Button, Chip, Grid, Highlight, IconFile, Item, ItemGroup, MediaCard } from "@logosid/ui";
import { definePage } from "../lib/page";
import { cover, records } from "../lib/sample";

export function Results() {
  return (
    <ItemGroup divided>
      {records.slice(0, 3).map((r, i) => (
        <Item
          key={r.id}
          as="li"
          titleLevel={3}
          href="?p=item"
          media={<img src={cover(r.title, i)} alt="" />}
          eyebrow={r.type}
          title={<Highlight text={r.title} query="harbour village" />}
          meta={`${r.creator}, ${r.place}, ${r.year}`}
          description={r.excerpt}
          clamp={2}
          tags={
            <>
              <Badge variant={r.access === "Open" ? "success" : "neutral"} size="sm">
                {r.access === "Open" ? "Open access" : "Members"}
              </Badge>
              <Chip size="sm" href="?p=item">
                {r.place}
              </Chip>
            </>
          }
        />
      ))}
    </ItemGroup>
  );
}

export function Rows() {
  return (
    <ItemGroup>
      <Item as="li" variant="outline" media={<Avatar name="Siti Rahayu" />} title="Siti Rahayu" meta="Archivist, Yogyakarta" actions={<Button size="sm" variant="outline">Message</Button>} />
      <Item as="li" variant="outline" media={<IconFile size={20} />} title="Harbour census, 1974.pdf" meta="64 pages, 12.4 MB" actions={<Button size="sm" variant="ghost">Download</Button>} />
      <Item as="li" variant="outline" size="sm" href="?p=item" title="Women's movement" actions="48 records" />
    </ItemGroup>
  );
}

export function Covers() {
  return (
    <Grid min="150px" gap={5} as="ul" style={{ listStyle: "none", padding: 0, margin: 0 }}>
      {records.slice(0, 4).map((r, i) => (
        <MediaCard
          key={r.id}
          as="li"
          href="?p=item"
          image={cover(r.title, i)}
          title={r.title}
          meta={`${r.creator}, ${r.year}`}
          kind={r.type === "Recording" ? "audio" : undefined}
          badge={
            <Badge variant={r.access === "Open" ? "success" : "neutral"} size="sm">
              {r.access === "Open" ? "Open access" : "Members"}
            </Badge>
          }
        />
      ))}
    </Grid>
  );
}

export function Videos() {
  return (
    <Grid min="220px" gap={5}>
      <MediaCard href="?p=item" ratio="video" kind="video" image={cover("Reading old handwriting", 1, "wide")} eyebrow="Class, 48 minutes" title="Reading old handwriting" meta="Lesson 3 of 8" />
      <MediaCard href="?p=item" ratio="video" kind="video" image={cover("Caring for photographs", 3, "wide")} eyebrow="Class, 35 minutes" title="Caring for photographs" meta="Lesson 1 of 5" />
    </Grid>
  );
}

export default definePage({
  title: "Item and media card",
  summary: "The two ways to show a record: a row for lists and search results, and a cover-led card for shelves of books, documents and classes.",
  components: ["Item", "ItemGroup", "MediaCard"],
  demos: [
    { id: "Results", title: "Search results", description: "A thumbnail, type, title with highlighted terms, source line, excerpt and tags. The title link covers the row; tags stay separately clickable.", render: Results },
    { id: "Rows", title: "Rows with actions", render: Rows },
    { id: "Covers", title: "Covers", description: "A 2:3 cover with the title beneath, in a grid that fits as many columns as the screen allows.", render: Covers },
    { id: "Videos", title: "Video cards", render: Videos },
  ],
  a11y: [
    "Each row or card holds one main link, named by the title. Its hit area is stretched over the whole row with CSS, so pointer users get a large target and screen-reader users get one clear link.",
    "Covers that repeat the title take empty alt text; describe the image only when it adds something.",
    "Use titleLevel to make titles real headings when the list is the main content of the page.",
  ],
});
