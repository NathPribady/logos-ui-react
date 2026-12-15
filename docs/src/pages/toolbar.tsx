import * as React from "react";
import { Button, IconCopy, IconDownload, IconShare, IconTrash, Toggle, Toolbar, ToolbarSeparator } from "@logosid/ui";
import { definePage } from "../lib/page";

export function Basic() {
  const [bold, setBold] = React.useState(false);
  return (
    <Toolbar label="Document actions">
      <Toggle size="sm" pressed={bold} onPressedChange={setBold}>
        Highlight
      </Toggle>
      <ToolbarSeparator />
      <Button variant="ghost" size="icon-sm" aria-label="Copy">
        <IconCopy size={16} />
      </Button>
      <Button variant="ghost" size="icon-sm" aria-label="Download">
        <IconDownload size={16} />
      </Button>
      <Button variant="ghost" size="icon-sm" aria-label="Share">
        <IconShare size={16} />
      </Button>
      <ToolbarSeparator />
      <Button variant="ghost" size="icon-sm" aria-label="Delete">
        <IconTrash size={16} />
      </Button>
    </Toolbar>
  );
}

export default definePage({
  title: "Toolbar",
  summary: "Groups a row of related controls into a single tab stop, so keyboard users do not have to tab through every button.",
  imports: ["Toolbar", "ToolbarSeparator"],
  components: ["Toolbar"],
  demos: [{ id: "Basic", title: "A toolbar", render: Basic }],
  usage: ["Use it for three or more controls that act on the same thing. Two buttons do not need a toolbar."],
  a11y: ["role toolbar with a required label. Only one control is in the tab order at a time; the arrow keys move between them.", "Text fields inside a toolbar keep their own arrow keys."],
  keyboard: [
    ["Tab", "Enters the toolbar, then leaves it"],
    ["← / →", "Moves to the previous or next control"],
    ["Home / End", "Jumps to the first or last control"],
  ],
});
