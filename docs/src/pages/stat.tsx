import { Grid, InfoTip, Sparkline, Stat } from "@logosid/ui";
import { definePage } from "../lib/page";
import { years } from "../lib/sample";

export function Basic() {
  return (
    <Grid min="180px" gap={4}>
      <Stat card value="12,480" label="Records" description="Across 38 collections" />
      <Stat card value="1,206" label="Recordings" description="812 hours of audio" />
      <Stat card tone="primary" value="64%" label="Open access" description="Free to read without an account" />
    </Grid>
  );
}

export function WithContext() {
  return (
    <Grid min="220px" gap={4}>
      <Stat
        card
        value="3,400–4,100"
        label={
          <>
            Estimated photographs <InfoTip label="About this estimate">A range, because two donated collections are still being counted.</InfoTip>
          </>
        }
        description="Counted so far: 3,412"
      />
      <Stat card value="1,284" label="Visitors this month" description={<Sparkline data={years.slice(-12).map((y) => y.records)} label="Visitors over the last twelve months, rising" />} />
    </Grid>
  );
}

export function Plain() {
  return (
    <Grid min="160px" gap={8}>
      <Stat size="lg" value="1952" label="Oldest record" />
      <Stat size="lg" value="16" label="Cities" />
      <Stat size="lg" value="5" label="Languages" />
    </Grid>
  );
}

export default definePage({
  title: "Stat",
  summary: "One number with its label. Use it for the few figures that summarise a page.",
  components: ["Stat"],
  demos: [
    { id: "Basic", title: "Stat tiles", render: Basic },
    { id: "WithContext", title: "Ranges, notes and trends", description: "An honest range reads better than false precision. An InfoTip explains a figure; a Sparkline shows its direction.", render: WithContext },
    { id: "Plain", title: "Without a card", render: Plain },
  ],
  usage: ["Three or four stats are a summary; twelve are a table.", "Say what the number counts and over what period, in the label or the description."],
  a11y: ["The value and label are read together, value first, as a group.", "Numbers use tabular figures so they do not shift as they update."],
});
