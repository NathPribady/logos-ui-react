import * as React from "react";
import { useTheme } from "@logosid/ui";
import { definePage } from "../lib/page";

/** WCAG contrast ratio between two computed colours. */
function contrast(a: string, b: string) {
  const lum = (c: string) => {
    const [r = 0, g = 0, bl = 0] = (c.match(/[\d.]+/g) ?? []).slice(0, 3).map((v) => {
      const s = Number(v) / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [lum(a), lum(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

function Swatch({ token, on }: { token: string; on?: string }) {
  const chip = React.useRef<HTMLDivElement>(null);
  const [ratio, setRatio] = React.useState<number | null>(null);
  const { resolved } = useTheme();
  React.useEffect(() => {
    if (!on || !chip.current) return;
    const probe = document.createElement("span");
    probe.style.color = `var(${on})`;
    chip.current.appendChild(probe);
    setRatio(contrast(getComputedStyle(chip.current).backgroundColor, getComputedStyle(probe).color));
    probe.remove();
  }, [on, resolved]);
  return (
    <div className="swatch">
      <div ref={chip} className="swatch__chip" style={{ background: `var(${token})` }} />
      <span className="swatch__name">{token}</span>
      {ratio !== null && (
        <span>
          {ratio.toFixed(1)} : 1 on {on!.replace("--lg-", "")}
        </span>
      )}
    </div>
  );
}

const group = (tokens: string[], on?: string) => (
  <div className="swatches">
    {tokens.map((t) => (
      <Swatch key={t} token={t} on={on} />
    ))}
  </div>
);

export function Surfaces() {
  return group(["--lg-bg", "--lg-bg-alt", "--lg-bg-hover", "--lg-bg-active", "--lg-bg-elevated", "--lg-bg-inverse", "--lg-border", "--lg-border-strong", "--lg-border-control"]);
}
export function TextColours() {
  return group(["--lg-fg", "--lg-fg-2", "--lg-fg-muted", "--lg-fg-subtle", "--lg-primary", "--lg-success-fg", "--lg-warning-fg", "--lg-danger-fg", "--lg-info-fg"], "--lg-bg");
}
export function Brand() {
  return group(["--lg-brand", "--lg-primary", "--lg-primary-hover", "--lg-primary-active", "--lg-primary-soft", "--lg-primary-soft-hover", "--lg-primary-border", "--lg-highlight"]);
}
export function Status() {
  return group(["--lg-success", "--lg-success-soft", "--lg-warning", "--lg-warning-soft", "--lg-danger", "--lg-danger-soft", "--lg-info", "--lg-info-soft"]);
}
export function ChartColours() {
  return group(["--lg-chart-1", "--lg-chart-2", "--lg-chart-3", "--lg-chart-4", "--lg-chart-5", "--lg-chart-6", "--lg-chart-muted"], "--lg-bg");
}
export function Sequential() {
  return group(["--lg-seq-1", "--lg-seq-2", "--lg-seq-3", "--lg-seq-4", "--lg-seq-5", "--lg-seq-6"]);
}

export default definePage({
  title: "Colours",
  summary: "The palette as CSS variables, for both themes. Switch the theme in the header to see the dark values; contrast ratios are measured live from the page.",
  demos: [
    { id: "Surfaces", title: "Surfaces and borders", description: "Surfaces are flat. --lg-border-control is the darker border used on form controls, which must reach 3 to 1.", render: Surfaces },
    { id: "TextColours", title: "Text", description: "Each text colour with its contrast against the page background. Body text needs 4.5 to 1.", render: TextColours },
    { id: "Brand", title: "Brand", description: "--lg-brand is the Logos pink for marks and large shapes; --lg-primary is the darker tone that passes contrast as text and as a button fill.", render: Brand },
    { id: "Status", title: "Status", description: "Reserved for meaning: success, warning, danger, information. Always pair them with text or an icon.", render: Status },
    { id: "ChartColours", title: "Chart series", description: "Six categorical colours in a fixed order, chosen to stay apart for colour-blind readers and to reach 3 to 1 on the surface. A seventh series folds into the neutral.", render: ChartColours },
    { id: "Sequential", title: "Sequential ramp", description: "One hue from light to dark, for magnitudes on maps and heatmaps.", render: Sequential },
  ],
});
