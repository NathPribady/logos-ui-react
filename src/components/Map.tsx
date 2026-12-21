import * as React from "react";
import { clamp, cx, flag, toLength, useLatest } from "../utils";
import { useElementSize, useModKey } from "../hooks";
import { useLocale } from "../locale";
import { TILE_SIZE, polygonRings, project, unproject, type GeoGeometry, type LngLat } from "../geo";
import { IconMinus, IconPlus, IconRotateCcw, IconX } from "./icons";

/** [[west, south], [east, north]] */
export type MapBounds = [LngLat, LngLat];
export interface MapViewState {
  /** [longitude, latitude] at the middle of the map. */
  center: LngLat;
  /** Zoom level. Each step doubles the scale. */
  zoom: number;
}
export interface MapHandle {
  /** Move smoothly to a new centre and/or zoom. */
  flyTo: (view: Partial<MapViewState>) => void;
  /** Show the whole of an area. */
  fitBounds: (bounds: MapBounds, padding?: number) => void;
  /** The centre and zoom on screen now. */
  getView: () => MapViewState;
}

interface MapContextValue {
  zoom: number;
  /** World pixel position of the overlay layer's origin, at the current zoom. */
  ox: number;
  oy: number;
  openId: string | null;
  setOpenId: (id: string | null) => void;
  /** Slide the map by a number of screen pixels. */
  panBy: (dx: number, dy: number) => void;
  container: React.RefObject<HTMLDivElement | null>;
}
const MapContext = /* @__PURE__ */ React.createContext<MapContextValue | null>(null);
function useMap(): MapContextValue {
  const ctx = React.useContext(MapContext);
  if (!ctx) throw new Error("Map layers (MapMarker, MapPoints, MapBubbles, MapLines, MapAreas) must be rendered inside <Map>.");
  return ctx;
}

export interface MapProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onClick"> {
  /** What the map shows, e.g. "Recorded events in Papua". Required: it names the region for assistive technology. */
  label: string;
  /** Starting centre as [longitude, latitude]. */
  defaultCenter?: LngLat;
  /** Starting zoom level: 1 shows the world, 18 a street. */
  defaultZoom?: number;
  /** Changing these moves the map there; people can still pan and zoom freely afterwards. */
  center?: LngLat;
  /** Changing it zooms the map there. See `center`. */
  zoom?: number;
  /** Fit this area instead of a centre and zoom. */
  bounds?: MapBounds;
  /** Called as the view changes, with the centre, the zoom and the bounds now on screen. */
  onViewChange?: (view: MapViewState & { bounds: MapBounds }) => void;
  /** Called with the position that was clicked or tapped. */
  onMapClick?: (position: LngLat) => void;
  /** Furthest out people can zoom. */
  minZoom?: number;
  /** Closest in people can zoom. */
  maxZoom?: number;
  /** Height of the map. Defaults to 400px, less on phones. */
  height?: number | string;
  /**
   * Tile address with {z}, {x} and {y}. Defaults to OpenStreetMap's public tiles, which suit light use only: point this at your own tile provider in production.
   * `null` draws no tiles: a plain background with your own MapAreas as the base, with no outside requests.
   */
  tileUrl?: string | null;
  /** Credit for the tiles. Required by every tile provider; defaults to OpenStreetMap's, and to none when `tileUrl` is `null`. */
  attribution?: React.ReactNode;
  /**
   * `cooperative` (default) keeps the page scrollable: zooming needs Ctrl/⌘ +
   * scroll or two fingers. `greedy` gives every gesture to the map; use it only
   * when the map fills the screen.
   */
  gestures?: "cooperative" | "greedy";
  /** Show the zoom and reset buttons. */
  controls?: boolean;
}

const OSM = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const interactive = (target: EventTarget | null) => target instanceof Element && !!target.closest("[data-map-ui]");

/**
 * A pannable, zoomable tile map with no map library behind it. Markers are
 * real buttons, the map is one named, keyboard-operable region, and by default
 * it never traps the page scroll. Put MapMarker, MapPoints and MapLines inside.
 */
export const Map = /* @__PURE__ */ React.forwardRef<MapHandle, MapProps>(function Map(
  {
    label,
    defaultCenter = [118, -2.5],
    defaultZoom = 4,
    center,
    zoom,
    bounds,
    onViewChange,
    onMapClick,
    minZoom = 1,
    maxZoom = 18,
    height,
    tileUrl = OSM,
    attribution,
    gestures = "cooperative",
    controls = true,
    className,
    style,
    children,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const { t } = useLocale();
  const mod = useModKey();
  const el = React.useRef<HTMLDivElement>(null);
  const { width, height: h } = useElementSize(el);
  const home = React.useRef<MapViewState>({ center: center ?? defaultCenter, zoom: zoom ?? defaultZoom });
  const [view, setView] = React.useState(home.current);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const [hint, setHint] = React.useState<"wheel" | "touch" | null>(null);
  const [dragging, setDragging] = React.useState(false);
  const target = React.useRef(view); // the newest view, ahead of React state during gestures
  const origin = React.useRef<LngLat>(view.center);
  const frame = React.useRef(0);
  const anim = React.useRef(0);
  const hintTimer = React.useRef(0);
  const snapTimer = React.useRef(0);
  const drag = React.useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const helpId = React.useId();
  const size = useLatest({ width, height: h });
  const onView = useLatest(onViewChange);

  const normalize = (v: MapViewState): MapViewState => {
    const z = clamp(v.zoom, minZoom, maxZoom);
    const world = TILE_SIZE * 2 ** z;
    const half = size.current.height / 2;
    const [x, y] = project(v.center, z);
    return { center: unproject([((x % world) + world) % world, world <= half * 2 ? world / 2 : clamp(y, half, world - half)], z), zoom: z };
  };
  const apply = (v: MapViewState, now = false) => {
    target.current = normalize(v);
    if (now) {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      setView(target.current);
    } else if (!frame.current)
      frame.current = requestAnimationFrame(() => {
        frame.current = 0;
        setView(target.current);
      });
  };
  const stop = () => {
    cancelAnimationFrame(anim.current);
    anim.current = 0;
    window.clearTimeout(snapTimer.current);
  };
  const animate = (at: (k: number) => MapViewState, ms = 240) => {
    stop();
    if (ms <= 0 || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return apply(at(1), true);
    const start = performance.now();
    const tick = () => {
      const k = Math.min(1, (performance.now() - start) / ms);
      apply(at(1 - (1 - k) ** 3), true);
      anim.current = k < 1 ? requestAnimationFrame(tick) : 0;
    };
    anim.current = requestAnimationFrame(tick);
  };
  const moved = (v: MapViewState, dx: number, dy: number): MapViewState => {
    const [x, y] = project(v.center, v.zoom);
    return { center: unproject([x - dx, y - dy], v.zoom), zoom: v.zoom };
  };
  /** Zoom while keeping the point at (px, py) of the container where it is. */
  const zoomedAt = (v: MapViewState, z: number, px = size.current.width / 2, py = size.current.height / 2): MapViewState => {
    const next = clamp(z, minZoom, maxZoom);
    const [x, y] = project(v.center, v.zoom);
    const k = 2 ** (next - v.zoom);
    const ax = px - size.current.width / 2;
    const ay = py - size.current.height / 2;
    return { center: unproject([(x + ax) * k - ax, (y + ay) * k - ay], next), zoom: next };
  };
  const zoomTo = (z: number, px?: number, py?: number) => {
    const from = target.current;
    animate((k) => zoomedAt(from, from.zoom + (z - from.zoom) * k, px, py));
  };
  const panBy = (dx: number, dy: number, ms = 200) => {
    const from = target.current;
    animate((k) => moved(from, dx * k, dy * k), ms);
  };
  const flyTo = (to: Partial<MapViewState>, ms = 450) => {
    const from = target.current;
    const end = normalize({ center: to.center ?? from.center, zoom: to.zoom ?? from.zoom });
    const a = project(from.center, 0);
    const b = project(end.center, 0);
    animate((k) => ({ center: unproject([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], 0), zoom: from.zoom + (end.zoom - from.zoom) * k }), ms);
  };
  const fit = (b: MapBounds, padding = 24): MapViewState => {
    const [x0, y1] = project(b[0], 0);
    const [x1, y0] = project(b[1], 0);
    // Quarter steps: close to the tightest fit, while tiles are scaled by at most a fifth.
    const z = Math.floor(Math.log2(Math.min(Math.max(48, size.current.width - padding * 2) / Math.max(1e-9, x1 - x0), Math.max(48, size.current.height - padding * 2) / Math.max(1e-9, y1 - y0))) * 4) / 4;
    return normalize({ center: unproject([(x0 + x1) / 2, (y0 + y1) / 2], 0), zoom: isFinite(z) ? z : target.current.zoom });
  };
  const showHint = (kind: "wheel" | "touch") => {
    setHint(kind);
    window.clearTimeout(hintTimer.current);
    hintTimer.current = window.setTimeout(() => setHint(null), 1600);
  };
  const api = useLatest({ apply, stop, moved, zoomedAt, zoomTo, panBy, flyTo, fit, showHint, gestures });

  React.useImperativeHandle(ref, () => ({ flyTo: (v) => api.current.flyTo(v), fitBounds: (b, p) => api.current.flyTo(api.current.fit(b, p)), getView: () => target.current }), [api]);

  // Fit `bounds` as soon as the size is known, and again whenever they change.
  const ready = width > 0 && h > 0;
  const boundsKey = bounds ? bounds.flat().join() : "";
  const fitted = React.useRef(false);
  React.useEffect(() => {
    if (!ready || !bounds) return;
    const v = api.current.fit(bounds);
    if (fitted.current) api.current.flyTo(v);
    else {
      home.current = v;
      api.current.apply(v, true);
    }
    fitted.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, boundsKey]);

  // `center` and `zoom` act as commands: when they change, go there.
  const viewKey = `${center?.join() ?? ""}/${zoom ?? ""}`;
  const first = React.useRef(true);
  React.useEffect(() => {
    if (first.current) return void (first.current = false);
    api.current.flyTo({ center, zoom });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewKey]);

  React.useEffect(() => {
    if (!ready) return;
    const [x, y] = project(view.center, view.zoom);
    onView.current?.({ ...view, bounds: [unproject([x - width / 2, y + h / 2], view.zoom), unproject([x + width / 2, y - h / 2], view.zoom)] });
  }, [view, ready, width, h, onView]);

  // Wheel and touch need non-passive listeners so the map can claim the gesture.
  React.useEffect(() => {
    const node = el.current;
    if (!node) return;
    const point = (x: number, y: number) => {
      const r = node.getBoundingClientRect();
      return [x - r.left, y - r.top] as const;
    };
    const settle = (px: number, py: number, from: number) => {
      window.clearTimeout(snapTimer.current);
      snapTimer.current = window.setTimeout(() => {
        const z = target.current.zoom;
        const d = z - from;
        api.current.zoomTo(Math.abs(d) < 0.15 ? from : d > 0 ? Math.ceil(z) : Math.floor(z), px, py);
      }, 160);
    };
    let wheelFrom: number | null = null;
    let wheelIdle = 0;
    const onWheel = (e: WheelEvent) => {
      if (interactive(e.target)) return;
      if (api.current.gestures !== "greedy" && !e.ctrlKey && !e.metaKey) return api.current.showHint("wheel");
      e.preventDefault();
      const [px, py] = point(e.clientX, e.clientY);
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 120 : 1);
      if (e.deltaMode !== 0 || (Number.isInteger(e.deltaY) && Math.abs(e.deltaY) >= 100)) {
        // A mouse wheel notch: one whole level.
        if (!anim.current) api.current.zoomTo(Math.round(target.current.zoom) + (dy < 0 ? 1 : -1), px, py);
        return;
      }
      // A trackpad: follow the fingers, then settle on a whole level so tiles stay sharp.
      api.current.stop();
      wheelFrom ??= Math.round(target.current.zoom);
      api.current.apply(api.current.zoomedAt(target.current, target.current.zoom + clamp(-dy * 0.01, -0.5, 0.5), px, py));
      settle(px, py, wheelFrom);
      window.clearTimeout(wheelIdle);
      wheelIdle = window.setTimeout(() => (wheelFrom = null), 200);
    };

    let last: { x: number; y: number; d: number; n: number } | null = null;
    let pinchFrom: number | null = null;
    const measure = (ts: TouchList) => {
      let x = 0;
      let y = 0;
      for (let i = 0; i < ts.length; i++) {
        x += ts[i]!.clientX;
        y += ts[i]!.clientY;
      }
      return { x: x / ts.length, y: y / ts.length, d: ts.length > 1 ? Math.hypot(ts[0]!.clientX - ts[1]!.clientX, ts[0]!.clientY - ts[1]!.clientY) : 0, n: ts.length };
    };
    const onTouchStart = (e: TouchEvent) => {
      if (interactive(e.target)) return void (last = null);
      if (e.touches.length > 1 && e.cancelable) e.preventDefault();
      if (e.touches.length > 1 || api.current.gestures === "greedy") api.current.stop();
      last = measure(e.touches);
      if (e.touches.length > 1) pinchFrom ??= Math.round(target.current.zoom);
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!last) return;
      const m = measure(e.touches);
      if (m.n < 2 && api.current.gestures !== "greedy") {
        if (Math.hypot(m.x - last.x, m.y - last.y) > 12) api.current.showHint("touch");
        return;
      }
      if (e.cancelable) e.preventDefault();
      if (m.n === last.n) {
        let v = api.current.moved(target.current, m.x - last.x, m.y - last.y);
        if (m.n > 1 && last.d > 0 && m.d > 0) v = api.current.zoomedAt(v, v.zoom + Math.log2(m.d / last.d), ...point(m.x, m.y));
        api.current.apply(v);
      }
      last = m;
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (last && pinchFrom !== null && e.touches.length < 2) {
        settle(...point(last.x, last.y), pinchFrom);
        pinchFrom = null;
      }
      last = e.touches.length ? measure(e.touches) : null;
    };
    node.addEventListener("wheel", onWheel, { passive: false });
    node.addEventListener("touchstart", onTouchStart, { passive: false });
    node.addEventListener("touchmove", onTouchMove, { passive: false });
    node.addEventListener("touchend", onTouchEnd);
    node.addEventListener("touchcancel", onTouchEnd);
    return () => {
      node.removeEventListener("wheel", onWheel);
      node.removeEventListener("touchstart", onTouchStart);
      node.removeEventListener("touchmove", onTouchMove);
      node.removeEventListener("touchend", onTouchEnd);
      node.removeEventListener("touchcancel", onTouchEnd);
      window.clearTimeout(wheelIdle);
    };
  }, [api]);

  React.useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      cancelAnimationFrame(anim.current);
      window.clearTimeout(hintTimer.current);
      window.clearTimeout(snapTimer.current);
    },
    [],
  );

  /* ---- Tiles: the level nearest the zoom, over its parent level so zooming never shows a blank map ---- */
  const tz = clamp(Math.round(view.zoom), 0, 19);
  const tiles: Array<{ key: string; src: string; style: React.CSSProperties }> = [];
  if (ready && tileUrl)
    for (const z of tz > 0 ? [tz - 1, tz] : [tz]) {
      const s = 2 ** (view.zoom - z);
      const n = 2 ** z;
      const [tx, ty] = project(view.center, z);
      const x0 = Math.floor((tx - width / 2 / s) / TILE_SIZE);
      const x1 = Math.floor((tx + width / 2 / s) / TILE_SIZE);
      const y0 = Math.max(0, Math.floor((ty - h / 2 / s) / TILE_SIZE));
      const y1 = Math.min(n - 1, Math.floor((ty + h / 2 / s) / TILE_SIZE));
      for (let x = x0; x <= x1 && tiles.length < 96; x++)
        for (let y = y0; y <= y1; y++) {
          const left = Math.round((x * TILE_SIZE - tx) * s + width / 2);
          const top = Math.round((y * TILE_SIZE - ty) * s + h / 2);
          tiles.push({
            key: `${z}/${x}/${y}`,
            src: tileUrl.replace("{z}", String(z)).replace("{x}", String(((x % n) + n) % n)).replace("{y}", String(y)),
            style: { left, top, width: Math.round(((x + 1) * TILE_SIZE - tx) * s + width / 2) - left, height: Math.round(((y + 1) * TILE_SIZE - ty) * s + h / 2) - top, zIndex: z === tz ? 1 : 0 },
          });
        }
    }

  /* ---- Overlay layer: children are placed relative to a fixed origin, so panning only moves one transform ---- */
  const [cxw, cyw] = project(view.center, view.zoom);
  let [ox, oy] = project(origin.current, view.zoom);
  if (Math.abs(cxw - ox) > 40000 || Math.abs(cyw - oy) > 40000) {
    origin.current = view.center;
    ox = cxw;
    oy = cyw;
  }
  const ctx = React.useMemo<MapContextValue>(() => ({ zoom: view.zoom, ox, oy, openId, setOpenId, panBy: (dx, dy) => api.current.panBy(dx, dy), container: el }), [view.zoom, ox, oy, openId, api]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || e.button !== 0 || interactive(e.target)) return void (drag.current = null);
    stop();
    drag.current = { x: e.clientX, y: e.clientY, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || e.pointerType === "touch") return;
    if (!d.moved) {
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 4) return;
      d.moved = true;
      setDragging(true);
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    apply(moved(target.current, e.clientX - d.x, e.clientY - d.y));
    d.x = e.clientX;
    d.y = e.clientY;
  };
  const onPointerUp = () => {
    if (drag.current?.moved) window.setTimeout(() => (drag.current = null)); // after the click that follows a drag
    else drag.current = null;
    setDragging(false);
  };
  const local = (e: { clientX: number; clientY: number }) => {
    const r = el.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  };

  return (
    <div
      ref={el}
      role="region"
      aria-roledescription={t.map}
      aria-label={label}
      aria-describedby={helpId}
      tabIndex={0}
      className={cx("lg-map", className)}
      data-gestures={gestures}
      data-tiles={tileUrl ? undefined : "none"}
      data-dragging={flag(dragging)}
      style={{ ...style, height: toLength(height) ?? style?.height }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onScroll={(e) => {
        // Focusing an off-screen marker makes the browser scroll this box; the map pans instead.
        e.currentTarget.scrollTop = 0;
        e.currentTarget.scrollLeft = 0;
      }}
      onClick={(e) => {
        if (drag.current?.moved || interactive(e.target)) return;
        setOpenId(null);
        if (onMapClick) {
          const [px, py] = local(e);
          onMapClick(unproject([cxw + px - width / 2, cyw + py - h / 2], view.zoom));
        }
      }}
      onDoubleClick={(e) => {
        if (!interactive(e.target)) zoomTo(Math.round(target.current.zoom) + (e.shiftKey ? -1 : 1), ...local(e));
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.key === "Escape" && openId) return setOpenId(null);
        if (e.target !== e.currentTarget) return;
        const step = 96;
        if (e.key === "ArrowUp") panBy(0, step);
        else if (e.key === "ArrowDown") panBy(0, -step);
        else if (e.key === "ArrowLeft") panBy(step, 0);
        else if (e.key === "ArrowRight") panBy(-step, 0);
        else if (e.key === "+" || e.key === "=") zoomTo(Math.round(target.current.zoom) + 1);
        else if (e.key === "-" || e.key === "_") zoomTo(Math.round(target.current.zoom) - 1);
        else if (e.key === "0") flyTo(home.current);
        else return;
        e.preventDefault();
      }}
      {...rest}
    >
      <div className="lg-map__tiles" aria-hidden="true">
        {tiles.map((tile) => (
          <img key={tile.key} src={tile.src} alt="" draggable={false} decoding="async" style={tile.style} onLoad={(e) => (e.currentTarget.dataset.loaded = "true")} onError={(e) => (e.currentTarget.style.visibility = "hidden")} />
        ))}
      </div>
      <MapContext.Provider value={ctx}>
        <div className="lg-map__layer" style={{ transform: `translate3d(${Math.round(width / 2 - (cxw - ox))}px, ${Math.round(h / 2 - (cyw - oy))}px, 0)` }}>
          {ready && children}
        </div>
      </MapContext.Provider>
      {controls && (
        <div className="lg-map__controls" data-map-ui="">
          <button type="button" aria-label={t.zoomIn} disabled={view.zoom >= maxZoom} onClick={() => zoomTo(Math.round(target.current.zoom) + 1)}>
            <IconPlus size={16} />
          </button>
          <button type="button" aria-label={t.zoomOut} disabled={view.zoom <= minZoom} onClick={() => zoomTo(Math.round(target.current.zoom) - 1)}>
            <IconMinus size={16} />
          </button>
          <button type="button" aria-label={t.resetView} onClick={() => flyTo(home.current)}>
            <IconRotateCcw size={16} />
          </button>
        </div>
      )}
      {(tileUrl || attribution != null) && (
        <div className="lg-map__attribution" data-map-ui="">
          {attribution ?? (
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
              © OpenStreetMap
            </a>
          )}
        </div>
      )}
      <div className="lg-map__hint" data-visible={flag(hint)} aria-hidden="true">
        {hint === "touch" ? t.mapTouchHint : t.mapWheelHint(mod)}
      </div>
      <p id={helpId} className="lg-sr-only">
        {t.mapKeyboardHelp}
      </p>
    </div>
  );
});

export interface MapMarkerProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "color" | "children"> {
  /** [longitude, latitude] */
  position: LngLat;
  /** Names the place. It is the marker's accessible name and the popup's heading. */
  label: string;
  /** Popup content. Without it the marker is a plain button; handle `onClick` yourself. */
  children?: React.ReactNode;
  /** Any CSS colour. Defaults to the brand colour. */
  color?: string;
  /** `pin` points at an exact spot; `dot` is lighter, for many places at once. */
  variant?: "pin" | "dot";
  /** An icon inside the pin, in place of its dot. */
  icon?: React.ReactNode;
  /** Draw the marker as the current one (larger, with a ring). */
  selected?: boolean;
}

/**
 * A place on the map. Each marker is a real button in the tab order; with
 * children it opens a popup that takes focus, closes with Escape, and is
 * brought fully into view. For hundreds of places use MapPoints instead.
 */
export function MapMarker({ position, label, children, color, variant = "pin", icon, selected, className, style, onClick, onFocus, ...rest }: MapMarkerProps) {
  const ctx = useMap();
  const { t } = useLocale();
  const id = React.useId();
  const button = React.useRef<HTMLButtonElement>(null);
  const popup = React.useRef<HTMLDivElement>(null);
  const [wx, wy] = project(position, ctx.zoom);
  const x = Math.round(wx - ctx.ox);
  const y = Math.round(wy - ctx.oy);
  const has = children != null;
  const open = has && ctx.openId === id;
  const { container, panBy } = ctx;

  React.useEffect(() => {
    const pop = popup.current;
    const box = container.current;
    if (!open || !pop || !box) return;
    pop.focus({ preventScroll: true });
    // The popup is brought fully into view, and clear of the map's own buttons.
    const c = box.getBoundingClientRect();
    const r = pop.getBoundingClientRect();
    const pad = 12;
    let dx = r.left < c.left + pad ? c.left + pad - r.left : r.right > c.right - pad ? c.right - pad - r.right : 0;
    let dy = r.top < c.top + pad ? c.top + pad - r.top : r.bottom > c.bottom - pad ? c.bottom - pad - r.bottom : 0;
    const k = box.querySelector(":scope > .lg-map__controls")?.getBoundingClientRect();
    if (k && k.width && r.right + dx > k.left - pad && r.left + dx < k.right && r.top + dy < k.bottom + pad && r.bottom + dy > k.top) {
      // Beside the buttons if there is room, otherwise below them.
      const aside = k.left - pad - (r.right + dx);
      if (r.left + dx + aside >= c.left + pad) dx += aside;
      else dy += k.bottom + pad - (r.top + dy);
    }
    if (dx || dy) panBy(dx, dy);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const close = () => {
    ctx.setOpenId(null);
    button.current?.focus({ preventScroll: true });
  };
  return (
    <>
      <button
        ref={button}
        type="button"
        data-map-ui=""
        className={cx("lg-map__marker", className)}
        data-variant={variant}
        data-selected={flag(selected || open)}
        aria-label={label}
        aria-haspopup={has ? "dialog" : undefined}
        aria-expanded={has ? open : undefined}
        style={{ ...style, left: x, top: y, color }}
        onClick={(e) => {
          onClick?.(e);
          if (has) ctx.setOpenId(open ? null : id);
        }}
        onFocus={(e) => {
          onFocus?.(e);
          const box = container.current;
          if (!box || !e.currentTarget.matches(":focus-visible")) return;
          const c = box.getBoundingClientRect();
          const r = e.currentTarget.getBoundingClientRect();
          // Tabbing to a marker outside the view brings it to the centre.
          if (r.right < c.left + 8 || r.left > c.right - 8 || r.bottom < c.top + 8 || r.top > c.bottom - 8) panBy(c.left + c.width / 2 - (r.left + r.width / 2), c.top + c.height / 2 - (r.top + r.height / 2));
        }}
        {...rest}
      >
        {variant === "pin" && (
          <svg width="28" height="36" viewBox="0 0 28 36" aria-hidden="true" focusable="false">
            <path className="lg-map__pin" d="M14 1.5C7.1 1.5 1.5 7 1.5 13.8c0 8.7 10.6 18.9 12.5 20.7 1.9-1.8 12.5-12 12.5-20.7C26.5 7 20.9 1.5 14 1.5Z" />
            {!icon && <circle className="lg-map__pin-dot" cx="14" cy="14" r="4.5" />}
          </svg>
        )}
        {icon && <span className="lg-map__marker-icon">{icon}</span>}
      </button>
      {open && (
        <div
          ref={popup}
          role="dialog"
          aria-label={label}
          tabIndex={-1}
          data-map-ui=""
          className="lg-map__popup"
          data-variant={variant}
          style={{ left: x, top: y }}
          onKeyDown={(e) => {
            if (e.key !== "Escape") return;
            e.stopPropagation();
            close();
          }}
        >
          <div className="lg-map__popup-title">{label}</div>
          <div className="lg-map__popup-body">{children}</div>
          <button type="button" className="lg-map__popup-close" aria-label={t.close} onClick={close}>
            <IconX size={14} />
          </button>
        </div>
      )}
    </>
  );
}

/* ---- Bulk layers: one SVG path per colour, scaled as a whole when the map zooms ---- */

const REF = 2 ** 12; // paths are stored in zoom-12 pixels, relative to their first point, to keep numbers small and precise

function useLayerTransform(base: readonly [number, number] | null) {
  const ctx = useMap();
  const s = 2 ** ctx.zoom;
  return { ctx, scale: s / REF, tx: (base?.[0] ?? 0) * s - ctx.ox, ty: (base?.[1] ?? 0) * s - ctx.oy };
}

export interface MapPoint {
  /** Where the point is, as [longitude, latitude]. */
  position: LngLat;
  /** Shown in a tooltip on hover. */
  label?: string;
  /** Any CSS colour for this point. */
  color?: string;
}

export interface MapPointsProps<P extends MapPoint = MapPoint> {
  /** The points to draw. */
  points: P[];
  /** Colour for points without their own. */
  color?: string;
  /** Dot radius in px. */
  radius?: number;
  /** Lower it when points pile up, so density shows. */
  opacity?: number;
  /** Makes the points clickable. Keyboards cannot reach them, so offer the same records as a list. */
  onPointClick?: (point: P, index: number) => void;
}

/**
 * Thousands of dots drawn as a few SVG paths. The dots are not focusable and
 * are hidden from assistive technology, so give the same records as a list or
 * table next to the map.
 */
export function MapPoints<P extends MapPoint = MapPoint>({ points, color = "var(--lg-chart-1)", radius = 5, opacity, onPointClick }: MapPointsProps<P>) {
  const svg = React.useRef<SVGSVGElement>(null);
  const [hover, setHover] = React.useState<number | null>(null);
  const model = React.useMemo(() => {
    if (!points.length) return null;
    const base = project(points[0]!.position, 0);
    const xy = new Float64Array(points.length * 2);
    const groups: Record<string, string> = {};
    let labelled = false;
    points.forEach((p, i) => {
      const [x, y] = project(p.position, 0);
      const dx = (x - base[0]) * REF;
      const dy = (y - base[1]) * REF;
      xy[i * 2] = dx;
      xy[i * 2 + 1] = dy;
      const c = p.color ?? color;
      groups[c] = `${groups[c] ?? ""}M${dx.toFixed(2)} ${dy.toFixed(2)}h0`;
      if (p.label) labelled = true;
    });
    return { base, xy, groups, labelled };
  }, [points, color]);
  const { scale, tx, ty } = useLayerTransform(model?.base ?? null);
  if (!model) return null;
  const live = model.labelled || !!onPointClick;
  const nearest = (e: React.MouseEvent) => {
    const o = svg.current!.getBoundingClientRect();
    const px = (e.clientX - o.left - tx) / scale;
    const py = (e.clientY - o.top - ty) / scale;
    let best = -1;
    let reach = ((radius + 4) / scale) ** 2;
    for (let i = 0; i < points.length; i++) {
      const d = (model.xy[i * 2]! - px) ** 2 + (model.xy[i * 2 + 1]! - py) ** 2;
      if (d <= reach) {
        reach = d;
        best = i;
      }
    }
    return best;
  };
  const at = hover !== null && hover < points.length ? ([model.xy[hover * 2]!, model.xy[hover * 2 + 1]!] as const) : null;
  return (
    <>
      <svg ref={svg} className="lg-map__svg" width="1" height="1" aria-hidden="true" focusable="false">
        <g transform={`translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${scale})`} style={{ opacity }}>
          {Object.entries(model.groups).map(([c, d]) => (
            <g key={c}>
              <path className="lg-map__dot-ring" d={d} strokeWidth={radius * 2 + 3} />
              <path
                className="lg-map__dot"
                d={d}
                strokeWidth={radius * 2}
                style={{ stroke: c, cursor: live ? "pointer" : undefined }}
                onPointerMove={
                  live
                    ? (e) => {
                        const i = e.pointerType === "touch" ? -1 : nearest(e);
                        setHover(i < 0 ? null : i);
                      }
                    : undefined
                }
                onPointerLeave={live ? () => setHover(null) : undefined}
                onClick={
                  live
                    ? (e) => {
                        const i = nearest(e);
                        if (i < 0) return;
                        setHover(i);
                        onPointClick?.(points[i]!, i);
                      }
                    : undefined
                }
              />
            </g>
          ))}
          {at && <path className="lg-map__dot-hover" d={`M${at[0].toFixed(2)} ${at[1].toFixed(2)}h0`} strokeWidth={radius * 2 + 4} />}
        </g>
      </svg>
      {at && points[hover!]!.label && (
        <div className="lg-tooltip lg-map__tip" style={{ left: tx + at[0] * scale, top: ty + at[1] * scale - radius - 6 }}>
          {points[hover!]!.label}
        </div>
      )}
    </>
  );
}

export interface MapBubble {
  /** Where the circle's centre is, as [longitude, latitude]. */
  position: LngLat;
  /** Sets the circle's area. */
  value: number;
  /** Read out for a bubble you can press, and shown on hover. */
  label?: string;
  /** Any CSS colour for this circle. */
  color?: string;
}

export interface MapBubblesProps<B extends MapBubble = MapBubble> {
  /** The circles to draw. */
  bubbles: B[];
  /** Radius in px of the largest value. The others scale by area, which is how people read circle sizes. */
  maxRadius?: number;
  /** No circle gets smaller than this, so small values stay visible. */
  minRadius?: number;
  /** The value drawn at `maxRadius`. Fix it to keep sizes comparable while the data is filtered; defaults to the largest value. */
  max?: number;
  /** Colour for bubbles without their own. */
  color?: string;
  /** Print the value inside bubbles large enough to hold it. */
  showValues?: boolean;
  /** Format the value printed in a circle, and read out for a circle without a label. */
  valueFormat?: (value: number) => string;
  /** Makes every bubble a button. */
  onBubbleClick?: (bubble: B, index: number) => void;
}

/**
 * Circles sized by a number: events per town, records per province. Larger
 * circles are drawn first, so small ones stay on top and reachable. Without
 * `onBubbleClick` they are decoration for assistive technology, so give the
 * same figures as a list or table next to the map.
 */
export function MapBubbles<B extends MapBubble = MapBubble>({ bubbles, maxRadius = 28, minRadius = 4, max, color, showValues, valueFormat, onBubbleClick }: MapBubblesProps<B>) {
  const ctx = useMap();
  const { locale } = useLocale();
  const [hover, setHover] = React.useState<number | null>(null);
  const top = max ?? bubbles.reduce((m, b) => Math.max(m, b.value), 0);
  const order = React.useMemo(() => bubbles.map((_, i) => i).sort((a, b) => bubbles[b]!.value - bubbles[a]!.value), [bubbles]);
  const format = valueFormat ?? ((v: number) => v.toLocaleString(locale));
  return (
    <>
      {order.map((i) => {
        const b = bubbles[i]!;
        const [wx, wy] = project(b.position, ctx.zoom);
        const r = Math.max(minRadius, top > 0 ? maxRadius * Math.sqrt(Math.max(0, b.value) / top) : minRadius);
        // A bubble you can press answers on at least 24px, however small its circle is drawn.
        const box = onBubbleClick ? Math.max(r * 2, 24) : r * 2;
        const style: React.CSSProperties = { left: Math.round(wx - ctx.ox), top: Math.round(wy - ctx.oy), width: box, height: box };
        const dot = (
          <span className="lg-map__bubble-dot" style={{ width: r * 2, height: r * 2, "--_c": b.color ?? color } as React.CSSProperties}>
            {showValues && r >= 12 ? format(b.value) : null}
          </span>
        );
        const over = { onPointerEnter: () => setHover(i), onPointerLeave: () => setHover((h) => (h === i ? null : h)) };
        return (
          <React.Fragment key={i}>
            {onBubbleClick ? (
              <button type="button" data-map-ui="" className="lg-map__bubble" style={style} aria-label={b.label ?? format(b.value)} onClick={() => onBubbleClick(b, i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} {...over}>
                {dot}
              </button>
            ) : (
              <span className="lg-map__bubble" style={style} aria-hidden="true" {...(b.label ? over : null)}>
                {dot}
              </span>
            )}
            {hover === i && b.label && (
              <div className="lg-tooltip lg-map__tip" style={{ left: style.left, top: (style.top as number) - r - 6 }}>
                {b.label}
              </div>
            )}
          </React.Fragment>
        );
      })}
    </>
  );
}

export interface MapLine {
  /** The places the line passes through, as [longitude, latitude] pairs. */
  path: LngLat[];
  /** Any CSS colour for this line. */
  color?: string;
  /** Draw the line dashed, e.g. for a planned or uncertain route. */
  dashed?: boolean;
}

export interface MapLinesProps {
  /** The lines to draw. */
  lines: MapLine[];
  /** Colour for lines without their own. */
  color?: string;
  /** Stroke width in px. */
  width?: number;
  /** Bend each segment into an arc: clearer for connections between places than for routes. */
  curved?: boolean;
  /** Lower it when lines pile up, so density shows. */
  opacity?: number;
}

/** Routes, borders or connections between places. Decorative for assistive technology: describe the relationship in text too. */
export function MapLines({ lines, color = "var(--lg-chart-2)", width = 2, curved, opacity }: MapLinesProps) {
  const model = React.useMemo(() => {
    const start = lines.find((l) => l.path.length)?.path[0];
    if (!start) return null;
    const base = project(start, 0);
    return {
      base,
      paths: lines.map((line) => {
        const pts = line.path.map((p) => {
          const [x, y] = project(p, 0);
          return [(x - base[0]) * REF, (y - base[1]) * REF] as const;
        });
        return pts
          .map(([x, y], i) => {
            if (!i) return `M${x.toFixed(2)} ${y.toFixed(2)}`;
            if (!curved) return `L${x.toFixed(2)} ${y.toFixed(2)}`;
            const [px, py] = pts[i - 1]!;
            return `Q${((px + x) / 2 + (y - py) * 0.18).toFixed(2)} ${((py + y) / 2 - (x - px) * 0.18).toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)}`;
          })
          .join("");
      }),
    };
  }, [lines, curved]);
  const { scale, tx, ty } = useLayerTransform(model?.base ?? null);
  if (!model) return null;
  return (
    <svg className="lg-map__svg" width="1" height="1" aria-hidden="true" focusable="false">
      <g transform={`translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${scale})`} style={{ opacity }}>
        {model.paths.map((d, i) => (
          <path key={i} className="lg-map__line" d={d} strokeWidth={width} strokeDasharray={lines[i]!.dashed ? "6 5" : undefined} style={{ stroke: lines[i]!.color ?? color }} />
        ))}
      </g>
    </svg>
  );
}

export interface MapArea {
  /** Its shape, as a GeoJSON geometry. Polygon and MultiPolygon are drawn. */
  geometry: GeoGeometry | null;
  /** Names the area. Shown on hover. */
  label?: string;
  /** Any CSS colour for its fill. */
  color?: string;
}

export interface MapAreasProps<A extends MapArea = MapArea> {
  /** The areas to draw, such as provinces or districts. */
  areas: A[];
  /** Fill for areas without their own colour. Defaults to the page background, so with `tileUrl={null}` the areas read as land. */
  color?: string;
  /** Lower it to let what lies below show through. */
  opacity?: number;
  /** Called when an area is pressed. Pair it with a list or table of the same areas, so they can be reached by keyboard. */
  onAreaClick?: (area: A, index: number) => void;
}

/** Path of every ring of an area, in zoom-12 pixels relative to `base`. */
function areaPath(geometry: GeoGeometry | null, base: readonly [number, number]): string {
  return polygonRings(geometry)
    .map((ring) =>
      ring
        .map((p, i) => {
          const [x, y] = project(p as unknown as LngLat, 0);
          return `${i ? "L" : "M"}${((x - base[0]) * REF).toFixed(1)} ${((y - base[1]) * REF).toFixed(1)}`;
        })
        .join("") + "Z",
    )
    .join("");
}

/**
 * Shapes on the map, such as provinces or districts. With `tileUrl={null}`
 * they are the map's whole base: no tiles, no outside requests. Decorative for
 * assistive technology: name the areas in text too.
 */
export function MapAreas<A extends MapArea = MapArea>({ areas, color, opacity, onAreaClick }: MapAreasProps<A>) {
  const svg = React.useRef<SVGSVGElement>(null);
  const [hover, setHover] = React.useState<{ i: number; x: number; y: number } | null>(null);
  const model = React.useMemo(() => {
    const first = areas.map((a) => polygonRings(a.geometry)[0]?.[0]).find(Boolean);
    if (!first) return null;
    const base = project(first as unknown as LngLat, 0);
    return { base, paths: areas.map((a) => areaPath(a.geometry, base)) };
  }, [areas]);
  const { scale, tx, ty } = useLayerTransform(model?.base ?? null);
  if (!model) return null;
  const live = !!onAreaClick || areas.some((a) => a.label);
  const at = (e: React.PointerEvent | React.MouseEvent, i: number) => {
    const o = svg.current!.getBoundingClientRect();
    return { i, x: e.clientX - o.left, y: e.clientY - o.top };
  };
  const shown = hover && hover.i < areas.length ? hover : null;
  return (
    <>
      <svg ref={svg} className="lg-map__svg" width="1" height="1" aria-hidden="true" focusable="false">
        <g transform={`translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${scale})`} style={{ opacity }}>
          {model.paths.map((d, i) => (
            <path
              key={i}
              className="lg-map__area"
              d={d}
              data-live={live ? "" : undefined}
              data-active={flag(shown?.i === i)}
              style={{ cursor: onAreaClick ? "pointer" : undefined, ["--_c" as string]: areas[i]!.color ?? color }}
              onPointerMove={live ? (e) => e.pointerType !== "touch" && setHover(at(e, i)) : undefined}
              onPointerLeave={live ? () => setHover(null) : undefined}
              onClick={onAreaClick ? (e) => (setHover(at(e, i)), onAreaClick(areas[i]!, i)) : undefined}
            />
          ))}
        </g>
      </svg>
      {shown && areas[shown.i]!.label && (
        <div className="lg-tooltip lg-map__tip" style={{ left: shown.x, top: shown.y - 10 }}>
          {areas[shown.i]!.label}
        </div>
      )}
    </>
  );
}
