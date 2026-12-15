import { Blockquote, Code, Heading, Kbd, Lead, Link, Text } from "@logosid/ui";
import { Col, Row, definePage } from "../lib/page";

export function Headings() {
  return (
    <Col gap={12}>
      <Heading level={2} size="display">
        Display: stories from the archive
      </Heading>
      <Heading level={2} size="xl">
        Extra large heading
      </Heading>
      <Heading level={2} size="lg">
        Large heading
      </Heading>
      <Heading level={3} size="md">
        Medium heading
      </Heading>
      <Heading level={4} size="sm">
        Small heading
      </Heading>
      <Heading level={2} size="lg" accent>
        Heading with the brand accent
      </Heading>
    </Col>
  );
}

export function Body() {
  return (
    <Col gap={12} max={620}>
      <Lead>A lead paragraph introduces a page in a slightly larger size.</Lead>
      <Text>Body text is 16 pixels with generous line height. Lines stay under about seventy characters so they are easy to follow.</Text>
      <Text tone="muted" size="sm">
        Muted small text is for captions and secondary details.
      </Text>
      <Text clamp={2}>
        Clamped text is cut after a set number of lines. This paragraph is long enough to show it: the harbour census lists every ship that called between January and December, the cargo it carried, the name of its master and the price that cloves, nutmeg and dried fish fetched at the market that month.
      </Text>
      <Text>
        Read the <Link href="https://www.w3.org/WAI/ARIA/apg/">Authoring Practices</Link>, press <Kbd>Ctrl</Kbd> <Kbd>K</Kbd> to search, or set <Code>data-theme="dark"</Code>.
      </Text>
    </Col>
  );
}

export function Quote() {
  return <Blockquote attribution="Letter from a village teacher, 1965 (sample text)">We walked two days between the valley schools, and the children had kept every page we left them.</Blockquote>;
}

export function Tones() {
  return (
    <Row gap={20}>
      <Text as="span">Body</Text>
      <Text as="span" tone="default" weight="semibold">
        Default, semibold
      </Text>
      <Text as="span" tone="muted">
        Muted
      </Text>
      <Text as="span" tone="subtle">
        Subtle
      </Text>
      <Text as="span" tone="primary">
        Primary
      </Text>
      <Text as="span" tone="danger">
        Danger
      </Text>
    </Row>
  );
}

export default definePage({
  title: "Typography",
  summary: "Inter in a compact scale. Heading size and heading level are separate, so the outline of the page can stay correct whatever size you need.",
  imports: ["Heading", "Text", "Lead", "Link", "Kbd", "Code", "Blockquote", "SkipLink", "VisuallyHidden"],
  components: ["Heading", "Text", "Link", "Blockquote"],
  demos: [
    { id: "Headings", title: "Headings", description: "level sets the element (h1 to h6); size sets how it looks.", render: Headings },
    { id: "Body", title: "Body text", render: Body },
    { id: "Tones", title: "Text tones", render: Tones },
    { id: "Quote", title: "Blockquote", render: Quote },
  ],
  a11y: ["Choose the heading level from the page outline, never for its looks; use size for the looks.", "Links in running text are underlined, so they do not depend on colour to be found.", "Text can be resized to 200% without loss: sizes are in rem and nothing has a fixed height."],
});
