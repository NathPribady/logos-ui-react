import * as React from "react";
import { Alert, Banner, Button, Callout } from "@logosid/ui";
import { Col, definePage } from "../lib/page";

export function Alerts() {
  const [shown, setShown] = React.useState(true);
  return (
    <Col>
      <Alert title="Your request was sent">We will email you when the items are ready, usually within two working days.</Alert>
      <Alert variant="success" title="Payment received">
        Thank you. A receipt is on its way to your inbox.
      </Alert>
      <Alert variant="warning" title="The reading room closes early on Friday" actions={<Button size="sm" variant="outline">See opening hours</Button>}>
        Last entry is at 14:00 because of maintenance.
      </Alert>
      {shown ? (
        <Alert variant="danger" title="We could not save your changes" onClose={() => setShown(false)}>
          The connection dropped. Your text is still here: try saving again.
        </Alert>
      ) : (
        <Button variant="outline" size="sm" onClick={() => setShown(true)} style={{ alignSelf: "flex-start" }}>
          Show the dismissed alert again
        </Button>
      )}
    </Col>
  );
}

export function Callouts() {
  return (
    <Col max={620}>
      <Callout title="About these figures">Counts cover material catalogued up to December. Two donated collections are still being processed.</Callout>
      <Callout tone="primary" title="Members can read the full text">
        The first chapter is open to everyone. <a className="lg-link" href="?p=alert">Become a member</a> to continue.
      </Callout>
      <Callout tone="warning" title="Contains distressing material">
        This file includes first-hand accounts of violence.
      </Callout>
    </Col>
  );
}

export function Banners() {
  return (
    <div>
      <Banner action={<Button size="sm" variant="secondary">Donate</Button>}>Help us digitise 2,000 more photographs this year.</Banner>
      <Banner tone="neutral" dismissible aria-label="Maintenance notice">
        The catalogue will be read-only on Sunday from 02:00 to 04:00.
      </Banner>
    </div>
  );
}

export default definePage({
  title: "Alert, callout, banner",
  summary: "Three ways to say something important. An alert reports what just happened, a callout is a note that belongs to the content, a banner speaks for the whole site.",
  components: ["Alert", "Callout", "Banner"],
  demos: [
    { id: "Alerts", title: "Alert", description: "For the result of an action or a change in state. It can carry actions and a close button.", render: Alerts },
    { id: "Callouts", title: "Callout", description: "A static aside inside an article: a method note, an access notice, a content warning.", render: Callouts },
    { id: "Banners", title: "Banner", description: "A full-width strip at the top of the page. With storageKey, a dismissed banner stays dismissed.", render: Banners, frame: "plain" },
  ],
  usage: ["Say what happened and what to do next, in that order.", "For a brief confirmation that needs no action (“Saved”), use a toast.", "One banner at a time. Two banners is a sign that neither is important enough."],
  a11y: [
    "Danger and warning alerts are announced immediately (role alert); the others politely (role status). Because of that, render an Alert when the event happens, not on page load. For notes that are always there, use Callout, which is not a live region.",
    "Every tone has an icon and a title, so the meaning does not rest on colour.",
    "Text on each tinted background meets 4.5 to 1 in both themes.",
  ],
});
