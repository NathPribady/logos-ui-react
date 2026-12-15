import { Button, toast } from "@logosid/ui";
import { Row, definePage } from "../lib/page";

export function Variants() {
  return (
    <Row>
      <Button variant="outline" onClick={() => toast("Added to your reading list")}>
        Plain
      </Button>
      <Button variant="outline" onClick={() => toast.success("Changes saved", "The record is now public.")}>
        Success
      </Button>
      <Button variant="outline" onClick={() => toast.error("Could not upload", "The file is larger than 10 MB.")}>
        Error
      </Button>
      <Button variant="outline" onClick={() => toast.warning("You are offline", "Changes will be saved when you reconnect.")}>
        Warning
      </Button>
    </Row>
  );
}

export function WithAction() {
  return (
    <Row>
      <Button variant="outline" onClick={() => toast({ title: "Record removed from the list", action: { label: "Undo", onClick: () => toast("Restored") } })}>
        With undo
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.promise(new Promise((resolve) => setTimeout(resolve, 1800)), {
            loading: "Preparing your download",
            success: "Download ready",
            error: "Could not prepare the download",
          })
        }
      >
        Follow a promise
      </Button>
      <Button variant="ghost" onClick={() => toast.dismiss()}>
        Dismiss all
      </Button>
    </Row>
  );
}

export default definePage({
  title: "Toast",
  summary: "A brief message that appears, confirms, and leaves. Call toast() from anywhere, even outside React; mount one Toaster.",
  imports: ["toast", "Toaster"],
  components: ["Toaster"],
  demos: [
    { id: "Variants", title: "Variants", render: Variants },
    { id: "WithAction", title: "With an action, or following a promise", description: "A toast with an action stays for ten seconds instead of five.", render: WithAction },
  ],
  usage: [
    "Use toasts for confirmations people can afford to miss. Anything they must read or act on belongs in the page, as an Alert or a Dialog.",
    "Keep it to a few words, and repeat the verb of the action: “Publish” leads to “Published”.",
    "Offer Undo instead of asking “Are you sure?” wherever an action can be reversed.",
  ],
  a11y: [
    "Toasts are announced through a live region: errors assertively, the rest politely. Focus does not move.",
    "The timer pauses while the pointer or keyboard focus is on a toast, so there is time to read it and reach its action (WCAG 2.2.1).",
    "The region is a landmark named “Notifications”, and every toast has a dismiss button.",
  ],
  keyboard: [["Escape", "Dismisses the focused toast"]],
});
