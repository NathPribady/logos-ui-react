import * as React from "react";
import { Alert, Badge, Button, Code, CodeBlock, CopyButton, Kbd, Lead, Snippet, Table, TBody, TD, TH, THead, TableOfContents, type TocItem } from "@logosid/ui";
import propsData from "../generated/props.json";

export interface Demo {
  /** The name of the exported function in the page file; its source is shown as the code. */
  id: string;
  title: string;
  description?: React.ReactNode;
  render: React.ComponentType;
  /** `plain` drops the padded frame, for demos that are full-width layouts. */
  frame?: "padded" | "plain";
}

export interface PageDef {
  title: string;
  /** One or two sentences: what it is and when to reach for it. */
  summary: string;
  /** Components documented here; their props tables are generated from the source. */
  components?: string[];
  /** Everything the import line should name, when that is more than `components` (parts without props of their own, functions). */
  imports?: string[];
  demos?: Demo[];
  /** Guidance on using it well. */
  usage?: React.ReactNode[];
  /** What the component does for accessibility, and what is left to you. */
  a11y?: React.ReactNode[];
  keyboard?: Array<[keys: string, action: string]>;
  /** Free-form content, for guides. Rendered after the summary. */
  Body?: React.ComponentType;
  /** `full` hands the whole main area to `Body`, for the overview and other pages with their own layout. */
  layout?: "doc" | "full";
}

export const definePage = (page: PageDef) => page;

type PropInfo = { name: string; type: string; required: boolean; description: string; default?: string };
const PROPS = propsData as Record<string, { native: string | null; props: PropInfo[] }>;

/** The source of one top-level function in a page file. */
function extract(source: string, id: string) {
  const m = source.match(new RegExp(`(?:^|\\n)(?:export )?(function ${id}\\([\\s\\S]*?\\n}\\n)`));
  return m ? m[1]!.trimEnd() : "";
}

class DemoBoundary extends React.Component<{ children: React.ReactNode }, { error: Error | null }> {
  override state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  override render() {
    if (this.state.error)
      return (
        <Alert variant="danger" title="This example failed to render">
          {this.state.error.message}
        </Alert>
      );
    return this.props.children;
  }
}

function Example({ demo, code }: { demo: Demo; code: string }) {
  const [open, setOpen] = React.useState(false);
  const Render = demo.render;
  return (
    <div className="docs-example">
      <div className="docs-example__preview" data-frame={demo.frame ?? "padded"}>
        <DemoBoundary>
          <Render />
        </DemoBoundary>
      </div>
      {code && (
        <>
          <div className="docs-example__bar">
            <Button variant="ghost" size="sm" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
              {open ? "Hide code" : "Show code"}
            </Button>
            <CopyButton value={code} />
          </div>
          {open && <CodeBlock code={code} language="tsx" copyable={false} className="docs-example__code" />}
        </>
      )}
    </div>
  );
}

const inlineCode = (text: string) =>
  text.split(/(`[^`]+`)/).map((part, i) =>
    part.startsWith("`") ? (
      <Code key={i}>{part.slice(1, -1)}</Code>
    ) : (
      part
    ),
  );

function PropsTable({ name }: { name: string }) {
  const info = PROPS[name];
  if (!info) return null;
  return (
    <section className="docs-props">
      <h3 id={`props-${name}`}>{name}</h3>
      {info.props.length > 0 && (
        <Table caption={`Props of ${name}`} captionHidden stack density="compact">
          <THead>
            <tr>
              <TH>Prop</TH>
              <TH>Type</TH>
              <TH>Default</TH>
              <TH>Description</TH>
            </tr>
          </THead>
          <TBody>
            {info.props.map((p) => (
              <tr key={p.name}>
                <th scope="row" data-label="Prop">
                  <code className="docs-prop">{p.name}</code>
                  {p.required && (
                    <Badge variant="neutral" size="sm" shape="tag" className="docs-required">
                      required
                    </Badge>
                  )}
                </th>
                <TD label="Type">
                  <code className="docs-type">{p.type}</code>
                </TD>
                <TD label="Default">{p.default ? <code className="docs-type">{p.default}</code> : <span aria-hidden="true">–</span>}</TD>
                <TD label="Description">{p.description ? inlineCode(p.description) : <span aria-hidden="true">–</span>}</TD>
              </tr>
            ))}
          </TBody>
        </Table>
      )}
      {info.native && (
        <p className="docs-note">
          Also accepts every attribute of a native <Code>{`<${info.native === "element" ? "div" : info.native}>`}</Code> {info.native === "element" ? "or other HTML element" : "element"}, including <Code>className</Code> and <Code>style</Code>.
        </p>
      )}
    </section>
  );
}

/** Renders one documentation page from its definition and its own source text. */
export function DocPage({ page, source }: { page: PageDef; source: string }) {
  const Body = page.Body;
  const toc: TocItem[] = [
    ...(page.demos ?? []).map((d) => ({ id: d.id.toLowerCase(), label: d.title })),
    ...(page.usage ? [{ id: "usage", label: "Usage" }] : []),
    ...(page.a11y || page.keyboard ? [{ id: "accessibility", label: "Accessibility" }] : []),
    ...(page.components?.length ? [{ id: "props", label: "Props" }] : []),
  ];
  return (
    <div className="docs-page">
      <article className="docs-article">
        <header className="docs-header">
          <h1>{page.title}</h1>
          <Lead>{page.summary}</Lead>
          {(page.imports ?? page.components)?.length ? <Snippet className="docs-import">{`import { ${(page.imports ?? page.components)!.join(", ")} } from "@logosid/ui";`}</Snippet> : null}
        </header>
        {Body && <Body />}
        {page.demos?.map((demo) => (
          <section key={demo.id} className="docs-section">
            <h2 id={demo.id.toLowerCase()}>{demo.title}</h2>
            {demo.description && <p>{demo.description}</p>}
            <Example demo={demo} code={extract(source, demo.id)} />
          </section>
        ))}
        {page.usage && (
          <section className="docs-section">
            <h2 id="usage">Usage</h2>
            <ul className="docs-list">
              {page.usage.map((u, i) => (
                <li key={i}>{u}</li>
              ))}
            </ul>
          </section>
        )}
        {(page.a11y || page.keyboard) && (
          <section className="docs-section">
            <h2 id="accessibility">Accessibility</h2>
            {page.a11y && (
              <ul className="docs-list">
                {page.a11y.map((u, i) => (
                  <li key={i}>{u}</li>
                ))}
              </ul>
            )}
            {page.keyboard && (
              <Table caption="Keyboard" captionHidden variant="plain" density="compact">
                <THead>
                  <tr>
                    <TH>Key</TH>
                    <TH>What it does</TH>
                  </tr>
                </THead>
                <TBody>
                  {page.keyboard.map(([keys, action]) => (
                    <tr key={keys}>
                      <th scope="row" className="docs-keys">
                        {keys.split(" / ").map((k, i) => (
                          <React.Fragment key={k}>
                            {i > 0 && <span className="docs-keys__or"> or </span>}
                            {k.split(" + ").map((part, j) => (
                              <React.Fragment key={part}>
                                {j > 0 && " + "}
                                <Kbd>{part}</Kbd>
                              </React.Fragment>
                            ))}
                          </React.Fragment>
                        ))}
                      </th>
                      <TD>{action}</TD>
                    </tr>
                  ))}
                </TBody>
              </Table>
            )}
          </section>
        )}
        {page.components && page.components.length > 0 && (
          <section className="docs-section">
            <h2 id="props">Props</h2>
            {page.components.map((name) => (
              <PropsTable key={name} name={name} />
            ))}
          </section>
        )}
      </article>
      {toc.length > 2 && (
        <div className="docs-toc">
          <TableOfContents items={toc} offset={84} />
        </div>
      )}
    </div>
  );
}

/** A labelled row of things, for demos that show several variants side by side. */
export function Row({ children, align = "center", gap = 12 }: { children: React.ReactNode; align?: "center" | "start" | "end" | "stretch"; gap?: number }) {
  return <div style={{ display: "flex", flexWrap: "wrap", alignItems: align === "start" ? "flex-start" : align === "end" ? "flex-end" : align, gap }}>{children}</div>;
}

/** Stacks demo content with even spacing and an optional width limit. */
export function Col({ children, gap = 16, max }: { children: React.ReactNode; gap?: number; max?: number }) {
  return <div style={{ display: "flex", flexDirection: "column", gap, maxWidth: max, minWidth: 0 }}>{children}</div>;
}
