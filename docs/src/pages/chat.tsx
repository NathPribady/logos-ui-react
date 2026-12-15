import * as React from "react";
import { Attachment, Avatar, Bubble, Button, CopyButton, IconUpload, Marker, Message, MessageList, MessageInput, Text, useMediaQuery } from "@logosid/ui";
import { Col, definePage } from "../lib/page";

interface Line {
  id: number;
  from: "me" | "them";
  text: string;
  time: string;
}

const opening: Line[] = [
  { id: 1, from: "them", text: "Good morning. The reading room is open from 9 to 4 today. How can we help?", time: "09:02" },
  { id: 2, from: "me", text: "I would like to see the 1957 annual report of the market women's cooperative.", time: "09:04" },
  { id: 3, from: "them", text: "We hold it in Semarang. It is fragile, so we can prepare a scan for you instead of the original.", time: "09:05" },
];

export function Conversation() {
  const [lines, setLines] = React.useState(opening);
  const [typing, setTyping] = React.useState(false);
  const timer = React.useRef<number | undefined>(undefined);
  // The hint describes a hardware keyboard, so a touch screen does not show it.
  const touch = useMediaQuery("(pointer: coarse)");
  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  const send = (text: string) => {
    const now = "09:06";
    setLines((l) => [...l, { id: l.length + 1, from: "me", text, time: now }]);
    setTyping(true);
    timer.current = window.setTimeout(() => {
      setTyping(false);
      setLines((l) => [...l, { id: l.length + 1, from: "them", text: "Thank you. This is a sample reply; nothing was sent anywhere.", time: now }]);
    }, 1200);
  };

  return (
    <Col max={520} gap={12}>
      <MessageList label="Conversation with the reading room" busy={typing} style={{ height: 360, border: "1px solid var(--lg-border)", borderRadius: "var(--lg-radius-lg)" }}>
        <Marker>Today</Marker>
        {lines.map((line) => (
          <Message key={line.id} from={line.from} name={line.from === "them" ? "Reading room" : undefined} avatar={line.from === "them" ? <Avatar name="Reading room" size="sm" /> : undefined} time={line.time}>
            <Bubble>{line.text}</Bubble>
            {line.id === 3 && <Attachment name="How to request a scan.pdf" meta="PDF, 180 kB" href="#request-a-scan" />}
          </Message>
        ))}
        {typing && (
          <Message from="them" avatar={<Avatar name="Reading room" size="sm" />}>
            <Bubble pending pendingLabel="The reading room is typing" />
          </Message>
        )}
      </MessageList>
      <MessageInput label="Message to the reading room" placeholder="Write a message" busy={typing} onStop={() => setTyping(false)} onSubmit={send} hint={touch ? undefined : "Enter sends. Shift and Enter starts a new line."} />
    </Col>
  );
}

export function Parts() {
  return (
    <Col max={520} gap={16}>
      <Marker tone="primary">New messages</Marker>
      <Message from="them" name="Wiryono" time="14:20" avatar={<Avatar name="Wiryono" size="sm" />} actions={<CopyButton value="The photographs arrived this morning." size="sm" variant="ghost" />}>
        <Bubble>The photographs arrived this morning.</Bubble>
        <Attachment kind="image" name="harbour-workers-1954.jpg" meta="JPEG, 2.4 MB" href="#photograph" />
      </Message>
      <Message from="me" time="14:22" status="Seen">
        <Bubble>Thank you. I will catalogue them this week.</Bubble>
      </Message>
      <Marker variant="note">Wiryono left the conversation</Marker>
    </Col>
  );
}

export function Composer() {
  const [files, setFiles] = React.useState(["minutes-1952.pdf", "congress-photo.jpg"]);
  const [sent, setSent] = React.useState("");
  return (
    <Col max={520} gap={12}>
      <MessageInput
        label="Note for the archivist"
        placeholder="Add a note for the archivist"
        onSubmit={setSent}
        attachments={files.length ? files.map((name, i) => <Attachment key={name} name={name} kind={name.endsWith(".jpg") ? "image" : "file"} meta={i === 0 ? "PDF, 1.1 MB" : "Uploading"} progress={i === 0 ? undefined : 60} onRemove={() => setFiles((f) => f.filter((n) => n !== name))} />) : undefined}
        tools={
          <Button variant="ghost" size="sm" onClick={() => setFiles((f) => (f.includes("letter.pdf") ? f : [...f, "letter.pdf"]))}>
            <IconUpload size={16} />
            Attach
          </Button>
        }
      />
      <Text size="sm" tone="muted" role="status">
        {sent ? `Sent: ${sent}` : "Nothing sent yet"}
      </Text>
    </Col>
  );
}

export function Comments() {
  return (
    <Col max={560} gap={20}>
      <Message name="Sari Wulandari" time="3 December 2026" avatar={<Avatar name="Sari Wulandari" size="sm" />}>
        <Text size="sm">The caption gives 1954, but the banner in the background belongs to the 1956 congress. Could the date be checked?</Text>
      </Message>
      <Message name="Archive team" time="4 December 2026" avatar={<Avatar name="Archive team" size="sm" />}>
        <Text size="sm">Thank you. We compared it with the congress programme and corrected the record to 1956.</Text>
      </Message>
    </Col>
  );
}

export default definePage({
  title: "Conversation",
  summary: "Messages, bubbles, attachments and a composer: for a help desk, an enquiry, or a comment thread under a record.",
  components: ["MessageList", "Message", "Bubble", "Attachment", "Marker", "MessageInput"],
  demos: [
    { id: "Conversation", title: "A conversation", description: "The list opens at the newest message and follows new ones. Scroll up and it stays where you are, with a button to jump back.", render: Conversation },
    { id: "Parts", title: "Messages, attachments and markers", description: "A message holds bubbles, files or any content. Markers carry dates and events between messages.", render: Parts },
    { id: "Composer", title: "Composer with attachments", description: "Files wait above the text until the message is sent.", render: Composer },
    { id: "Comments", title: "Comment thread", description: "Without bubbles, the same Message lays out comments under a record.", render: Comments },
  ],
  usage: [
    "Give MessageList a height, or put it in a flex column, so it scrolls inside its own area.",
    "Set busy while a reply is still being written, so screen readers announce it once, complete.",
    "Format times yourself and pass them as text, so they match the rest of your page.",
    "On touch keyboards Enter always starts a new line and the button sends; with a hardware keyboard Enter sends.",
  ],
  a11y: [
    "The list is a log region with a name: new messages are announced politely without moving focus.",
    "Your own messages are announced as “You”; other senders by the name you give.",
    "The list is a tab stop, so it can be scrolled with the arrow keys.",
    "The composer never sends while an input method is composing a character, and its send button has a text label.",
  ],
  keyboard: [
    ["Enter", "Sends the message (hardware keyboards)"],
    ["Shift + Enter", "Starts a new line"],
    ["↑ / ↓", "Scrolls the message list when it has focus"],
  ],
});
