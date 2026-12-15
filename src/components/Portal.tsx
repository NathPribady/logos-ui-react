import * as React from "react";
import { createPortal } from "react-dom";

export interface PortalProps {
  /** What to render in the layer. */
  children: React.ReactNode;
  /** Where to render. Defaults to document.body. */
  container?: Element | null;
}

const never = () => () => {};
const yes = () => true;
const no = () => false;

/**
 * Renders children at the end of <body>, inside a wrapper that carries the
 * library's base typography, so floating layers look right wherever the
 * triggering component lives.
 *
 * A server renders nothing for a portal, so nothing is rendered while a
 * server-rendered page hydrates either; the content appears right after.
 */
export function Portal({ children, container }: PortalProps) {
  const ready = React.useSyncExternalStore(never, yes, no);
  if (!ready) return null;
  return createPortal(<div className="lg-root lg-portal">{children}</div>, container ?? document.body);
}
