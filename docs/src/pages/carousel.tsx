import { Card, CardDescription, CardTitle, Carousel } from "@logosid/ui";
import { definePage } from "../lib/page";
import { picture, records } from "../lib/sample";

export function Slides() {
  return (
    <Carousel label="Photographs from the collection (generated placeholders)">
      {[0, 1, 2, 3].map((i) => (
        <figure key={i} style={{ margin: 0 }}>
          <img src={picture(i, 960, 420)} alt={`Placeholder landscape ${i + 1}`} style={{ display: "block", width: "100%", borderRadius: 12 }} />
          <figcaption style={{ marginTop: 8, fontSize: 14, color: "var(--lg-fg-muted)" }}>Placeholder image {i + 1} of 4</figcaption>
        </figure>
      ))}
    </Carousel>
  );
}

export function Cards() {
  return (
    <Carousel label="Recently added" perView={3}>
      {records.slice(0, 7).map((r) => (
        <Card key={r.id} padding="sm" style={{ height: "100%" }}>
          <CardTitle>{r.title}</CardTitle>
          <CardDescription>
            {r.type}, {r.place}, {r.year}
          </CardDescription>
        </Card>
      ))}
    </Carousel>
  );
}

export default definePage({
  title: "Carousel",
  summary: "A row of slides that scrolls sideways, built on native scrolling and scroll snap.",
  components: ["Carousel"],
  demos: [
    { id: "Slides", title: "One slide at a time", description: "Swipe, scroll, use the buttons, or focus the track and press the arrow keys.", render: Slides },
    { id: "Cards", title: "Several per view", description: "Three per view on wide screens; on phones one slide with the next peeking in, to show there is more.", render: Cards },
  ],
  usage: ["People rarely go past the first slide. Put only optional or equal content in a carousel, never the one thing everyone must see.", "There is no autoplay, on purpose: content that moves by itself must have a pause control and distracts readers (WCAG 2.2.2)."],
  a11y: [
    "The carousel is a named region; each slide is a group labelled “2 of 7”.",
    "The track is a scrollable tab stop, so the arrow keys scroll it natively.",
    "Previous and next are real buttons, disabled at the ends, and the dots have names and a current state.",
    "Smooth scrolling is turned off under reduced motion.",
  ],
  keyboard: [["← / →", "Scrolls the focused track"]],
});
