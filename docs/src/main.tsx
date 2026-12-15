import * as React from "react";
import { createRoot } from "react-dom/client";
import { LocaleProvider, ThemeProvider, Toaster } from "@logosid/ui";
import "../../src/styles/index.css";
import "./docs.css";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ThemeProvider>
      <LocaleProvider locale="en-GB">
        <App />
        <Toaster />
      </LocaleProvider>
    </ThemeProvider>
  </React.StrictMode>,
);
