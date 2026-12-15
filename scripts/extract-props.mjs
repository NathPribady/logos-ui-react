// Reads every component's Props interface with the TypeScript compiler and writes
// docs/src/generated/props.json, the source of the props tables in the docs.
import ts from "typescript";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";

const dir = "src/components";
const interfaces = {}; // name -> { members, parents: [{ name, omit }], native }
const defaults = {}; // interface name -> { prop: default text }
const picks = {}; // type alias name -> { name, pick } for `type X = Pick<Y, "a" | "b">`
const aliases = {}; // type alias name -> its definition, for short unions such as ButtonVariant
const consts = {}; // module constants used as defaults: EMPTY, OSM
const typeTexts = {}; // every type alias, as written

const clean = (s) => s.replace(/\s+/g, " ").trim();
const base = (typeText) => typeText.replace(/<[\s\S]*$/, "").trim();
const NATIVE = { UList: "ul", OList: "ol", DList: "dl", Paragraph: "p", Heading: "heading", Quote: "blockquote", TableCell: "td", TableSection: "tbody", TableRow: "tr", Anchor: "a", Image: "img", TextArea: "textarea", FieldSet: "fieldset", "": "element" };

function doc(node, sf) {
  const lead = sf.text.slice(node.getFullStart(), node.getStart(sf));
  const m = lead.match(/\/\*\*([\s\S]*?)\*\//g);
  if (!m) return "";
  return clean(m[m.length - 1].replace(/^\/\*\*|\*\/$/g, "").replace(/^\s*\* ?/gm, ""));
}

function heritage(text) {
  // "Omit<Parent<...>, "a" | "b">" | "Parent<...>" | "Parent"
  const omit = text.match(/^Omit<([\s\S]+),\s*((?:"[^"]+"\s*\|?\s*)+)>$/);
  const inner = clean(omit ? omit[1] : text);
  const keys = omit ? [...omit[2].matchAll(/"([^"]+)"/g)].map((k) => k[1]) : [];
  const native = inner.match(/^React\.(\w*?)(?:HTML|SVG)Attributes<(?:HTML|SVG)(\w*?)Element>$/);
  if (native) return { native: native[1] ? ({ Anchor: "a" })[native[1]] ?? native[1].toLowerCase() : NATIVE[native[2]] ?? native[2].toLowerCase() };
  // A local alias for native attributes, e.g. `type BaseInput = Omit<React.InputHTMLAttributes<…>, …>`
  if (typeTexts[base(inner)] && !interfaces[base(inner)] && !picks[base(inner)]) return heritage(typeTexts[base(inner)]);
  return { name: base(inner), omit: keys };
}

const sources = [...readdirSync(dir).filter((f) => f.endsWith(".tsx")).map((f) => `${dir}/${f}`), "src/hooks.ts", "src/geo.ts", "src/dates.ts"];
for (const file of sources) {
  const sf = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const visit = (node) => {
    if (ts.isVariableStatement(node) && node.parent === sf)
      for (const d of node.declarationList.declarations) if (ts.isIdentifier(d.name) && /^[A-Z][A-Z_]+$/.test(d.name.text) && d.initializer) consts[d.name.text] = clean(d.initializer.getText(sf));
    if (ts.isTypeAliasDeclaration(node)) {
      const text = clean(node.type.getText(sf));
      typeTexts[node.name.text] = text;
      const pick = text.match(/^Pick<(\w+),\s*((?:"[^"]+"\s*\|?\s*)+)>$/);
      if (pick) picks[node.name.text] = { name: pick[1], pick: [...pick[2].matchAll(/"([^"]+)"/g)].map((k) => k[1]) };
      else if (!node.typeParameters && text.length <= 110 && /^[\w\s"'|\[\],.<>{}:;?()=-]+$/.test(text)) aliases[node.name.text] = text;
    }
    // `function X(props: XProps) { const { a = 1 } = props; }`
    if ((ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node) || ts.isArrowFunction(node)) && node.parameters[0] && ts.isIdentifier(node.parameters[0].name) && node.parameters[0].type && node.body && ts.isBlock(node.body)) {
      const param = node.parameters[0];
      for (const st of node.body.statements) {
        if (!ts.isVariableStatement(st)) continue;
        for (const decl of st.declarationList.declarations) {
          if (!ts.isObjectBindingPattern(decl.name) || !decl.initializer || decl.initializer.getText(sf) !== param.name.text) continue;
          const bag = (defaults[base(param.type.getText(sf))] ??= {});
          for (const el of decl.name.elements) if (el.initializer && !el.dotDotDotToken) bag[(el.propertyName ?? el.name).getText(sf)] = clean(el.initializer.getText(sf));
        }
      }
    }
    if (ts.isInterfaceDeclaration(node)) {
      const entry = { members: [], parents: [], native: null };
      for (const clause of node.heritageClauses ?? [])
        for (const type of clause.types) {
          const h = heritage(type.getText(sf));
          if (h.native) entry.native = h.native;
          else entry.parents.push(h);
        }
      for (const m of node.members) {
        if (!ts.isPropertySignature(m) || !m.name) continue;
        entry.members.push({ name: m.name.getText(sf).replace(/^["']|["']$/g, ""), type: m.type ? clean(m.type.getText(sf)) : "unknown", required: !m.questionToken, description: doc(m, sf) });
      }
      interfaces[node.name.text] = entry;
    }
    if ((ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node) || ts.isArrowFunction(node)) && node.parameters[0] && ts.isObjectBindingPattern(node.parameters[0].name)) {
      const param = node.parameters[0];
      let type = param.type ? param.type.getText(sf) : null;
      if (!type && ts.isCallExpression(node.parent) && node.parent.typeArguments?.[1]) type = node.parent.typeArguments[1].getText(sf);
      if (type) {
        const bag = (defaults[base(type)] ??= {});
        for (const el of param.name.elements) {
          if (!el.initializer || el.dotDotDotToken) continue;
          bag[(el.propertyName ?? el.name).getText(sf)] = clean(el.initializer.getText(sf));
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
}

function resolve(name, seen = new Set()) {
  if (picks[name]) {
    const p = resolve(picks[name].name, seen);
    return { members: p.members.filter((m) => picks[name].pick.includes(m.name)), native: null };
  }
  const entry = interfaces[name];
  if (!entry || seen.has(name)) return { members: [], native: null };
  seen.add(name);
  let members = [];
  let native = entry.native;
  for (const parent of entry.parents) {
    const p = resolve(parent.name, seen);
    native ??= p.native;
    members.push(...p.members.filter((m) => !parent.omit.includes(m.name)));
  }
  const own = new Set(entry.members.map((m) => m.name));
  members = [...members.filter((m) => !own.has(m.name)), ...entry.members];
  return { members, native };
}

// Show what a named type stands for: `ButtonVariant` -> `"primary" | "secondary" | …`
const expand = (type) => type.replace(/\b[A-Z]\w+\b/g, (word) => (aliases[word] && !/^(React|Date|Array|Record|Omit|Pick)$/.test(word) ? aliases[word] : word));

const out = {};
for (const name of Object.keys(interfaces).filter((n) => n.endsWith("Props")).sort()) {
  const { members, native } = resolve(name);
  const d = { ...Object.assign({}, ...interfaces[name].parents.map((p) => defaults[p.name] ?? {})), ...(defaults[name] ?? {}) };
  out[name.replace(/Props$/, "")] = {
    native,
    props: members.map((m) => ({ ...m, type: expand(expand(m.type)), default: d[m.name] && !/^(undefined|null)$/.test(d[m.name]) ? (consts[d[m.name]] && consts[d[m.name]].length < 70 ? consts[d[m.name]] : d[m.name]) : undefined })).sort((a, b) => Number(b.required) - Number(a.required)),
  };
}
mkdirSync("docs/src/generated", { recursive: true });
writeFileSync("docs/src/generated/props.json", JSON.stringify(out, null, 1));
console.log(`props: ${Object.keys(out).length} components -> docs/src/generated/props.json`);
// The size table in the docs reads sizes.json, written by `npm run size`. Make sure the file exists before a first build.
if (!existsSync("docs/src/generated/sizes.json")) writeFileSync("docs/src/generated/sizes.json", JSON.stringify({ css: 0, tokens: 0, imports: {} }));
