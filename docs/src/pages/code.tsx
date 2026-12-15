import { Citation, CodeBlock, Snippet } from "@logosid/ui";
import { Col, definePage } from "../lib/page";

export function Blocks() {
  return (
    <Col>
      <CodeBlock
        language="tsx"
        title="ReadingList.tsx"
        showLineNumbers
        highlightLines={[5, 6]}
        code={`import { Button, toast } from "@logosid/ui";

export function SaveButton({ id }: { id: string }) {
  // Confirm with the same word as the button.
  const save = () => toast.success("Saved to your reading list");
  return <Button onClick={save}>Save</Button>;
}`}
      />
      <CodeBlock
        language="css"
        code={`:root {
  --lg-primary: #0f766e; /* your brand colour */
  --lg-radius: 4px;
}`}
      />
      <CodeBlock language="bash" code={`# Add the library\nnpm install @logosid/ui`} />
    </Col>
  );
}

export function Snippets() {
  return (
    <Col max={520}>
      <Snippet prefix="$">npm install @logosid/ui</Snippet>
      <Snippet>{`<iframe src="https://logosid.app/embed/r05" title="Interview with a batik workshop owner" loading="lazy"></iframe>`}</Snippet>
    </Col>
  );
}

export function Cite() {
  return (
    <Col max={620}>
      <Citation
        title="Cite this record"
        formats={[
          { label: "APA", text: "Oral history team. (1961). Interview with a batik workshop owner [Audio recording]. Logos ID. https://logosid.app/records/r05" },
          { label: "Chicago", text: "Oral history team. “Interview with a Batik Workshop Owner.” Audio recording, 1961. Logos ID. https://logosid.app/records/r05." },
          { label: "BibTeX", text: "@misc{logos_r05,\n  title = {Interview with a batik workshop owner},\n  author = {{Oral history team}},\n  year = {1961},\n  url = {https://logosid.app/records/r05}\n}" },
        ]}
      />
    </Col>
  );
}

export default definePage({
  title: "Code and citation",
  summary: "Blocks of source code with light syntax colours, one-line snippets to copy, and a citation box with styles to choose from.",
  components: ["CodeBlock", "Snippet", "Citation"],
  demos: [
    { id: "Blocks", title: "Code block", description: "The built-in highlighter covers TypeScript and JavaScript, JSON, Rust, HTML, CSS and shell, in under a kilobyte. Pass no language for plain text.", render: Blocks },
    { id: "Snippets", title: "Snippet", description: "One line with a copy button. The prompt is not copied. Long values wrap.", render: Snippets },
    { id: "Cite", title: "Citation", description: "Tabs appear when there is more than one style. The copy button copies the style on show.", render: Cite },
  ],
  a11y: [
    "A code block that scrolls becomes a named, focusable group so it can be scrolled from the keyboard; one that fits adds no tab stop.",
    "All syntax colours meet 4.5 to 1 on the code background in both themes, and comments are italic as well as grey.",
    "Line numbers are not read out or selected with the code.",
  ],
});
