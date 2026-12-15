import { Badge, Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardMedia, CardTitle, Grid, Text } from "@logosid/ui";
import { definePage } from "../lib/page";
import { picture } from "../lib/sample";

export function Basic() {
  return (
    <Grid min="240px" gap={4}>
      <Card>
        <CardHeader>
          <CardTitle>Reading room</CardTitle>
          <CardDescription>Open Tuesday to Saturday, nine to five.</CardDescription>
        </CardHeader>
        <CardContent>
          <Text size="sm">Bring an identity card on your first visit. Lockers are free.</Text>
        </CardContent>
        <CardFooter>
          <Button size="sm">Book a seat</Button>
          <Button size="sm" variant="ghost">
            Rules
          </Button>
        </CardFooter>
      </Card>
      <Card>
        <CardMedia src={picture(2, 640, 360)} alt="" style={{ aspectRatio: "16 / 9" }} />
        <CardHeader>
          <CardTitle>Weaving the archive</CardTitle>
          <CardDescription>An exhibition of textiles and the letters that travelled with them.</CardDescription>
        </CardHeader>
        <CardFooter>
          <Badge variant="neutral">Until 30 March</Badge>
        </CardFooter>
      </Card>
    </Grid>
  );
}

export function Variants() {
  return (
    <Grid min="200px" gap={4}>
      {(["default", "muted", "tinted", "soft", "accent"] as const).map((v) => (
        <Card key={v} variant={v} padding="sm">
          <CardTitle>{v}</CardTitle>
          <CardDescription>The {v} surface.</CardDescription>
        </Card>
      ))}
    </Grid>
  );
}

export function Interactive() {
  return (
    <Grid min="240px" gap={4}>
      <Card as="article" interactive variant="accent">
        <CardTitle>
          <a href="?p=card">The printers' strike of 1961</a>
        </CardTitle>
        <CardDescription>How a wage dispute at two presses spread to every daily in the city.</CardDescription>
      </Card>
      <Card as="article" interactive>
        <CardTitle>
          <a href="?p=card">Reading rooms for every village</a>
        </CardTitle>
        <CardDescription>A handbook on lending books to new readers.</CardDescription>
      </Card>
    </Grid>
  );
}

export default definePage({
  title: "Card",
  summary: "A bordered surface that groups related content. Cards are flat: a hairline border, no shadow.",
  imports: ["Card", "CardHeader", "CardTitle", "CardDescription", "CardContent", "CardFooter", "CardMedia"],
  components: ["Card"],
  demos: [
    { id: "Basic", title: "Parts", description: "CardHeader, CardTitle, CardDescription, CardContent, CardFooter and CardMedia are optional parts; use the ones you need.", render: Basic },
    { id: "Variants", title: "Variants", description: "accent adds the left bar used for cases and featured stories.", render: Variants },
    { id: "Interactive", title: "Clickable cards", description: "With interactive, the link in the title covers the whole card, so there is one link per card and its text is the title.", render: Interactive },
  ],
  usage: ["Do not put cards inside cards. If content needs sub-grouping, use spacing, a Separator or a DescriptionList.", "A grid of identical cards is a list: when the items are rows of a result set, Item or Table reads faster."],
  a11y: ["CardTitle renders a heading; pick its level with as to fit the page outline.", "A clickable card contains a single link, stretched with CSS. Screen readers meet one link with a clear name instead of a block of link text."],
});
