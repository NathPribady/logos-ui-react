import * as React from "react";
import { Badge, Button, Empty, Highlight, IconMapPin, IconSearch, Item, ItemGroup, Map, MapMarker, RangeSlider, SearchInput, ToggleGroup, fold } from "@logosid/ui";
import { placeOf, recordTypes, records } from "./sample";

const FIRST = 1950;
const LAST = 1994;

/**
 * A small archive browser built only from library components: search, type
 * filters, a year range with a histogram, a result list and a map that stay in
 * step. All records are sample data.
 */
export function Explorer() {
  const [query, setQuery] = React.useState("");
  const [types, setTypes] = React.useState<string[]>([]);
  const [range, setRange] = React.useState<[number, number]>([FIRST, LAST]);
  const [place, setPlace] = React.useState<string | null>(null);

  const q = fold(query.trim());
  const found = records.filter((r) => (!types.length || types.includes(r.type)) && r.year >= range[0] && r.year <= range[1] && (!q || fold(`${r.title} ${r.place} ${r.creator}`).includes(q)));
  const byPlace = found.reduce<Record<string, typeof records>>((acc, r) => ({ ...acc, [r.place]: [...(acc[r.place] ?? []), r] }), {});
  // Records per five-year bin, for the bars above the year slider.
  const bins = Array.from({ length: (LAST - FIRST + 1) / 5 }, (_, i) => records.filter((r) => r.year >= FIRST + i * 5 && r.year < FIRST + (i + 1) * 5).length);

  return (
    <div className="explorer">
      <div className="explorer__bar">
        <SearchInput value={query} onValueChange={setQuery} aria-label="Search the sample archive" placeholder="Search titles, places, creators" />
        <ToggleGroup label="Record type" variant="pills" size="sm" options={recordTypes.map((t) => ({ value: t, label: `${t}s` }))} value={types} onValueChange={setTypes} />
      </div>
      <div className="explorer__body">
        <div className="explorer__map">
          <Map label="Places of the records found" bounds={[[95, -11], [141, 6]]} center={place ? placeOf(place).position : undefined} zoom={place ? 6 : undefined} height={340}>
          {Object.entries(byPlace).map(([name, list]) => (
            <MapMarker key={name} position={placeOf(name).position} label={`${name}: ${list.length} ${list.length === 1 ? "record" : "records"}`} selected={name === place}>
              {list.map((r) => (
                <div key={r.id}>
                  {r.title}, {r.year}
                </div>
              ))}
            </MapMarker>
          ))}
          </Map>
          <RangeSlider label="Years" min={FIRST} max={LAST} value={range} onValueChange={setRange} histogram={bins} showValues />
        </div>
        <div className="explorer__list">
          <p className="explorer__count" role="status">
            {found.length} of {records.length} records
          </p>
          {found.length === 0 ? (
            <Empty plain icon={<IconSearch />} title="No records match" description="Try a wider range of years or fewer filters." actions={<Button variant="outline" size="sm" onClick={() => (setQuery(""), setTypes([]), setRange([FIRST, LAST]))}>Clear filters</Button>} />
          ) : (
            <ItemGroup divided className="explorer__results" tabIndex={0} aria-label="Records found">
              {found.map((r) => (
                <Item
                  key={r.id}
                  as="li"
                  size="sm"
                  className="explorer__item"
                  data-current={r.place === place}
                  title={<Highlight text={r.title} query={query} />}
                  meta={`${r.type}, ${r.place}, ${r.year}`}
                  tags={r.access === "Members" ? <Badge variant="neutral" size="sm">Members</Badge> : undefined}
                  actions={
                    <Button variant="ghost" size="icon-sm" aria-label={`Show ${r.place} on the map`} aria-pressed={r.place === place} onClick={() => setPlace(r.place === place ? null : r.place)}>
                      <IconMapPin size={16} />
                    </Button>
                  }
                />
              ))}
            </ItemGroup>
          )}
        </div>
      </div>
    </div>
  );
}
