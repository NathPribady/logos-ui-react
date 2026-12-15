import * as React from "react";
import { Badge, Button, Chip, Drawer, Empty, FacetGroup, FacetList, Highlight, IconFilter, IconSearch, Item, ItemGroup, NativeSelect, Pagination, RangeSlider, SearchInput, fold, useMediaQuery } from "@logosid/ui";
import { definePage } from "../lib/page";
import { cover, places, recordTypes, records } from "../lib/sample";

const PAGE = 4;

export function SearchPage() {
  const [query, setQuery] = React.useState("");
  const [types, setTypes] = React.useState<string[]>([]);
  const [cities, setCities] = React.useState<string[]>([]);
  const [range, setRange] = React.useState<[number, number]>([1950, 1994]);
  const [sort, setSort] = React.useState("relevance");
  const [page, setPage] = React.useState(1);
  const wide = useMediaQuery("(min-width: 900px)", true);

  const q = fold(query.trim());
  const matches = (r: (typeof records)[number], skip?: "type" | "place") =>
    (skip === "type" || !types.length || types.includes(r.type)) && (skip === "place" || !cities.length || cities.includes(r.place)) && r.year >= range[0] && r.year <= range[1] && (!q || fold(`${r.title} ${r.excerpt} ${r.place}`).includes(q));
  const found = records.filter((r) => matches(r)).sort((a, b) => (sort === "oldest" ? a.year - b.year : sort === "newest" ? b.year - a.year : 0));
  const shown = found.slice((page - 1) * PAGE, page * PAGE);
  const reset = () => (setTypes([]), setCities([]), setRange([1950, 1994]), setPage(1));
  const active = types.length + cities.length + (range[0] !== 1950 || range[1] !== 1994 ? 1 : 0);
  const update = <T,>(set: (v: T) => void) => (v: T) => (set(v), setPage(1));

  // Counts ignore the facet's own selection, so options show what choosing them would add.
  const filters = (
    <>
      <FacetGroup title="Type" activeCount={types.length} onClear={() => update(setTypes)([])}>
        <FacetList label="Type" value={types} onValueChange={update(setTypes)} options={recordTypes.map((t) => ({ value: t, label: t, count: records.filter((r) => r.type === t && matches(r, "type")).length }))} />
      </FacetGroup>
      <FacetGroup title="Place" activeCount={cities.length} onClear={() => update(setCities)([])}>
        <FacetList label="Place" searchable limit={5} value={cities} onValueChange={update(setCities)} options={places.map((p) => ({ value: p.name, label: p.name, count: records.filter((r) => r.place === p.name && matches(r, "place")).length }))} />
      </FacetGroup>
      <FacetGroup title="Years">
        <RangeSlider label="Years" min={1950} max={1994} value={range} onValueChange={update(setRange)} showValues />
      </FacetGroup>
    </>
  );

  return (
    <div style={{ padding: "clamp(16px, 3vw, 28px)", display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 20 }}>
      <form role="search" onSubmit={(e) => e.preventDefault()} style={{ display: "flex", gap: 8 }}>
        <SearchInput size="lg" value={query} onValueChange={update(setQuery)} aria-label="Search the archive" placeholder="Search the archive" style={{ flex: 1 }} />
        <Button type="submit" size="lg">
          Search
        </Button>
      </form>
      <div style={{ display: "grid", gridTemplateColumns: wide ? "240px minmax(0, 1fr)" : "minmax(0, 1fr)", gap: 32, alignItems: "start" }}>
        {wide && <aside aria-label="Filters">{filters}</aside>}
        <section aria-label="Results" style={{ minWidth: 0, display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 12 }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
            <p role="status" style={{ margin: 0, marginRight: "auto", fontWeight: 600 }}>
              {found.length} {found.length === 1 ? "record" : "records"}
            </p>
            {!wide && (
              <Drawer trigger={<Button variant="outline" size="sm"><IconFilter size={16} />Filters{active > 0 && <Badge size="sm">{active}</Badge>}</Button>} title="Filters">
                {filters}
              </Drawer>
            )}
            <NativeSelect size="sm" aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)} style={{ width: "auto" }} options={[{ value: "relevance", label: "Most relevant" }, { value: "newest", label: "Newest first" }, { value: "oldest", label: "Oldest first" }]} />
          </div>
          {active > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {types.map((t) => (
                <Chip key={t} size="sm" onRemove={() => update(setTypes)(types.filter((x) => x !== t))} removeLabel={`Remove filter ${t}`}>
                  {t}
                </Chip>
              ))}
              {cities.map((c) => (
                <Chip key={c} size="sm" onRemove={() => update(setCities)(cities.filter((x) => x !== c))} removeLabel={`Remove filter ${c}`}>
                  {c}
                </Chip>
              ))}
              <Button variant="link" size="sm" onClick={reset}>
                Clear all
              </Button>
            </div>
          )}
          {found.length === 0 ? (
            <Empty icon={<IconSearch />} title={query ? `No records match “${query}”` : "No records match these filters"} description="Try fewer words or remove a filter." actions={<Button variant="outline" onClick={() => (reset(), setQuery(""))}>Start again</Button>} />
          ) : (
            <ItemGroup divided>
              {shown.map((r) => (
                <Item key={r.id} as="li" titleLevel={3} href="?p=pattern-record" media={<img src={cover(r.title, records.indexOf(r))} alt="" />} eyebrow={r.type} title={<Highlight text={r.title} query={query} />} meta={`${r.creator}, ${r.place}, ${r.year}`} description={<Highlight text={r.excerpt} query={query} />} clamp={2} tags={r.access === "Members" ? <Badge variant="neutral" size="sm">Members</Badge> : <Badge variant="success" size="sm">Open access</Badge>} />
              ))}
            </ItemGroup>
          )}
          {found.length > PAGE && <Pagination page={page} pageCount={Math.ceil(found.length / PAGE)} onPageChange={setPage} />}
        </section>
      </div>
    </div>
  );
}

export default definePage({
  title: "Search results",
  summary: "A complete search page built from the library: a search box, facets with counts, active filters as chips, sortable results and pagination.",
  demos: [{ id: "SearchPage", title: "A working example", description: "Everything filters the sample records. Below 900 pixels the facets move into a drawer behind a Filters button that shows how many are active.", render: SearchPage, frame: "plain" }],
  usage: [
    "Keep the search box and the result count at the top, and update the count as filters change.",
    "Show each active filter as a removable chip above the results, with one “Clear all”.",
    "Counts beside facet options should say what choosing the option would give, so nobody filters down to nothing.",
    "On server-rendered pages, make every filter and page a URL (FacetList getHref, Pagination getHref) so results can be shared and bookmarked.",
  ],
  a11y: [
    "The form has role search; filters and results are labelled regions, so screen-reader users can jump between them.",
    "The result count is a status region: it is announced whenever the results change.",
    "Result titles are headings, which makes the list quick to scan with a screen reader.",
  ],
});
