import * as React from "react";
import { hydrateRoot } from "react-dom/client";
import "../../src/styles/index.css";
import "./docs.css";
import { Page } from "./ssr";

// Used by scripts/ssr-check.mjs only: hydrates the server-rendered page and records anything React had to repair.
declare global {
  interface Window {
    __hydration: string[];
    __hydrated?: boolean;
  }
}

window.__hydration = [];
const slug = new URLSearchParams(window.location.search).get("p") ?? "home";
hydrateRoot(document.getElementById("root")!, <Page slug={slug} />, {
  onRecoverableError(error, info) {
    const message = error instanceof Error ? error.message : String(error);
    const where = (info.componentStack ?? "").split("\n").filter(Boolean).slice(0, 4).join(" <");
    window.__hydration.push(`${message} ${where}`);
  },
});
// Two frames and a pause give effects, layout effects and their follow-up renders time to settle.
requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => (window.__hydrated = true), 150)));
