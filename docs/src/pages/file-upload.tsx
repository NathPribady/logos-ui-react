import * as React from "react";
import { Field, FileUpload } from "@logosid/ui";
import { Col, definePage } from "../lib/page";

export function Basic() {
  const [files, setFiles] = React.useState<File[]>([]);
  return (
    <Col max={460}>
      <Field label="Scans of the document">
        <FileUpload multiple accept="image/*,.pdf" maxSize={10 * 1024 * 1024} maxFiles={5} files={files} onFilesChange={setFiles} hint="Images or PDF, up to 10 MB each, five files at most." />
      </Field>
    </Col>
  );
}

export default definePage({
  title: "File upload",
  summary: "A drop zone built around a real file input. Chosen files are listed with their size and can be removed; rejected files are explained.",
  components: ["FileUpload"],
  demos: [{ id: "Basic", title: "Drop zone", description: "Drop files on it, or activate it to open the file dialog. Try a file that is not an image or PDF.", render: Basic }],
  a11y: [
    "Dragging is never required: the zone is a label for a focusable file input, so Enter or Space opens the normal file dialog.",
    "Type and size problems are announced as an alert and name the file.",
    "Each remove button names its file.",
  ],
});
