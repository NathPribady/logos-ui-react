import { ItemGroup, Item, Resizable, Text } from "@logosid/ui";
import { definePage } from "../lib/page";
import { records } from "../lib/sample";

export function Sideways() {
  return (
    <Resizable
      style={{ height: 260, border: "1px solid var(--lg-border)", borderRadius: 12 }}
      defaultSize={38}
      label="Resize the list of records"
      first={
        <ItemGroup divided style={{ padding: "4px 16px" }}>
          {records.slice(0, 5).map((r) => (
            <Item key={r.id} as="li" size="sm" title={r.title} meta={`${r.type}, ${r.year}`} />
          ))}
        </ItemGroup>
      }
      second={
        <div style={{ padding: 16 }}>
          <Text weight="semibold" tone="default">
            {records[0]!.title}
          </Text>
          <Text size="sm">{records[0]!.excerpt}</Text>
        </div>
      }
    />
  );
}

export function Vertical() {
  return (
    <Resizable
      orientation="vertical"
      style={{ height: 280, border: "1px solid var(--lg-border)", borderRadius: 12 }}
      defaultSize={60}
      first={<div className="demo-box" style={{ height: "100%", border: 0, borderRadius: 0 }}>Map</div>}
      second={<div className="demo-box" style={{ height: "100%", border: 0, borderRadius: 0 }}>Results</div>}
    />
  );
}

export default definePage({
  title: "Resizable panes",
  summary: "Two panes with a divider you can drag, for list-and-detail and map-and-results layouts.",
  components: ["Resizable"],
  demos: [
    { id: "Sideways", title: "Side by side", description: "Below 640 pixels the panes stack and the divider is removed.", render: Sideways },
    { id: "Vertical", title: "Stacked", render: Vertical },
  ],
  a11y: ["The divider is a focusable separator (the WAI-ARIA window splitter): it exposes its position as a percentage and has a name.", "Its visible line is thin, but the grab area is 24 pixels wide, with a grip that shows on hover and focus.", "Nothing has to be dragged: a press moves the divider by 10%, and turns around at the limits (WCAG 2.5.7)."],
  keyboard: [
    ["← / → (↑ / ↓ when stacked)", "Moves the divider by 2%"],
    ["Shift + arrow", "Moves it by 10%"],
    ["Home / End", "Moves it to its minimum or maximum"],
  ],
});
