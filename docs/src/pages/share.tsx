import { CopyButton, ShareButton } from "@logosid/ui";
import { Row, definePage } from "../lib/page";

export function Copy() {
  return (
    <Row>
      <CopyButton value="https://logosid.app/records/r05" />
      <CopyButton value="https://logosid.app/records/r05" variant="outline">
        Copy link
      </CopyButton>
      <CopyButton value={() => new Date().toISOString()} variant="soft">
        Copy the current time
      </CopyButton>
    </Row>
  );
}

export function Share() {
  return (
    <Row>
      <ShareButton url="https://logosid.app" title="Logos ID" align="start" />
      <ShareButton url="https://logosid.app" title="Logos ID" channels={["copy", "whatsapp", "email"]} variant="ghost" align="start">
        Send to a friend
      </ShareButton>
    </Row>
  );
}

export default definePage({
  title: "Copy and share",
  summary: "A button that copies text and confirms it, and a share menu that needs no third-party scripts.",
  components: ["CopyButton", "ShareButton"],
  demos: [
    { id: "Copy", title: "Copy button", description: "The icon becomes a check mark for two seconds and “Copied” is announced.", render: Copy },
    { id: "Share", title: "Share button", description: "Copies the link, opens the device's share sheet where one exists, or opens a network's share page in a new tab.", render: Share },
  ],
  a11y: ["The confirmation is announced through a polite live region; it does not move focus.", "The share menu is a Menu: arrow keys move, Enter opens the destination, Escape closes it."],
});
