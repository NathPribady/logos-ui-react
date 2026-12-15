import * as React from "react";
import { Button, Command, CommandDialog, IconBook, IconFile, IconHome, IconMoon, IconSearch, Kbd, toast, useModKey, useTheme } from "@logosid/ui";
import { Col, definePage } from "../lib/page";
import { records } from "../lib/sample";

export function Inline() {
  const { resolved, setTheme } = useTheme();
  return (
    <Col max={520}>
      <Command
        label="Quick actions"
        placeholder="Type a command or search"
        style={{ border: "1px solid var(--lg-border)", borderRadius: 12 }}
        onSelect={(item) => toast(`Chosen: ${item.label}`)}
        items={[
          { label: "Go to the overview", group: "Go to", icon: <IconHome size={16} />, shortcut: "G H" },
          { label: "Browse the library", group: "Go to", icon: <IconBook size={16} />, keywords: ["books", "catalogue"] },
          { label: "Search the archive", group: "Go to", icon: <IconSearch size={16} />, shortcut: "/" },
          { label: `Switch to the ${resolved === "dark" ? "light" : "dark"} theme`, group: "Settings", icon: <IconMoon size={16} />, onSelect: () => setTheme(resolved === "dark" ? "light" : "dark") },
          ...records.slice(0, 4).map((r) => ({ label: r.title, description: `${r.type}, ${r.year}`, group: "Records", icon: <IconFile size={16} /> })),
        ]}
      />
    </Col>
  );
}

export function Palette() {
  const [open, setOpen] = React.useState(false);
  const mod = useModKey();
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open the palette <Kbd>{mod} J</Kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen} hotkey="mod+j" label="Jump to a record" placeholder="Search records" onSelect={(item) => toast(`Opening ${item.label}`)} items={records.map((r) => ({ id: r.id, label: r.title, description: `${r.type}, ${r.place}, ${r.year}`, group: r.type }))} />
    </>
  );
}

export default definePage({
  title: "Command palette",
  summary: "A search box over a list of destinations and actions. Inline as a launcher, or as a dialog opened with a shortcut. The search in this site's header is one.",
  imports: ["Command", "CommandDialog", "useModKey"],
  components: ["Command", "CommandDialog"],
  demos: [
    { id: "Inline", title: "Inline", description: "Matches labels first, then descriptions, groups and keywords, ignoring case and accents.", render: Inline },
    { id: "Palette", title: "As a dialog", description: "This one listens for its own shortcut. The default is ⌘K or Ctrl K.", render: Palette },
  ],
  usage: ["A palette is a shortcut for people who know the product. Everything in it must also be reachable through ordinary navigation.", "Show the shortcut on the button that opens it, so the keys can be discovered."],
  a11y: ["A combobox with a grouped listbox: focus stays in the search field while the arrow keys move the highlight.", "The dialog version traps focus and returns it on close.", "The empty state is announced."],
  keyboard: [
    ["↑ / ↓", "Moves the highlight"],
    ["Enter", "Runs the highlighted item"],
    ["Escape", "Closes the dialog"],
  ],
});
