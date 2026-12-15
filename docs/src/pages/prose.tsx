import { Highlight, Prose, Text } from "@logosid/ui";
import { Col, definePage } from "../lib/page";

export function Article() {
  return (
    <Prose>
      <h2>The printers' strike of 1961</h2>
      <p>
        In March 1961 the typesetters at two presses stopped work over night-shift pay. Within three days <strong>four dailies</strong> had failed to appear, and the dispute had become the city's main story, told for once without its newspapers.<sup><a href="?p=prose#note-1">1</a></sup>
      </p>
      <blockquote>
        <p>We set every word the city read, and nobody had ever read a word about us.</p>
      </blockquote>
      <h3>What the workers asked for</h3>
      <ul>
        <li>Night work paid at time and a half</li>
        <li>A second meal break on the long shift</li>
        <li>Lead-dust masks for the casting room</li>
      </ul>
      <p>
        The agreement signed on 2 April granted the first two. See the <a href="?p=timeline">chronology</a> for the full sequence.
      </p>
      <table>
        <thead>
          <tr>
            <th>Press</th>
            <th>Workers</th>
            <th>Days out</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>East quay press</td>
            <td>84</td>
            <td>21</td>
          </tr>
          <tr>
            <td>Market street press</td>
            <td>52</td>
            <td>18</td>
          </tr>
        </tbody>
      </table>
      <p>
        <small id="note-1">1. All names and figures on this page are sample content.</small>
      </p>
    </Prose>
  );
}

export function Marks() {
  return (
    <Col max={620}>
      <Text>
        <Highlight text="Monthly tables of ships, cargo and the market price of cloves, nutmeg and dried fish." query="price cloves" />
      </Text>
      <Text>
        <Highlight text="Matching ignores case: Harbour census and price lists." query={["harbour", "census"]} />
      </Text>
    </Col>
  );
}

export default definePage({
  title: "Prose",
  summary: "Typography for long text you do not control tag by tag: articles, encyclopedia entries, rendered Markdown.",
  components: ["Prose", "Highlight"],
  demos: [
    { id: "Article", title: "An article", description: "Headings, lists, quotes, tables, footnote markers and links are styled, and lines are kept to a readable length.", render: Article },
    { id: "Marks", title: "Highlighting search terms", description: "Highlight wraps matches in <mark>, for result snippets.", render: Marks },
  ],
  usage: ["Wrap rendered content in Prose instead of styling its tags yourself.", "Use the lg size for long reads."],
  a11y: ["Links in prose are underlined.", "Line length is capped near 68 characters, and line height is 1.7.", "<mark> keeps its meaning in forced-colours mode through system colours; the highlight colour meets contrast against the text in both themes."],
});
