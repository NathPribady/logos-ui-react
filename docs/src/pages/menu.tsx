import * as React from "react";
import { Button, ContextMenu, IconCopy, IconDownload, IconMoreHorizontal, IconShare, IconTrash, Menu, MenuCheckboxItem, MenuItem, MenuLabel, MenuRadioGroup, MenuRadioItem, MenuSeparator, Menubar, MenubarMenu, toast } from "@logosid/ui";
import { Row, definePage } from "../lib/page";

export function Basic() {
  return (
    <Row>
      <Menu trigger={<Button variant="outline">Actions</Button>}>
        <MenuItem icon={<IconDownload size={16} />} shortcut="Ctrl D" onSelect={() => toast("Download started")}>
          Download
        </MenuItem>
        <MenuItem icon={<IconCopy size={16} />} onSelect={() => toast("Citation copied")}>
          Copy citation
        </MenuItem>
        <MenuItem icon={<IconShare size={16} />} href="?p=share">
          Share
        </MenuItem>
        <MenuSeparator />
        <MenuItem icon={<IconTrash size={16} />} danger onSelect={() => toast("Removed from list")}>
          Remove from list
        </MenuItem>
      </Menu>
      <Menu align="end" trigger={<Button variant="ghost" size="icon" aria-label="More actions"><IconMoreHorizontal /></Button>}>
        <MenuItem>Rename</MenuItem>
        <MenuItem>Duplicate</MenuItem>
        <MenuItem disabled>Move (no other lists)</MenuItem>
      </Menu>
    </Row>
  );
}

export function Choices() {
  const [sort, setSort] = React.useState("relevance");
  const [covers, setCovers] = React.useState(true);
  const [dates, setDates] = React.useState(false);
  return (
    <Menu trigger={<Button variant="outline">View options</Button>}>
      <MenuRadioGroup label="Sort by" value={sort} onValueChange={setSort}>
        <MenuRadioItem value="relevance">Relevance</MenuRadioItem>
        <MenuRadioItem value="newest">Newest first</MenuRadioItem>
        <MenuRadioItem value="oldest">Oldest first</MenuRadioItem>
      </MenuRadioGroup>
      <MenuSeparator />
      <MenuLabel>Show</MenuLabel>
      <MenuCheckboxItem checked={covers} onCheckedChange={setCovers}>
        Covers
      </MenuCheckboxItem>
      <MenuCheckboxItem checked={dates} onCheckedChange={setDates}>
        Exact dates
      </MenuCheckboxItem>
    </Menu>
  );
}

export function Context() {
  return (
    <ContextMenu
      label="Record actions"
      menu={
        <>
          <MenuItem onSelect={() => toast("Opened")}>Open</MenuItem>
          <MenuItem onSelect={() => toast("Added to your list")}>Add to reading list</MenuItem>
          <MenuItem onSelect={() => toast("Link copied")}>Copy link</MenuItem>
        </>
      }
    >
      <div className="demo-box" tabIndex={0} style={{ minHeight: 96 }}>
        Right-click here, long-press on a touch screen, or focus and press Shift + F10
      </div>
    </ContextMenu>
  );
}

export function Bar() {
  return (
    <Menubar label="Document">
      <MenubarMenu label="File">
        <MenuItem shortcut="Ctrl N">New list</MenuItem>
        <MenuItem shortcut="Ctrl O">Open</MenuItem>
        <MenuSeparator />
        <MenuItem>Export as PDF</MenuItem>
      </MenubarMenu>
      <MenubarMenu label="Edit">
        <MenuItem shortcut="Ctrl Z">Undo</MenuItem>
        <MenuItem shortcut="Ctrl Y">Redo</MenuItem>
      </MenubarMenu>
      <MenubarMenu label="View">
        <MenuItem>Zoom in</MenuItem>
        <MenuItem>Zoom out</MenuItem>
      </MenubarMenu>
    </Menubar>
  );
}

export default definePage({
  title: "Menu",
  summary: "A list of actions behind a button, on right-click, or across a menu bar.",
  imports: ["Menu", "MenuItem", "MenuCheckboxItem", "MenuRadioGroup", "MenuRadioItem", "MenuLabel", "MenuSeparator", "ContextMenu", "Menubar", "MenubarMenu"],
  components: ["Menu", "MenuItem", "MenuCheckboxItem", "MenuRadioGroup", "MenuRadioItem", "ContextMenu", "Menubar", "MenubarMenu"],
  demos: [
    { id: "Basic", title: "Dropdown menu", render: Basic },
    { id: "Choices", title: "Checkbox and radio items", description: "For view options. The menu stays open while you tick, so several options can be changed at once.", render: Choices },
    { id: "Context", title: "Context menu", description: "Everything in a context menu must also be reachable another way; many people never discover right-click.", render: Context },
    { id: "Bar", title: "Menu bar", description: "For application-style screens. Arrow keys move along the bar and into each menu.", render: Bar },
  ],
  usage: ["A menu holds actions. To choose a value for a form field, use Select.", "Group with separators and labels once there are more than about seven items.", "Menus are one level deep on purpose: submenus are hard to use with a pointer, a keyboard or a screen reader."],
  a11y: [
    "The WAI-ARIA menu button pattern, with menuitem, menuitemcheckbox and menuitemradio roles.",
    "Typing a letter jumps to the item that starts with it; disabled items stay focusable so they are announced.",
    "Destructive items are marked by an icon and wording as well as the danger colour.",
  ],
  keyboard: [
    ["Enter / Space / ↓", "Opens the menu on its first item"],
    ["↑", "Opens the menu on its last item"],
    ["↑ / ↓", "Moves between items"],
    ["Home / End", "Jumps to the first or last item"],
    ["A–Z", "Jumps to a matching item"],
    ["Escape", "Closes the menu and returns focus to the button"],
    ["← / →", "In a menu bar, moves to the previous or next menu"],
    ["Shift + F10", "Opens a context menu from the keyboard"],
  ],
});
