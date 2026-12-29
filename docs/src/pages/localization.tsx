import * as React from "react";
import { Code, CodeBlock, DatePicker, Field, FileUpload, LocaleProvider, Pagination, SegmentedControl, messagesEn, messagesId } from "@logosid/ui";
import { Col, definePage } from "../lib/page";

export function SwitchLanguage() {
  const [lang, setLang] = React.useState("id");
  const [page, setPage] = React.useState(3);
  return (
    <Col max={460}>
      <SegmentedControl
        label="Language"
        value={lang}
        onValueChange={setLang}
        options={[
          { value: "en", label: "English" },
          { value: "id", label: "Bahasa Indonesia" },
        ]}
      />
      <LocaleProvider locale={lang === "id" ? "id-ID" : "en-GB"} messages={lang === "id" ? messagesId : messagesEn}>
        <Field label={lang === "id" ? "Tanggal kunjungan" : "Date of visit"}>
          <DatePicker defaultValue={new Date(2026, 7, 17)} />
        </Field>
        <FileUpload aria-label={lang === "id" ? "Unggah berkas" : "Upload files"} multiple />
        <Pagination page={page} pageCount={12} onPageChange={setPage} />
      </LocaleProvider>
    </Col>
  );
}

function Guide() {
  return (
    <div className="docs-guide">
      <h2 id="provider">LocaleProvider</h2>
      <p>
        Components contain some words of their own: “Close”, “Next month”, “No results”, validation messages. They are English by default. Wrap your app in <Code>LocaleProvider</Code> to replace them; a complete Indonesian set ships with the package.
      </p>
      <CodeBlock
        language="tsx"
        code={`import { LocaleProvider, messagesId } from "@logosid/ui";

<LocaleProvider locale="id-ID" messages={messagesId}>
  <App />
</LocaleProvider>`}
      />
      <p>
        <Code>locale</Code> is a BCP 47 tag. It decides how dates and numbers are written, which day starts the week, and the order of day, month and year when a date is typed. <Code>messages</Code> may be partial: anything you leave out stays in English, so you can also use it to reword a single label.
      </p>
      <CodeBlock language="tsx" code={`<LocaleProvider messages={{ noResults: "Nothing found in this collection" }}>`} />
      <p>
        Without a provider, dates and numbers are written as <Code>en</Code>. The library does not guess from the browser's language: a server cannot know it, and the page it sends would differ from the one the browser renders. Pass <Code>locale</Code> yourself, from the route, the account or the <Code>Accept-Language</Code> header.
      </p>
      <p>
        Text you pass in yourself (labels, titles, options) is yours to translate; the library never translates content.
      </p>
    </div>
  );
}

export default definePage({
  title: "Localization",
  summary: "Every built-in label, announcement and date format can follow your language.",
  imports: ["LocaleProvider", "messagesId", "useLocale"],
  Body: Guide,
  demos: [{ id: "SwitchLanguage", title: "English and Indonesian", description: "The date format, month names, upload prompt and pagination labels all change with the provider.", render: SwitchLanguage }],
});
