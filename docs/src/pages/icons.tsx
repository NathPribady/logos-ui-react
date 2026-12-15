import * as React from "react";
import * as ui from "@logosid/ui";
import { Button, Code, IconDownload, IconHeart } from "@logosid/ui";
import { Row, definePage } from "../lib/page";

const icons = (Object.entries(ui).filter(([name]) => /^Icon[A-Z]/.test(name)) as Array<[string, React.ComponentType<{ size?: number }>]>).sort(([a], [b]) => (a < b ? -1 : 1));

export function AllIcons() {
  return (
    <div className="icon-grid">
      {icons.map(([name, Icon]) => (
        <div key={name}>
          <Icon size={20} />
          {name}
        </div>
      ))}
    </div>
  );
}

export function Using() {
  return (
    <Row>
      <Button variant="outline">
        <IconDownload size={16} />
        Download
      </Button>
      <Button variant="ghost" size="icon" aria-label="Add to favourites">
        <IconHeart />
      </Button>
      <IconHeart size={28} style={{ color: "var(--lg-primary)" }} role="img" aria-label="Favourite" />
    </Row>
  );
}

function Guide() {
  return (
    <div className="docs-guide">
      <p>
        The icons are the ones the components need, exported so your pages can match. They are plain SVG, drawn with <Code>currentColor</Code>, and each is tree-shaken on its own. They are adapted from Lucide (ISC licence). For a larger set, use any SVG icon library next to these.
      </p>
    </div>
  );
}

export default definePage({
  title: "Icons",
  summary: "A small set of line icons that take the colour and size of their surroundings.",
  imports: ["IconSearch", "IconDownload", "IconHeart"],
  Body: Guide,
  demos: [
    { id: "AllIcons", title: "All icons", render: AllIcons },
    { id: "Using", title: "Using an icon", description: "Icons are hidden from assistive technology by default. Beside a label that is right; alone, name the button, or give the icon role img and an aria-label.", render: Using },
  ],
});
