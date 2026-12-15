import { AspectRatio, Container, Grid, ScrollArea, Section, Separator, Stack, Text } from "@logosid/ui";
import { Col, definePage } from "../lib/page";

const Box = ({ children }: { children?: React.ReactNode }) => <div className="demo-box">{children}</div>;

export function Stacks() {
  return (
    <Col>
      <Stack direction="row" gap={3} wrap>
        <Box>One</Box>
        <Box>Two</Box>
        <Box>Three</Box>
      </Stack>
      <Stack direction="row" gap={3} justify="between" align="center" responsive>
        <Text weight="semibold">A row that stacks on phones</Text>
        <Box>Action</Box>
      </Stack>
    </Col>
  );
}

export function Grids() {
  return (
    <Col>
      <Grid min="160px" gap={3}>
        {["A", "B", "C", "D", "E"].map((x) => (
          <Box key={x}>{x}</Box>
        ))}
      </Grid>
      <Grid columns={3} gap={3}>
        <Box>1 of 3</Box>
        <Box>2 of 3</Box>
        <Box>3 of 3</Box>
      </Grid>
    </Col>
  );
}

export function Containers() {
  return (
    <Col>
      <Container size="narrow" style={{ outline: "1px dashed var(--lg-border-strong)" }}>
        <Box>narrow: for reading</Box>
      </Container>
      <Container style={{ outline: "1px dashed var(--lg-border-strong)" }}>
        <Box>default: 1120 px</Box>
      </Container>
    </Col>
  );
}

export function Sections() {
  return (
    <div>
      <Section padding="sm">
        <Text>A plain section.</Text>
      </Section>
      <Section tone="alt" padding="sm">
        <Text>A tinted section, to separate bands of a landing page.</Text>
      </Section>
    </div>
  );
}

export function Separators() {
  return (
    <Col>
      <Text>Above the line</Text>
      <Separator />
      <Stack direction="row" gap={3} align="center" style={{ height: 24 }}>
        <span>Left</span>
        <Separator orientation="vertical" />
        <span>Right</span>
      </Stack>
    </Col>
  );
}

export function Ratio() {
  return (
    <div style={{ maxWidth: 360 }}>
      <AspectRatio ratio={16 / 9}>
        <div className="demo-box" style={{ height: "100%" }}>
          16 : 9
        </div>
      </AspectRatio>
    </div>
  );
}

export function Scroll() {
  return (
    <ScrollArea label="Opening hours by branch" maxHeight={140} style={{ maxWidth: 360, border: "1px solid var(--lg-border)", borderRadius: 10, padding: 12 }}>
      {["Jakarta", "Bandung", "Yogyakarta", "Surabaya", "Medan", "Makassar", "Jayapura", "Denpasar"].map((city) => (
        <Text key={city} style={{ padding: "6px 0" }}>
          {city}: Tuesday to Saturday, 9:00 to 17:00
        </Text>
      ))}
    </ScrollArea>
  );
}

export default definePage({
  title: "Layout",
  summary: "Small building blocks for page structure: a centred container, one-direction stacks, responsive grids and sections.",
  components: ["Container", "Stack", "Grid", "Section", "Separator", "AspectRatio", "ScrollArea"],
  demos: [
    { id: "Stacks", title: "Stack", description: "Lays children out in one direction with even gaps. With responsive, a row becomes a column on phones.", render: Stacks },
    { id: "Grids", title: "Grid", description: "With min, the grid fits as many columns as there is room for, without media queries. With columns, the count is fixed on wide screens and drops on narrow ones.", render: Grids },
    { id: "Containers", title: "Container", render: Containers },
    { id: "Sections", title: "Section", render: Sections, frame: "plain" },
    { id: "Separators", title: "Separator", render: Separators },
    { id: "Ratio", title: "Aspect ratio", description: "Reserves space for media so the page does not jump while it loads.", render: Ratio },
    { id: "Scroll", title: "Scroll area", description: "A scrolling box is a keyboard tab stop with a name, so it can be scrolled with the arrow keys.", render: Scroll },
  ],
});
