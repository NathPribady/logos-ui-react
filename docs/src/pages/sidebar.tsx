import { CodeBlock, IconBook, IconFolder, IconHome, IconMusic, SidebarGroup, SidebarItem, TableOfContents } from "@logosid/ui";
import { Row, definePage } from "../lib/page";

export function Groups() {
  return (
    <nav aria-label="Example sidebar" style={{ width: 256, border: "1px solid var(--lg-border)", borderRadius: 12, padding: 12 }}>
      <SidebarGroup>
        <SidebarItem href="?p=sidebar" icon={<IconHome size={16} />}>
          Overview
        </SidebarItem>
      </SidebarGroup>
      <SidebarGroup label="Collections">
        <SidebarItem href="?p=sidebar" icon={<IconBook size={16} />} active badge={214}>
          Press and periodicals
        </SidebarItem>
        <SidebarItem href="?p=sidebar" icon={<IconMusic size={16} />} badge={128}>
          Oral history
        </SidebarItem>
        <SidebarItem href="?p=sidebar" icon={<IconFolder size={16} />} badge={19}>
          Maps and plans
        </SidebarItem>
      </SidebarGroup>
      <SidebarGroup label="Administration" collapsible defaultOpen={false}>
        <SidebarItem href="?p=sidebar">Members</SidebarItem>
        <SidebarItem href="?p=sidebar">Settings</SidebarItem>
      </SidebarGroup>
    </nav>
  );
}

export function Toc() {
  return (
    <Row align="start" gap={32}>
      <TableOfContents
        label="In this guide"
        style={{ width: 220 }}
        items={[
          { id: "groups", label: "Groups and items" },
          { id: "toc", label: "Table of contents" },
          { id: "accessibility", label: "Accessibility" },
          { id: "props", label: "Props", level: 2 },
        ]}
      />
    </Row>
  );
}

function Guide() {
  return (
    <div className="docs-guide">
      <p>This site is the live example: the sidebar on the left is a SidebarLayout, the button beside the logo is its SidebarTrigger, the list on the right of wide screens is a TableOfContents, and the arrow that appears as you scroll is BackToTop.</p>
      <CodeBlock
        language="tsx"
        code={`<SidebarLayout
  label="Documentation"
  sidebar={
    <SidebarGroup label="Collections">
      <SidebarItem href="/press" active>Press and periodicals</SidebarItem>
      <SidebarItem href="/oral-history">Oral history</SidebarItem>
    </SidebarGroup>
  }
>
  <header>
    <SidebarTrigger />
  </header>
  <main id="main">…</main>
  <BackToTop focusId="main" />
</SidebarLayout>`}
      />
    </div>
  );
}

export default definePage({
  title: "Sidebar",
  summary: "A page shell with a navigation sidebar that becomes a drawer on small screens, plus the table of contents and back-to-top button that go with long pages.",
  imports: ["SidebarLayout", "SidebarTrigger", "SidebarGroup", "SidebarItem", "TableOfContents", "BackToTop"],
  components: ["SidebarLayout", "SidebarGroup", "SidebarItem", "TableOfContents", "BackToTop"],
  Body: Guide,
  demos: [
    { id: "Groups", title: "Groups and items", description: "Groups can have a heading and can fold. Items take an icon and a count.", render: Groups },
    { id: "Toc", title: "Table of contents", description: "Follows the section being read and marks it with aria-current. The links here point at this page's own sections.", render: Toc },
  ],
  a11y: [
    "The sidebar is a <nav> landmark with a required label. On small screens it opens in a Sheet, with focus trapped and returned on close.",
    "SidebarTrigger reports whether the sidebar is open with aria-expanded.",
    "The current page is marked with aria-current and shown with a bar and a tint.",
    "BackToTop can move focus to the top of the content as well as scrolling, so keyboard users continue from there.",
  ],
});
