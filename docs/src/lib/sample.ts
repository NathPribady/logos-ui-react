/**
 * Sample data for the demos. Every record, name and number here is invented
 * for illustration; none of it describes a real collection.
 */
import type { LngLat } from "@logosid/ui";

export interface Place {
  name: string;
  position: LngLat;
}

export const places: Place[] = [
  { name: "Jakarta", position: [106.8456, -6.2088] },
  { name: "Bandung", position: [107.6191, -6.9175] },
  { name: "Yogyakarta", position: [110.3695, -7.7956] },
  { name: "Surabaya", position: [112.7521, -7.2575] },
  { name: "Semarang", position: [110.4203, -6.9932] },
  { name: "Medan", position: [98.6722, 3.5952] },
  { name: "Padang", position: [100.3543, -0.9471] },
  { name: "Palembang", position: [104.7458, -2.9761] },
  { name: "Pontianak", position: [109.3425, -0.0263] },
  { name: "Makassar", position: [119.4327, -5.1477] },
  { name: "Manado", position: [124.8421, 1.4748] },
  { name: "Denpasar", position: [115.2126, -8.6705] },
  { name: "Kupang", position: [123.6075, -10.1772] },
  { name: "Ambon", position: [128.1814, -3.6954] },
  { name: "Jayapura", position: [140.7181, -2.5916] },
  { name: "Banda Aceh", position: [95.3238, 5.5483] },
];

export type RecordType = "Book" | "Photograph" | "Recording" | "Document" | "Newspaper";

export interface ArchiveRecord {
  id: string;
  title: string;
  type: RecordType;
  year: number;
  place: string;
  creator: string;
  pages: number;
  access: "Open" | "Members";
  excerpt: string;
}

export const records: ArchiveRecord[] = [
  { id: "r01", title: "Minutes of the teachers' union congress", type: "Document", year: 1952, place: "Yogyakarta", creator: "Congress secretariat", pages: 48, access: "Open", excerpt: "The congress opened with a report on village schools and the shortage of trained teachers outside Java." },
  { id: "r02", title: "Harbour workers at the east quay", type: "Photograph", year: 1954, place: "Surabaya", creator: "Unknown photographer", pages: 1, access: "Open", excerpt: "A group of harbour workers stands beside stacked sacks of sugar; a ship's funnel is visible behind them." },
  { id: "r03", title: "Reading rooms for every village", type: "Book", year: 1956, place: "Jakarta", creator: "S. Wiryono", pages: 132, access: "Members", excerpt: "A handbook on setting up reading rooms, with sample catalogues and advice on lending books to new readers." },
  { id: "r04", title: "Market women's cooperative, annual report", type: "Document", year: 1957, place: "Semarang", creator: "Cooperative board", pages: 24, access: "Open", excerpt: "Membership grew to four hundred traders; the cooperative opened a second rice store near the market." },
  { id: "r05", title: "Interview with a batik workshop owner", type: "Recording", year: 1961, place: "Yogyakarta", creator: "Oral history team", pages: 1, access: "Members", excerpt: "She describes learning wax-resist dyeing from her mother and the workshop's first export order." },
  { id: "r06", title: "The Morning Star, harvest edition", type: "Newspaper", year: 1961, place: "Medan", creator: "Editorial board", pages: 8, access: "Open", excerpt: "Front-page reports on the tobacco harvest and a strike vote at two plantation estates." },
  { id: "r07", title: "Songs from the rice fields", type: "Recording", year: 1963, place: "Bandung", creator: "Village choir", pages: 1, access: "Open", excerpt: "Twelve planting and harvest songs recorded in one afternoon, with spoken introductions." },
  { id: "r08", title: "Literacy class at the fishing village", type: "Photograph", year: 1963, place: "Makassar", creator: "R. Daeng", pages: 1, access: "Open", excerpt: "Adults sit on woven mats facing a blackboard; the lesson shows the letters of the village's name." },
  { id: "r09", title: "A short history of the printers' guild", type: "Book", year: 1964, place: "Jakarta", creator: "M. Harahap", pages: 210, access: "Members", excerpt: "From hand-set type to rotary presses: how the guild trained apprentices and negotiated working hours." },
  { id: "r10", title: "Letters from the highlands", type: "Document", year: 1965, place: "Jayapura", creator: "Mission school teacher", pages: 36, access: "Members", excerpt: "Letters describing the walk between valley schools, the price of salt, and a new airstrip." },
  { id: "r11", title: "Students' wall newspaper", type: "Newspaper", year: 1966, place: "Bandung", creator: "Student press club", pages: 4, access: "Open", excerpt: "Hand-lettered sheets posted outside the lecture hall, with cartoons and a timetable of meetings." },
  { id: "r12", title: "Weavers of the eastern islands", type: "Photograph", year: 1971, place: "Kupang", creator: "A. Nalle", pages: 1, access: "Open", excerpt: "Three weavers work at backstrap looms under a lontar-palm roof; finished cloths hang behind them." },
  { id: "r13", title: "Harbour census and price lists", type: "Document", year: 1974, place: "Ambon", creator: "Harbour office", pages: 64, access: "Open", excerpt: "Monthly tables of ships, cargo and the market price of cloves, nutmeg and dried fish." },
  { id: "r14", title: "Notes on a river journey", type: "Book", year: 1978, place: "Pontianak", creator: "L. Tan", pages: 96, access: "Open", excerpt: "A travel diary of six weeks upriver, with sketches of longhouses and notes on river trade." },
  { id: "r15", title: "Women's radio hour, episode 12", type: "Recording", year: 1983, place: "Padang", creator: "Community radio", pages: 1, access: "Members", excerpt: "A discussion of school fees and a recipe segment, followed by listeners' letters." },
  { id: "r16", title: "Neighbourhood bulletin", type: "Newspaper", year: 1991, place: "Denpasar", creator: "Neighbourhood council", pages: 6, access: "Open", excerpt: "Announcements for the temple festival, a new clinic schedule, and a report on the waste bank." },
];

export const recordTypes: RecordType[] = ["Book", "Document", "Newspaper", "Photograph", "Recording"];

export const placeOf = (name: string) => places.find((p) => p.name === name)!;

/** Records per year, 1950–1994, from a fixed formula so the charts never change between visits. */
export const years = Array.from({ length: 45 }, (_, i) => {
  const year = 1950 + i;
  const wave = Math.sin(i / 4.2) * 18 + Math.cos(i / 1.7) * 7;
  return { year, records: Math.max(3, Math.round(34 + wave + (i % 5) * 3)), photographs: Math.max(2, Math.round(16 + Math.cos(i / 5) * 9 + (i % 3) * 2)) };
});

/** Records per five-year period, by type. */
export const periods = ["1950–54", "1955–59", "1960–64", "1965–69", "1970–74", "1975–79", "1980–84", "1985–89"].map((period, i) => ({
  period,
  documents: [120, 164, 210, 142, 118, 96, 88, 74][i]!,
  photographs: [42, 78, 131, 97, 104, 122, 140, 156][i]!,
  recordings: [0, 6, 28, 31, 44, 58, 71, 90][i]!,
}));

const HUES = [338, 262, 32, 190, 222, 84];

/** A generated cover: a flat colour block with the title, as an inline SVG image. No external requests. */
export function cover(title: string, index = 0, ratio: "cover" | "wide" | "square" = "cover") {
  const [w, h] = ratio === "cover" ? [240, 360] : ratio === "wide" ? [480, 270] : [320, 320];
  const hue = HUES[index % HUES.length]!;
  const words = title.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    if ((line + " " + word).trim().length > (ratio === "wide" ? 26 : 13)) {
      lines.push(line.trim());
      line = word;
    } else line += " " + word;
  }
  lines.push(line.trim());
  const text = lines
    .slice(0, 5)
    .map((l, i) => `<text x="20" y="${48 + i * 26}" font-family="Inter,system-ui,sans-serif" font-size="20" font-weight="700" fill="hsl(${hue} 45% 18%)">${l.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text>`)
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="hsl(${hue} 60% 88%)"/><rect y="${h - 12}" width="${w}" height="12" fill="hsl(${hue} 55% 42%)"/>${text}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/** A generated "photograph": soft bands of colour, for galleries and carousels. */
export function picture(index: number, w = 640, h = 480) {
  const hue = HUES[index % HUES.length]!;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="hsl(${hue} 45% 82%)"/><circle cx="${w * (0.25 + (index % 3) * 0.2)}" cy="${h * 0.3}" r="${h * 0.14}" fill="hsl(${hue} 70% 94%)"/><path d="M0 ${h * 0.62} Q ${w * 0.3} ${h * (0.42 + (index % 4) * 0.04)} ${w * 0.55} ${h * 0.6} T ${w} ${h * 0.5} V ${h} H0Z" fill="hsl(${hue} 40% 62%)"/><path d="M0 ${h * 0.78} Q ${w * 0.4} ${h * 0.66} ${w * 0.7} ${h * 0.8} T ${w} ${h * 0.74} V ${h} H0Z" fill="hsl(${hue} 42% 44%)"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
