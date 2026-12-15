import * as React from "react";
import { Callout, DescriptionList, Questionnaire, type Answers, type Question } from "@logosid/ui";
import { Col, definePage } from "../lib/page";

const questions: Question[] = [
  {
    id: "purpose",
    title: "What brings you to the archive?",
    type: "single",
    options: [
      { value: "research", label: "Research", description: "For a thesis, a book or an article" },
      { value: "family", label: "Family history" },
      { value: "teaching", label: "Teaching", description: "Material for a class or a workshop" },
    ],
  },
  {
    id: "material",
    title: "Which kinds of material do you want to see?",
    description: "Choose all that apply.",
    type: "multiple",
    options: [
      { value: "documents", label: "Documents and letters" },
      { value: "newspapers", label: "Newspapers and magazines" },
      { value: "photographs", label: "Photographs" },
      { value: "recordings", label: "Sound recordings" },
    ],
  },
  { id: "notes", title: "Anything we should prepare before you arrive?", type: "text", multiline: true, optional: true, placeholder: "Titles, dates, names" },
];

export function Intake() {
  const [done, setDone] = React.useState<Answers | null>(null);
  const result = React.useRef<HTMLDivElement>(null);
  // The form is replaced by its result: move focus there, or keyboard users are left at the top of the page.
  React.useEffect(() => {
    if (done) result.current?.focus();
  }, [done]);
  return (
    <Col max={520} gap={16}>
      {done ? (
        <div ref={result} tabIndex={-1} className="docs-result">
        <Callout tone="success" title="Request received">
          <DescriptionList
            items={[
              { term: "Purpose", description: String(done.purpose ?? "") },
              { term: "Material", description: [done.material ?? []].flat().join(", ") },
              { term: "Notes", description: String(done.notes || "None") },
            ]}
          />
        </Callout>
        </div>
      ) : (
        <Questionnaire label="Visit request" questions={questions} onComplete={setDone} submitLabel="Send request" shortcuts />
      )}
    </Col>
  );
}

export default definePage({
  title: "Questionnaire",
  summary: "Asks one question at a time: for onboarding, surveys and intake forms that would be daunting as one long page.",
  components: ["Questionnaire"],
  demos: [{ id: "Intake", title: "An intake form", description: "Single choice, multiple choice and a written answer. The last question is optional, so it can be skipped.", render: Intake }],
  usage: [
    "Keep it short. Past six or seven questions, show a normal form with sections instead.",
    "Mark a question optional rather than adding a “no answer” option.",
    "Answers are kept as you go back and forth, and all of them are in the form's FormData under each question's id.",
  ],
  a11y: [
    "Each question is a fieldset whose legend is the question, with native radio buttons or checkboxes inside.",
    "Moving to another question moves focus to it, so it is read out and the keyboard continues from there.",
    "Leaving a required question empty shows an error in text, announced at once.",
    "Progress is given in words (“Question 2 of 3”), not only by the bar.",
  ],
  keyboard: [
    ["↑ / ↓", "Moves between the options of a single-choice question"],
    ["Space", "Chooses the focused option"],
    ["1 to 9", "Chooses the option with that number, when shortcuts are on"],
    ["Enter", "Goes to the next question. In a multi-line answer it starts a new line"],
  ],
});
