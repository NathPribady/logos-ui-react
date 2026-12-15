import * as React from "react";
import { cx, flag, useControllable } from "../utils";
import { useLocale } from "../locale";

export interface QuestionOption {
  /** What is stored as the answer when this option is chosen. */
  value: string;
  /** The option's text. */
  label: React.ReactNode;
  /** A line of explanation under the label. */
  description?: React.ReactNode;
}

export interface Question {
  /** The answer's key, and its field name when the form is read with FormData. */
  id: string;
  /** The question itself. It becomes the legend of its group of options. */
  title: React.ReactNode;
  /** Extra guidance under the title. */
  description?: React.ReactNode;
  /** `single` and `multiple` choose from `options`; `text` is a free answer. */
  type: "single" | "multiple" | "text";
  /** The choices, for `single` and `multiple` questions. */
  options?: QuestionOption[];
  /** The question may be skipped. */
  optional?: boolean;
  /** For text answers. */
  placeholder?: string;
  /** For text answers: several lines instead of one. */
  multiline?: boolean;
}

export type Answers = Record<string, string | string[]>;

export interface QuestionnaireProps extends Omit<React.FormHTMLAttributes<HTMLFormElement>, "onSubmit" | "onChange"> {
  /** Names the form for screen readers, e.g. "Visit request". */
  label: string;
  /** The questions, in the order they are asked. */
  questions: Question[];
  /** Answers by question id (controlled). */
  answers?: Answers;
  /** Answers to begin with, e.g. from a saved draft. */
  defaultAnswers?: Answers;
  /** Called with all the answers whenever one changes. */
  onAnswersChange?: (answers: Answers) => void;
  /** Called with every answer when the last question is finished. */
  onComplete?: (answers: Answers) => void;
  /** Text of the last button. */
  submitLabel?: React.ReactNode;
  /** Let the number keys 1 to 9 choose an option, and show the number beside each. */
  shortcuts?: boolean;
}

const answered = (a: string | string[] | undefined) => (Array.isArray(a) ? a.length > 0 : !!a && a.trim() !== "");

/**
 * One question at a time, for onboarding, surveys and intake forms: single
 * choice, multiple choice or a written answer, with progress, Back, Skip for
 * optional questions, and a check that a required one is answered. Focus moves
 * to each new question, so keyboard and screen-reader users follow along. It
 * is a real form: every answer is in its FormData under the question's id.
 */
export function Questionnaire({ label, questions, answers: answersProp, defaultAnswers = {}, onAnswersChange, onComplete, submitLabel, shortcuts, className, ...rest }: QuestionnaireProps) {
  const { t } = useLocale();
  const [answers, setAnswers] = useControllable(answersProp, defaultAnswers, onAnswersChange);
  const [index, setIndex] = React.useState(0);
  const [missing, setMissing] = React.useState(false);
  const title = React.useRef<HTMLLegendElement>(null);
  const moved = React.useRef(false);
  const id = React.useId();
  const at = Math.min(index, questions.length - 1);
  const q = questions[at];
  const last = at === questions.length - 1;

  // After Back, Skip or Next, focus the new question so it is read out.
  React.useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    title.current?.focus();
  }, [at]);

  if (!q) return null;
  const value = answers[q.id];
  const set = (v: string | string[]) => {
    setMissing(false);
    setAnswers({ ...answers, [q.id]: v });
  };
  const go = (to: number) => {
    moved.current = true;
    setMissing(false);
    setIndex(to);
  };
  const next = (skip = false) => {
    if (!skip && !q.optional && !answered(value)) return setMissing(true);
    if (last) onComplete?.(answers);
    else go(at + 1);
  };
  const toggle = (v: string) => {
    if (q.type === "single") return set(v);
    const list = Array.isArray(value) ? value : [];
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  };
  const titleId = `${id}-title`;
  const errorId = `${id}-error`;
  const descId = `${id}-desc`;

  return (
    <form
      className={cx("lg-questionnaire", className)}
      aria-label={label}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        next();
      }}
      {...rest}
    >
      <div className="lg-questionnaire__progress">
        <span>{t.questionOf(at + 1, questions.length)}</span>
        <span className="lg-questionnaire__bar" aria-hidden="true">
          <span style={{ width: `${((at + 1) / questions.length) * 100}%` }} />
        </span>
      </div>

      {/* Answers to the other questions travel with the form. */}
      {questions.map((other) =>
        other.id === q.id ? null : [answers[other.id] ?? []].flat().map((v, i) => <input key={`${other.id}-${i}`} type="hidden" name={other.id} value={v} />),
      )}

      <fieldset
        key={q.id}
        className="lg-questionnaire__question"
        aria-describedby={cx(q.description ? descId : undefined, missing ? errorId : undefined) || undefined}
        onKeyDown={
          shortcuts && q.type !== "text"
            ? (e) => {
                const option = q.options?.[Number(e.key) - 1];
                if (!option || e.ctrlKey || e.metaKey || e.altKey) return;
                e.preventDefault();
                toggle(option.value);
              }
            : undefined
        }
      >
        <legend ref={title} id={titleId} tabIndex={-1} className="lg-questionnaire__title">
          {q.title}
          {q.optional && " "}
          {q.optional && <span className="lg-questionnaire__optional">({t.optional})</span>}
        </legend>
        {q.description && (
          <p id={descId} className="lg-questionnaire__desc">
            {q.description}
          </p>
        )}
        {q.type === "text" ? (
          q.multiline ? (
            <textarea className="lg-input lg-textarea" name={q.id} aria-labelledby={titleId} aria-invalid={missing || undefined} placeholder={q.placeholder} value={typeof value === "string" ? value : ""} onChange={(e) => set(e.target.value)} />
          ) : (
            <input className="lg-input" name={q.id} aria-labelledby={titleId} aria-invalid={missing || undefined} placeholder={q.placeholder} value={typeof value === "string" ? value : ""} onChange={(e) => set(e.target.value)} />
          )
        ) : (
          <div className="lg-questionnaire__options">
            {q.options?.map((option, i) => {
              const checked = q.type === "single" ? value === option.value : Array.isArray(value) && value.includes(option.value);
              return (
                <label key={option.value} className="lg-questionnaire__option" data-checked={flag(checked)}>
                  <input className="lg-check__input" type={q.type === "single" ? "radio" : "checkbox"} name={q.id} value={option.value} checked={checked} onChange={() => toggle(option.value)} />
                  <span className="lg-questionnaire__text">
                    <span>{option.label}</span>
                    {option.description && <span className="lg-questionnaire__hint">{option.description}</span>}
                  </span>
                  {shortcuts && i < 9 && (
                    <kbd className="lg-kbd lg-questionnaire__key" aria-hidden="true">
                      {i + 1}
                    </kbd>
                  )}
                </label>
              );
            })}
          </div>
        )}
        {missing && (
          <p id={errorId} className="lg-questionnaire__error" role="alert">
            {t.answerRequired}
          </p>
        )}
      </fieldset>

      <div className="lg-questionnaire__actions">
        <button type="button" className="lg-btn" data-variant="ghost" disabled={at === 0} onClick={() => go(at - 1)}>
          {t.back}
        </button>
        {q.optional && (
          <button type="button" className="lg-btn" data-variant="ghost" onClick={() => next(true)}>
            {t.skip}
          </button>
        )}
        <button type="submit" className="lg-btn" data-variant="primary">
          {last ? submitLabel ?? t.finish : t.next}
        </button>
      </div>
    </form>
  );
}
