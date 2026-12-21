import * as React from "react";
import { BarList, Button, Code, Grid, Legend, Map, MapAreas, MapBubbles, MapLines, MapMarker, MapPoints, Text, type GeoFeature, type MapHandle } from "@logosid/ui";
import shapes from "../data/southeast-asia.json";
import { Col, Row, definePage } from "../lib/page";
import { places, records } from "../lib/sample";

export function Markers() {
  return (
    <Map label="Cities with a reading room (sample data)" bounds={[[95, -11], [141, 6]]} height={380}>
      {places
        .filter((p) => !["Bandung", "Semarang", "Yogyakarta", "Denpasar"].includes(p.name))
        .map((p) => (
        <MapMarker key={p.name} position={p.position} label={p.name}>
          {records.filter((r) => r.place === p.name).length || "No"} sample records.{" "}
          <a className="lg-link" href="?p=map">
            Open the list
          </a>
        </MapMarker>
        ))}
    </Map>
  );
}

// 600 invented points scattered around the sample cities.
const cloud = places.flatMap((p, i) =>
  Array.from({ length: 38 }, (_, k) => {
    const angle = k * 2.399963;
    const radius = 0.08 * Math.sqrt(k + 1) * (1 + (i % 3) * 0.3);
    return { position: [p.position[0] + Math.cos(angle) * radius, p.position[1] + Math.sin(angle) * radius * 0.8] as [number, number], label: `${p.name}, record ${k + 1}`, color: k % 4 === 0 ? "var(--lg-chart-2)" : undefined };
  }),
);

export function Points() {
  const [picked, setPicked] = React.useState("Click a dot");
  return (
    <Col>
      <Map label="Where the sample records were made" defaultCenter={[110.4, -7.2]} defaultZoom={7} height={380}>
        <MapPoints points={cloud} radius={4} opacity={0.85} onPointClick={(p) => setPicked(p.label ?? "")} />
      </Map>
      <Row>
        <Legend
          items={[
            { label: "Documents", shape: "dot", color: "var(--lg-chart-1)" },
            { label: "Photographs", shape: "dot", color: "var(--lg-chart-2)" },
          ]}
        />
        <Text as="span" size="sm" tone="muted" role="status">
          {picked}
        </Text>
      </Row>
    </Col>
  );
}

// Invented counts. Neighbouring cities get smaller numbers, so the circles overlap only a little.
const counts: Record<string, number> = { Jakarta: 196, Makassar: 184, Medan: 159, Surabaya: 142, Palembang: 88, Denpasar: 71, Yogyakarta: 61, Padang: 47, Pontianak: 35 };
const byPlace = places.filter((place) => counts[place.name]).map((place) => ({ position: place.position, value: counts[place.name]!, label: `${place.name}: ${counts[place.name]} records`, name: place.name }));

export function Bubbles() {
  const [picked, setPicked] = React.useState<string | null>(null);
  return (
    <Grid min="260px" gap={4}>
      <Map label="Records by place" bounds={[[97, -10], [121, 5]]} height={360}>
        <MapBubbles bubbles={byPlace} maxRadius={24} showValues onBubbleClick={(b) => setPicked(b.name)} />
      </Map>
      <Col gap={12}>
        <BarList label="Records by place" limit={6} items={byPlace.map((b) => ({ label: b.name, value: b.value }))} />
        <Text size="sm" tone="muted" role="status">
          {picked ? `Chosen: ${picked}` : "Press a circle to choose a place"}
        </Text>
      </Col>
    </Grid>
  );
}

export function Lines() {
  const hub = places[0]!;
  return (
    <Map label="Letters sent from Jakarta (sample data)" bounds={[[95, -11], [141, 6]]} height={360}>
      <MapLines curved lines={places.slice(5, 16).map((p) => ({ path: [hub.position, p.position] }))} />
      {places.slice(5, 16).map((p) => (
        <MapMarker key={p.name} variant="dot" color="var(--lg-chart-2)" position={p.position} label={p.name} />
      ))}
      <MapMarker position={hub.position} label={hub.name} />
    </Map>
  );
}

export function Controlled() {
  const map = React.useRef<MapHandle>(null);
  const [view, setView] = React.useState("");
  return (
    <Col>
      <Row gap={8}>
        {places.slice(0, 4).map((p) => (
          <Button key={p.name} size="sm" variant="outline" onClick={() => map.current?.flyTo({ center: p.position, zoom: 9 })}>
            {p.name}
          </Button>
        ))}
        <Button size="sm" variant="ghost" onClick={() => map.current?.fitBounds([[95, -11], [141, 6]])}>
          Show all
        </Button>
      </Row>
      <Map ref={map} label="A map moved by buttons" height={320} onViewChange={(v) => setView(`Centre ${v.center[0].toFixed(2)}, ${v.center[1].toFixed(2)} at zoom ${v.zoom.toFixed(1)}`)} />
      <Text size="sm" tone="muted">
        {view}
      </Text>
    </Col>
  );
}

function Guide() {
  return (
    <div className="docs-guide">
      <p>
        The map draws standard web-map tiles and positions your markers itself, with no map library behind it. By default the tiles come from OpenStreetMap's public servers, which are meant for light use: for a production site, pass <Code>tileUrl</Code> and <Code>attribution</Code> for your own tile provider. Whatever the source, the attribution must stay visible.
      </p>
    </div>
  );
}

const countries = (shapes as unknown as GeoFeature[]).map((f) => ({ geometry: f.geometry, label: String(f.properties?.name) }));

export function Areas() {
  const [picked, setPicked] = React.useState("Click a country");
  return (
    <Col>
      <Map label="Sample records over country outlines, no tiles" bounds={[[95, -11], [141, 6]]} height={380} tileUrl={null} maxZoom={9}>
        <MapAreas areas={countries} onAreaClick={(a) => setPicked(a.label)} />
        <MapPoints points={cloud} radius={3} opacity={0.85} />
      </Map>
      <Text as="span" size="sm" tone="muted" role="status">
        {picked}
      </Text>
    </Col>
  );
}

export default definePage({
  title: "Map",
  summary: "A pannable, zoomable map with markers, popups, bulk points and lines, at a fraction of the weight of a map library.",
  components: ["Map", "MapMarker", "MapPoints", "MapBubbles", "MapLines", "MapAreas"],
  Body: Guide,
  demos: [
    { id: "Markers", title: "Markers with popups", description: "Each marker is a button. Its popup takes focus, closes with Escape, and the map slides so it is fully in view.", render: Markers },
    { id: "Points", title: "Hundreds of points", description: "MapPoints draws all dots as a few SVG paths, so thousands stay smooth. Hover for a label, click to select.", render: Points },
    { id: "Bubbles", title: "Circles sized by a number", description: "MapBubbles scales each circle's area to its value and draws the large ones first, so small ones stay on top. Pair it with the same figures as a list.", render: Bubbles },
    { id: "Lines", title: "Lines and dot markers", description: "Curved lines suit connections between places; straight ones suit routes.", render: Lines },
    { id: "Areas", title: "Outlines instead of tiles", description: "With tileUrl={null} the map loads nothing from outside: MapAreas draws the land from your own GeoJSON, and the layers sit on top.", render: Areas },
    { id: "Controlled", title: "Moving the map from outside", description: "A ref gives flyTo, fitBounds and getView. Changing the center or zoom props also moves it.", render: Controlled },
  ],
  usage: [
    "By default the map does not steal the page scroll: zooming needs Ctrl or ⌘ with the wheel, or two fingers on touch screens, and a hint says so. Use gestures=\"greedy\" only when the map fills the screen.",
    "Give the same records as a list or table next to the map. A map is a poor way to find one item, and bulk points cannot be reached from the keyboard.",
    "Markers pile up when zoomed out. Past a few dozen places, switch to MapPoints or group them by region.",
    "With tileUrl={null} and MapAreas the map needs no tile provider, works offline and passes a strict Content-Security-Policy. Simplify the shapes first; a regional map rarely needs more than a few thousand points.",
    "On dark themes the tiles are inverted and muted with a CSS filter, so the data stays the brightest thing on the map.",
  ],
  a11y: [
    "The map is a named region with one tab stop and a description of its keys; markers follow in the tab order.",
    "Tabbing to a marker that is outside the view brings it to the centre.",
    "Zoom and reset are real buttons with names, 44 pixels on touch screens.",
    "Circles you can press are buttons named by their label, and answer on at least 24 pixels however small they are drawn. Circles without an action are hidden from screen readers, so give their numbers as a list.",
    "Map tiles are images of text and cannot be made accessible: anything that matters must also be in your markers, labels or the accompanying list.",
  ],
  keyboard: [
    ["↑ / ↓ / ← / →", "Moves the map"],
    ["+ / −", "Zooms in or out"],
    ["0", "Returns to the starting view"],
    ["Tab", "Moves to the next marker or control"],
    ["Enter / Space", "Opens a marker's popup"],
    ["Escape", "Closes the popup"],
  ],
});
