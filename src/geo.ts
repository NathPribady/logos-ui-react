/** Web-Mercator helpers shared by Map and GeoMap. Positions are [longitude, latitude], as in GeoJSON. */

export type LngLat = [number, number];
export const TILE_SIZE = 256;
const MAX_LAT = 85.0511;

/** Longitude/latitude → world pixel coordinates at a zoom level. */
export function project([lng, lat]: LngLat, zoom: number): [number, number] {
  const scale = TILE_SIZE * Math.pow(2, zoom);
  const clamped = Math.max(-MAX_LAT, Math.min(MAX_LAT, lat));
  const sin = Math.sin((clamped * Math.PI) / 180);
  return [((lng + 180) / 360) * scale, (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale];
}

/** World pixel coordinates → longitude/latitude. */
export function unproject([x, y]: [number, number], zoom: number): LngLat {
  const scale = TILE_SIZE * Math.pow(2, zoom);
  const n = Math.PI - (2 * Math.PI * y) / scale;
  return [(x / scale) * 360 - 180, (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)))];
}

export interface GeoGeometry {
  type: string;
  coordinates?: unknown;
  geometries?: GeoGeometry[];
}
export interface GeoFeature {
  /** "Feature", as in GeoJSON. */
  type?: string;
  /** The feature's id, when the file gives one. */
  id?: string | number;
  /** The feature's attributes, such as its name. */
  properties?: Record<string, unknown> | null;
  /** Its shape. Polygon and MultiPolygon are drawn. */
  geometry: GeoGeometry | null;
}

type Ring = number[][];
/** Every polygon ring of a geometry (Polygon, MultiPolygon or GeometryCollection). */
export function polygonRings(geometry: GeoGeometry | null): Ring[] {
  if (!geometry) return [];
  if (geometry.type === "Polygon") return geometry.coordinates as Ring[];
  if (geometry.type === "MultiPolygon") return (geometry.coordinates as Ring[][]).flat();
  if (geometry.type === "GeometryCollection") return (geometry.geometries ?? []).flatMap(polygonRings);
  return [];
}

export interface Bounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

/** Project features to a flat plane (Mercator at zoom 0) and find their bounding box. */
export function projectedBounds(features: GeoFeature[]): Bounds {
  const b = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
  for (const f of features)
    for (const ring of polygonRings(f.geometry))
      for (const c of ring) {
        const [x, y] = project([c[0]!, c[1]!], 0);
        if (x < b.minX) b.minX = x;
        if (x > b.maxX) b.maxX = x;
        if (y < b.minY) b.minY = y;
        if (y > b.maxY) b.maxY = y;
      }
  return b;
}

/** SVG path data for a feature, fitted into a width × height box. */
export function featurePath(feature: GeoFeature, bounds: Bounds, width: number, height: number, padding = 0): string {
  const w = bounds.maxX - bounds.minX || 1;
  const h = bounds.maxY - bounds.minY || 1;
  const k = Math.min((width - padding * 2) / w, (height - padding * 2) / h);
  const ox = (width - w * k) / 2;
  const oy = (height - h * k) / 2;
  let d = "";
  for (const ring of polygonRings(feature.geometry)) {
    for (let i = 0; i < ring.length; i++) {
      const [x, y] = project([ring[i]![0]!, ring[i]![1]!], 0);
      d += `${i ? "L" : "M"}${(ox + (x - bounds.minX) * k).toFixed(1)} ${(oy + (y - bounds.minY) * k).toFixed(1)}`;
    }
    d += "Z";
  }
  return d;
}

/** Path data plus the centre of the feature's bounding box, for labels, tooltips and keyboard navigation. */
export function featureShape(feature: GeoFeature, bounds: Bounds, width: number, height: number, padding = 0): { d: string; cx: number; cy: number } {
  const w = bounds.maxX - bounds.minX || 1;
  const h = bounds.maxY - bounds.minY || 1;
  const k = Math.min((width - padding * 2) / w, (height - padding * 2) / h);
  const ox = (width - w * k) / 2;
  const oy = (height - h * k) / 2;
  let d = "";
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const ring of polygonRings(feature.geometry)) {
    for (let i = 0; i < ring.length; i++) {
      const [px, py] = project([ring[i]![0]!, ring[i]![1]!], 0);
      const x = ox + (px - bounds.minX) * k;
      const y = oy + (py - bounds.minY) * k;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      d += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    d += "Z";
  }
  return { d, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
}
