import { AudioPlayer, Badge, Breadcrumb, Button, Callout, Citation, DescriptionList, Grid, Link, MediaCard, PageHeader, Prose, SectionHeader, ShareButton, Timeline, TimelineItem, useMediaQuery } from "@logosid/ui";
import * as React from "react";
import { definePage } from "../lib/page";
import { cover, records } from "../lib/sample";

function useTone() {
  // A short generated tone stands in for the recording, so the demo needs no audio file.
  return React.useMemo(() => {
    const rate = 8000;
    const n = rate * 2;
    const bytes = new Uint8Array(44 + n);
    const v = new DataView(bytes.buffer);
    const put = (at: number, s: string) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
    put(0, "RIFF"), v.setUint32(4, 36 + n, true), put(8, "WAVEfmt "), v.setUint32(16, 16, true), v.setUint16(20, 1, true), v.setUint16(22, 1, true);
    v.setUint32(24, rate, true), v.setUint32(28, rate, true), v.setUint16(32, 1, true), v.setUint16(34, 8, true), put(36, "data"), v.setUint32(40, n, true);
    for (let i = 0; i < n; i++) bytes[44 + i] = 128 + Math.round(36 * Math.sin((i / rate) * 2 * Math.PI * 294) * Math.min(1, i / 600, (n - i) / 600));
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return `data:audio/wav;base64,${btoa(binary)}`;
  }, []);
}

export function RecordPage() {
  const record = records[4]!;
  const tone = useTone();
  const wide = useMediaQuery("(min-width: 900px)", true);
  return (
    <article style={{ padding: "clamp(16px, 3vw, 28px)", display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 32 }}>
      <PageHeader
        titleLevel={2}
        breadcrumb={<Breadcrumb items={[{ label: "Archive", href: "?p=pattern-search" }, { label: "Oral history", href: "?p=pattern-search" }, { label: record.title }]} />}
        eyebrow={`${record.type}, ${record.year}`}
        title={record.title}
        lead={record.excerpt}
        meta={
          <>
            <Badge variant="neutral">Members</Badge>
            <span>42 minutes</span>
            <span>{record.place}</span>
          </>
        }
        actions={
          <>
            <ShareButton size="sm" url="https://logosid.app/records/r05" title={record.title} />
            <Button size="sm" variant="outline">
              Save
            </Button>
          </>
        }
      />
      <div style={{ display: "grid", gridTemplateColumns: wide ? "minmax(0, 1fr) 280px" : "minmax(0, 1fr)", gap: 40, alignItems: "start" }}>
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 24, minWidth: 0 }}>
          <AudioPlayer src={tone} title={record.title} description="Sample tone standing in for the recording" />
          <Callout tone="primary" title="Members can listen to the full recording">
            The first five minutes are open to everyone. <Link href="?p=pattern-record">Become a member</Link> to continue.
          </Callout>
          <Prose>
            <h3>Summary</h3>
            <p>
              The speaker grew up in a dyeing household and took over the workshop in her twenties. She describes the craft in detail: drawing with wax, the order of the dye baths, and how patterns were traded between families.
            </p>
            <blockquote>
              <p>My mother never wrote a pattern down. She said the hand remembers what the paper forgets.</p>
            </blockquote>
            <p>The second half turns to the years when dyes were scarce and to the eleven women who worked beside her. All of this text is sample content.</p>
          </Prose>
          <section aria-labelledby="chronology">
            <SectionHeader titleLevel={3} headingId="chronology" title="Chronology" />
            <Timeline density="compact">
              <TimelineItem time="1931" title="Begins work in her mother's workshop" />
              <TimelineItem time="1948" title="Takes over the workshop" />
              <TimelineItem time="1957" title="First export order" tone="primary" />
              <TimelineItem time="1961" title="Interview recorded" />
            </Timeline>
          </section>
          <Citation
            title="Cite this record"
            formats={[
              { label: "APA", text: `${record.creator}. (${record.year}). ${record.title} [Audio recording]. Logos ID.` },
              { label: "Chicago", text: `${record.creator}. “${record.title}.” Audio recording, ${record.year}. Logos ID.` },
            ]}
          />
        </div>
        <aside aria-label="About this record" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 20 }}>
          <img src={cover(record.title, 4, "square")} alt="" style={{ width: "100%", maxWidth: 280, borderRadius: 10, border: "1px solid var(--lg-border-2)" }} />
          <DescriptionList
            divided
            items={[
              { term: "Creator", description: record.creator },
              { term: "Date", description: "14 March 1961" },
              { term: "Place", description: <Link href="?p=pattern-search">{record.place}</Link> },
              { term: "Language", description: "Javanese, Indonesian" },
              { term: "Shelf mark", description: "OH-0612" },
            ]}
          />
        </aside>
      </div>
      <section aria-labelledby="related">
        <SectionHeader titleLevel={3} headingId="related" title="From the same collection" actions={<Button variant="link">See all</Button>} />
        <Grid min="150px" gap={5} as="ul" style={{ listStyle: "none", padding: 0, margin: "16px 0 0" }}>
          {records.slice(6, 10).map((r, i) => (
            <MediaCard key={r.id} as="li" titleLevel={4} href="?p=pattern-record" image={cover(r.title, i + 2)} title={r.title} meta={`${r.type}, ${r.year}`} kind={r.type === "Recording" ? "audio" : undefined} />
          ))}
        </Grid>
      </section>
    </article>
  );
}

export default definePage({
  title: "Record page",
  summary: "The page for one item in an archive or library: what it is, how to use it, what it relates to, and how to cite it.",
  demos: [{ id: "RecordPage", title: "A working example", description: "On narrow screens the metadata column moves under the main content.", render: RecordPage, frame: "plain" }],
  usage: [
    "Lead with the title, the type and date, and the one action most people came for.",
    "Put stable facts (creator, date, place, shelf mark) in a description list, not in prose.",
    "State access conditions in a callout next to the media they apply to.",
    "End with onward journeys: related records and a ready-made citation.",
  ],
  a11y: ["One h1 from the page header, then sections in order. This demo starts at h2 because it sits inside a documentation page.", "The metadata column is a labelled <aside>, the main text is in the reading order first.", "Covers that only repeat the title take empty alt text."],
});
