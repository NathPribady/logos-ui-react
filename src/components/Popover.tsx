import * as React from "react";
import { cx, useControllable } from "../utils";
import { useClickOutside, useEscape, useFocusTrap, usePosition, type Align, type Side } from "../hooks";
import { useLocale } from "../locale";
import { cloneTrigger } from "./Dialog";
import { IconInfo } from "./icons";
import { Portal } from "./Portal";

type Trigger = React.ReactElement<Record<string, unknown>>;

export interface PopoverProps {
  /** Whether the popover is shown (controlled). */
  open?: boolean;
  /** Shown to begin with. */
  defaultOpen?: boolean;
  /** Called when the popover opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** The element that toggles the popover; usually a Button. */
  trigger: Trigger;
  /** Side of the trigger the popover opens on. It flips when there is no room. */
  side?: Side;
  /** How the popover lines up with the trigger. */
  align?: Align;
  /** Names the popover for assistive technology. */
  label: string;
  /** Match the trigger's width. */
  matchWidth?: boolean;
  /** Class for the popover panel. */
  className?: string;
  /** The popover's content. */
  children: React.ReactNode;
}

/**
 * A small floating panel tied to a button: filters, a short form, extra
 * options. Focus moves in on open and returns to the button on close; Escape
 * and clicking outside close it.
 */
export function Popover({ open, defaultOpen = false, onOpenChange, trigger, side = "bottom", align = "start", label, matchWidth, className, children }: PopoverProps) {
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  const anchor = React.useRef<HTMLElement>(null);
  const panel = React.useRef<HTMLDivElement>(null);
  const id = React.useId();
  const close = React.useCallback(() => setOpen(false), [setOpen]);
  const { style } = usePosition(isOpen, anchor, panel, { side, align, matchWidth });
  useEscape(isOpen, close);
  useClickOutside(isOpen, [anchor, panel], close);
  useFocusTrap(isOpen, panel);
  return (
    <>
      {cloneTrigger(trigger, { "aria-haspopup": "dialog", "aria-expanded": isOpen, "aria-controls": isOpen ? id : undefined, onClick: () => setOpen(!isOpen) }, anchor)}
      {isOpen && (
        <Portal>
          <div ref={panel} id={id} role="dialog" aria-label={label} tabIndex={-1} className={cx("lg-popover", className)} style={style}>
            {children}
          </div>
        </Portal>
      )}
    </>
  );
}

export interface InfoTipProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** The explanation. Keep it to a sentence or two of plain text. */
  children: React.ReactNode;
  /** Accessible name of the button. Defaults to "More information". */
  label?: string;
  /** Side of the button the explanation opens on. It flips when there is no room. */
  side?: Side;
}

/**
 * The ⓘ button beside a figure or label that explains it. Unlike a tooltip it
 * opens on click or Enter, so it works on touch screens, and its text is
 * announced when it opens.
 */
export function InfoTip({ children, label, side = "top", className, ...rest }: InfoTipProps) {
  const { t } = useLocale();
  const [open, setOpen] = React.useState(false);
  // The live region is created on first focus or hover, so it already exists when a click fills it.
  const [mounted, setMounted] = React.useState(false);
  const anchor = React.useRef<HTMLButtonElement>(null);
  const tip = React.useRef<HTMLDivElement>(null);
  const { style } = usePosition(open, anchor, tip, { side, align: "center" });
  const close = React.useCallback(() => setOpen(false), []);
  const mount = () => setMounted(true);
  useEscape(open, close);
  useClickOutside(open, [anchor, tip], close);
  return (
    <>
      <button
        ref={anchor}
        type="button"
        className={cx("lg-infotip", className)}
        aria-label={label ?? t.moreInfo}
        aria-expanded={open}
        onFocus={mount}
        onPointerEnter={mount}
        onClick={() => {
          mount();
          setOpen((o) => !o);
        }}
        onBlur={close}
        {...rest}
      >
        <IconInfo size={16} />
      </button>
      {mounted && (
        <Portal>
          <div ref={tip} role="status" className={open ? "lg-popover lg-infotip__panel" : "lg-sr-only"} style={open ? style : undefined}>
            {open ? children : null}
          </div>
        </Portal>
      )}
    </>
  );
}

export interface HoverCardProps {
  /** The element being previewed, typically a link. */
  children: Trigger;
  /** The preview. It supplements the link's destination and must not be the only way to reach anything. */
  content: React.ReactNode;
  /** Side of the element the card opens on. It flips when there is no room. */
  side?: Side;
  /** How the card lines up with the element. */
  align?: Align;
  /** Milliseconds the pointer must rest on the element before the card opens. */
  openDelay?: number;
  /** Milliseconds the card stays after the pointer leaves, so it can be reached. */
  closeDelay?: number;
  /** Class for the card. */
  className?: string;
}

/**
 * A preview card shown when a link is hovered or focused: a person, a
 * document, a place. It is not announced, so everything in it must also be
 * available at the link's destination.
 */
export function HoverCard({ children, content, side = "bottom", align = "start", openDelay = 400, closeDelay = 150, className }: HoverCardProps) {
  const [open, setOpen] = React.useState(false);
  const anchor = React.useRef<HTMLElement>(null);
  const card = React.useRef<HTMLDivElement>(null);
  const timer = React.useRef(0);
  const { style } = usePosition(open, anchor, card, { side, align });
  const schedule = (next: boolean) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(next), next ? openDelay : closeDelay);
  };
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  useEscape(open, () => setOpen(false));
  return (
    <>
      {cloneTrigger(children, { onMouseEnter: () => schedule(true), onMouseLeave: () => schedule(false), onFocus: () => schedule(true), onBlur: () => schedule(false) }, anchor)}
      {open && (
        <Portal>
          <div ref={card} className={cx("lg-popover lg-hovercard", className)} style={style} onMouseEnter={() => schedule(true)} onMouseLeave={() => schedule(false)}>
            {content}
          </div>
        </Portal>
      )}
    </>
  );
}

export interface TooltipProps {
  /** A short text label. For anything longer or interactive, use Popover or InfoTip. */
  content: React.ReactNode;
  /** The element being described. Must be focusable. */
  children: Trigger;
  /** Side of the element the tooltip opens on. It flips when there is no room. */
  side?: Side;
  /** Delay before showing on hover, in ms. */
  openDelay?: number;
}

/**
 * A hint shown on hover and on keyboard focus. It can be dismissed with
 * Escape, stays while the pointer is over it, and is linked to its element
 * with aria-describedby (WCAG 1.4.13).
 */
export function Tooltip({ content, children, side = "top", openDelay = 300 }: TooltipProps) {
  const [open, setOpen] = React.useState(false);
  const anchor = React.useRef<HTMLElement>(null);
  const tip = React.useRef<HTMLDivElement>(null);
  const timer = React.useRef(0);
  const id = React.useId();
  const { style } = usePosition(open, anchor, tip, { side, align: "center" });
  const show = (wait: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(true), wait);
  };
  const hide = (wait = 0) => {
    window.clearTimeout(timer.current);
    if (wait) timer.current = window.setTimeout(() => setOpen(false), wait);
    else setOpen(false);
  };
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  useEscape(open, () => hide());
  return (
    <>
      {cloneTrigger(children, { "aria-describedby": open ? id : (children.props["aria-describedby"] as string | undefined), onMouseEnter: () => show(openDelay), onMouseLeave: () => hide(80), onFocus: () => show(0), onBlur: () => hide() }, anchor)}
      {open && (
        <Portal>
          <div ref={tip} id={id} role="tooltip" className="lg-tooltip" style={style} onMouseEnter={() => show(0)} onMouseLeave={() => hide(80)}>
            {content}
          </div>
        </Portal>
      )}
    </>
  );
}
