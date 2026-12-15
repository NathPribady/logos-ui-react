import * as React from "react";
import { BarList, Button, IconPause, IconPlay, Legend, Map, MapMarker, SegmentedControl, Slider, Stat, useMediaQuery } from "@logosid/ui";
import { definePage } from "../lib/page";
import { placeOf, records, type RecordType } from "../lib/sample";

const COLORS: Record<string, string> = { Text: "var(--lg-chart-1)", Image: "var(--lg-chart-2)", Sound: "var(--lg-chart-4)" };
const kindOf = (t: RecordType) => (t === "Photograph" ? "Image" : t === "Recording" ? "Sound" : "Text");

export function MapExplorer() {
  const [year, setYear] = React.useState(1975);
  const [kind, setKind] = React.useState("all");
  const [playing, setPlaying] = React.useState(false);
  const wide = useMediaQuery("(min-width: 900px)", true);

  // The play button steps through the years; it stops at the end and can be paused at any time.
  React.useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setYear((y) => (y >= 1994 ? (setPlaying(false), y) : y + 1)), 220);
    return () => clearInterval(timer);
  }, [playing]);

  const shown = records.filter((r) => r.year <= year && (kind === "all" || kindOf(r.type) === kind));
  const byPlace = Object.entries(shown.reduce<Record<string, typeof records>>((acc, r) => ({ ...acc, [r.place]: [...(acc[r.place] ?? []), r] }), {}));

  return (
    <div style={{ padding: "clamp(16px, 3vw, 28px)", display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 16 }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
        <SegmentedControl label="Kind of record" variant="pills" size="sm" value={kind} onValueChange={setKind} options={[{ value: "all", label: "All" }, { value: "Text", label: "Text" }, { value: "Image", label: "Images" }, { value: "Sound", label: "Sound" }]} />
        <Legend style={{ marginLeft: "auto" }} items={Object.entries(COLORS).map(([label, color]) => ({ label, color, shape: "dot" as const }))} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: wide ? "minmax(0, 1fr) 260px" : "minmax(0, 1fr)", gap: 24, alignItems: "start" }}>
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 12, minWidth: 0 }}>
          <Map label={`Sample records up to ${year}`} bounds={[[95, -11], [141, 6]]} height={wide ? 400 : 300}>
            {byPlace.map(([name, list]) => (
              <MapMarker key={name} variant="dot" color={COLORS[kindOf(list[0]!.type)]} position={placeOf(name).position} label={`${name}: ${list.length} ${list.length === 1 ? "record" : "records"}`}>
                {list.map((r) => (
                  <div key={r.id}>
                    {r.year}: {r.title}
                  </div>
                ))}
              </MapMarker>
            ))}
          </Map>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Button variant="outline" size="icon" aria-label={playing ? "Pause" : "Play through the years"} onClick={() => (year >= 1994 && !playing ? (setYear(1950), setPlaying(true)) : setPlaying(!playing))}>
              {playing ? <IconPause /> : <IconPlay />}
            </Button>
            <Slider aria-label="Show records up to year" min={1950} max={1994} value={year} onValueChange={(v) => (setPlaying(false), setYear(v))} showValue style={{ flex: 1 }} />
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 20 }}>
          <Stat value={shown.length} label={`Records up to ${year}`} description={`In ${byPlace.length} ${byPlace.length === 1 ? "place" : "places"}`} />
          <BarList label="Records by place" items={byPlace.map(([name, list]) => ({ label: name, value: list.length }))} limit={6} />
        </div>
      </div>
    </div>
  );
}

export default definePage({
  title: "Map explorer",
  summary: "A map that answers “where, and when?”: markers filtered by kind and by a year you can drag or play through, with the same data as a ranked list beside it.",
  demos: [{ id: "MapExplorer", title: "A working example", description: "Drag the year or press play. Marker colour shows the kind of the earliest record at each place; the legend names the colours.", render: MapExplorer, frame: "plain" }],
  usage: [
    "Always pair the map with a list or ranking of the same data. People compare numbers in the list and find places on the map.",
    "Animation needs a pause button and a slider that can be operated directly; here play stops by itself at the last year.",
    "Keep colour to three or four categories on a map, and name them in a legend.",
    "For hundreds of places, switch from MapMarker to MapPoints and keep the list as the accessible route to each record.",
  ],
  a11y: [
    "Play is a named button whose label changes to Pause; nothing starts moving without being asked (WCAG 2.2.2).",
    "The year slider is a native range input, so it works from the keyboard and announces its value.",
    "Each marker is a button named with its place and count, and the ranked list repeats those numbers as text.",
  ],
});
