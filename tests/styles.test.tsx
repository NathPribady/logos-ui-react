import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const dir = "src/styles";
const css = readdirSync(dir).filter((f) => f.endsWith(".css")).map((f) => [f, readFileSync(`${dir}/${f}`, "utf8")] as const);

describe("the visual guideline, in every stylesheet", () => {
  it("has no italics", () => {
    for (const [file, text] of css) expect(text, file).not.toMatch(/font-style:\s*(italic|oblique)/);
  });
  it("names typefaces in the tokens only", () => {
    for (const [file, text] of css) {
      if (file === "tokens.css") continue;
      for (const [, value] of text.matchAll(/font-family:\s*([^;}]+)/g)) expect(value, file).toMatch(/^(var\(--lg-font-(sans|mono)\)|inherit)$/);
      expect(text, file).not.toContain("@font-face");
    }
  });
  it("takes corners of 4 px and more from the scale", () => {
    for (const [file, text] of css) for (const [, value] of text.matchAll(/border-radius:\s*([^;}]+)/g)) expect(value, file).not.toMatch(/(^|\s)([5-9]|\d\d+)px/);
  });
  it("gives fields and buttons of one size the same height", () => {
    for (const [file, text] of css) if (["button.css", "input.css", "combobox.css"].includes(file)) for (const [rule] of text.matchAll(/[^{}]*\[data-size="(?:sm|lg)"\] \{[^}]*\}/g)) expect(rule, file).not.toMatch(/[ {](min-)?height: \d+px/);
  });
});
