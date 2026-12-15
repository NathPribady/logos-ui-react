import * as React from "react";
import { Badge, Button, Card, CardDescription, CardTitle, Code, CodeBlock, Input, SegmentedControl, Switch, useTheme } from "@logosid/ui";
import { Row, definePage } from "../lib/page";

function Sample() {
  return (
    <Card style={{ maxWidth: 360 }}>
      <CardTitle>Reading room</CardTitle>
      <CardDescription>Open Tuesday to Saturday, nine to five.</CardDescription>
      <Row>
        <Input aria-label="Your email" placeholder="you@example.org" style={{ flex: "1 1 160px" }} />
        <Button>Book a seat</Button>
      </Row>
      <Row>
        <Badge>New</Badge>
        <Switch label="Remind me" defaultChecked />
      </Row>
    </Card>
  );
}

export function ThemeSwitch() {
  const { theme, setTheme } = useTheme();
  return (
    <SegmentedControl
      label="Colour theme"
      value={theme}
      onValueChange={(v) => setTheme(v as "light" | "dark" | "auto")}
      options={[
        { value: "light", label: "Light" },
        { value: "dark", label: "Dark" },
        { value: "auto", label: "Match the device" },
      ]}
    />
  );
}

export function ScopedTheme() {
  return (
    <Row align="stretch" gap={16}>
      <div data-theme="light" className="lg-app" style={{ padding: 16, borderRadius: 12, border: "1px solid var(--lg-border)", flex: "1 1 280px" }}>
        <Sample />
      </div>
      <div data-theme="dark" className="lg-app" style={{ padding: 16, borderRadius: 12, border: "1px solid var(--lg-border)", flex: "1 1 280px" }}>
        <Sample />
      </div>
    </Row>
  );
}

export function Rebrand() {
  // Any element can redefine tokens for everything inside it.
  const teal = {
    "--lg-primary": "#0f766e",
    "--lg-primary-hover": "#115e59",
    "--lg-primary-active": "#134e4a",
    "--lg-primary-soft": "#f0fdfa",
    "--lg-primary-soft-hover": "#ccfbf1",
    "--lg-primary-border": "#99f6e4",
    "--lg-ring": "#0f766e",
    "--lg-radius": "4px",
    "--lg-radius-lg": "6px",
  } as React.CSSProperties;
  return (
    <div data-theme="light" className="lg-app" style={{ ...teal, padding: 16, borderRadius: 12, border: "1px solid var(--lg-border)", maxWidth: 420 }}>
      <Sample />
    </div>
  );
}

function Guide() {
  return (
    <div className="docs-guide">
      <h2 id="tokens">Everything is a token</h2>
      <p>
        Colours, type sizes, spacing, radii and shadows are CSS custom properties that start with <Code>--lg-</Code>. Components read them at render time, so changing a token changes every component, with no rebuild. Override them after the stylesheet:
      </p>
      <CodeBlock
        language="css"
        code={`:root {
  --lg-primary: #0f766e;
  --lg-primary-hover: #115e59;
  --lg-primary-soft: #f0fdfa;
  --lg-ring: #0f766e;
  --lg-radius: 4px;
  --lg-font-sans: "Source Sans 3", system-ui, sans-serif;
}`}
      />
      <p>
        When you change a colour, check it again: text and icons need a contrast of 4.5 to 1 against their background, and control borders and focus rings need 3 to 1. The Colours page shows the measured ratios for the built-in palette.
      </p>
      <h2 id="dark">Dark mode</h2>
      <p>
        Set <Code>data-theme</Code> on the root element to <Code>light</Code>, <Code>dark</Code> or <Code>auto</Code> (follow the device). <Code>ThemeProvider</Code> does this for you and remembers the choice; <Code>ThemeToggle</Code> is a ready-made switch. The attribute also works on any element, to theme one section differently from the page.
      </p>
    </div>
  );
}

export default definePage({
  title: "Theming",
  summary: "Restyle the library by overriding CSS variables. Light and dark themes are built in, and both can be scoped to part of a page.",
  imports: ["ThemeProvider", "ThemeToggle", "ThemeScript", "useTheme"],
  components: ["ThemeProvider"],
  Body: Guide,
  demos: [
    { id: "ThemeSwitch", title: "Switching the theme", description: "This control changes the theme of this site, using useTheme.", render: ThemeSwitch },
    { id: "ScopedTheme", title: "Two themes on one page", render: ScopedTheme },
    { id: "Rebrand", title: "A different brand", description: "Nine token overrides turn the pink, rounded default into a teal, squarer one.", render: Rebrand },
  ],
});
