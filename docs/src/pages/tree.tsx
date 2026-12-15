import * as React from "react";
import { IconFolder, Text, Tree, type TreeNode } from "@logosid/ui";
import { Col, definePage } from "../lib/page";

const collections: TreeNode[] = [
  {
    id: "press",
    label: "Press and periodicals",
    icon: <IconFolder size={16} />,
    badge: 214,
    children: [
      { id: "dailies", label: "Daily newspapers", badge: 96 },
      { id: "wall", label: "Wall newspapers", badge: 31 },
      { id: "bulletins", label: "Neighbourhood bulletins", badge: 87 },
    ],
  },
  {
    id: "oral",
    label: "Oral history",
    icon: <IconFolder size={16} />,
    badge: 128,
    children: [
      { id: "weavers", label: "Weavers and dyers", badge: 44 },
      {
        id: "harbour",
        label: "Harbour workers",
        badge: 84,
        children: [
          { id: "surabaya", label: "Surabaya", badge: 52 },
          { id: "ambon", label: "Ambon", badge: 32 },
        ],
      },
    ],
  },
  { id: "maps", label: "Maps and plans", icon: <IconFolder size={16} />, badge: 19 },
];

export function Basic() {
  const [selected, setSelected] = React.useState<string | null>("dailies");
  return (
    <Col max={360}>
      <Tree label="Collections" items={collections} defaultExpanded={["press"]} selected={selected} onSelectedChange={setSelected} />
      <Text size="sm" tone="muted">
        Selected: {selected}
      </Text>
    </Col>
  );
}

export default definePage({
  title: "Tree",
  summary: "A hierarchy that opens and closes: collections and their series, the contents of a finding aid, a folder structure.",
  components: ["Tree"],
  demos: [{ id: "Basic", title: "A tree of collections", render: Basic }],
  usage: ["Use a tree when the nesting matters to the reader. For two levels, a sidebar with groups is simpler.", "Give a node href to make it a link; otherwise handle onSelectedChange."],
  a11y: ["The WAI-ARIA tree view pattern: one tab stop, with level, position and expanded state announced for each row.", "The selected row is marked with a brand bar and bold text."],
  keyboard: [
    ["↑ / ↓", "Moves between visible rows"],
    ["→", "Opens a closed branch, or moves to its first child"],
    ["←", "Closes an open branch, or moves to its parent"],
    ["Home / End", "Jumps to the first or last row"],
    ["Enter / Space", "Selects the row and toggles a branch"],
    ["A–Z", "Jumps to the next row starting with the typed letters"],
  ],
});
