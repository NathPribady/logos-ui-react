import * as React from "react";
import { cx, flag, getElementRef, mergeRefs, toLength, useControllable } from "../utils";
import { useAriaHideOthers, useEscape, useFocusTrap, useScrollLock } from "../hooks";
import { useLocale } from "../locale";
import { Button } from "./Button";
import { IconX } from "./icons";
import { Portal } from "./Portal";

type Trigger = React.ReactElement<Record<string, unknown>>;

/** Give an element the props that make it open a layer, keeping its own handlers and ref. */
export function cloneTrigger(trigger: Trigger, props: Record<string, unknown>, ref?: React.Ref<HTMLElement>): Trigger {
  const own = trigger.props;
  const merged: Record<string, unknown> = { ...props };
  for (const key of Object.keys(props)) {
    const theirs = own[key];
    const ours = props[key];
    if (/^on[A-Z]/.test(key) && typeof theirs === "function" && typeof ours === "function") {
      merged[key] = (e: unknown) => {
        (theirs as (e: unknown) => void)(e);
        (ours as (e: unknown) => void)(e);
      };
    }
  }
  merged.ref = ref ? mergeRefs(ref, getElementRef<HTMLElement>(trigger)) : getElementRef<HTMLElement>(trigger);
  return React.cloneElement(trigger, merged);
}

export interface ModalBaseProps {
  /** Whether it is shown (controlled). */
  open?: boolean;
  /** Shown to begin with. */
  defaultOpen?: boolean;
  /** Called when it opens or closes, whatever the cause. */
  onOpenChange?: (open: boolean) => void;
  /** An element (usually a Button) that opens the layer when clicked. Optional if you control `open` yourself. */
  trigger?: Trigger;
  /** The accessible name, shown as the heading unless `titleHidden`. */
  title: React.ReactNode;
  /** A sentence of context under the title. */
  description?: React.ReactNode;
  /** Keep the title for screen readers only. */
  titleHidden?: boolean;
  /** Actions, right-aligned. Put the main action last. */
  footer?: React.ReactNode;
  /** Allow closing with Escape, the overlay and the close button. Turn off only when a choice is mandatory. */
  dismissible?: boolean;
  /** Element to focus when it opens. Defaults to the first focusable element. */
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  /** Class for the panel. */
  className?: string;
  /** The body. */
  children?: React.ReactNode;
}

/** State and wiring shared by Dialog, Sheet and Drawer. */
export function useModal({ open, defaultOpen = false, onOpenChange, dismissible = true, initialFocusRef }: Pick<ModalBaseProps, "open" | "defaultOpen" | "onOpenChange" | "dismissible" | "initialFocusRef">) {
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  const ref = React.useRef<HTMLDivElement>(null);
  const id = React.useId();
  const close = React.useCallback(() => setOpen(false), [setOpen]);
  useEscape(isOpen && dismissible, close);
  useFocusTrap(isOpen, ref, initialFocusRef);
  useScrollLock(isOpen);
  useAriaHideOthers(isOpen, ref);
  return { isOpen, setOpen, close, ref, id };
}

/** Title, description, body, footer and close button: the inside of every modal layer. */
export function ModalParts({ id, title, description, titleHidden, footer, dismissible, close, children }: { id: string; close: () => void } & Pick<ModalBaseProps, "title" | "description" | "titleHidden" | "footer" | "dismissible" | "children">) {
  const { t } = useLocale();
  return (
    <>
      <div className="lg-dialog__header" data-hidden={flag(titleHidden && !description)}>
        <h2 id={`${id}-title`} className={titleHidden ? "lg-sr-only" : "lg-dialog__title"}>
          {title}
        </h2>
        {description && (
          <p id={`${id}-desc`} className="lg-dialog__description">
            {description}
          </p>
        )}
      </div>
      {children != null && <div className="lg-dialog__body">{children}</div>}
      {footer && <div className="lg-dialog__footer">{footer}</div>}
      {dismissible && (
        <Button variant="ghost" size="icon-sm" className="lg-dialog__close" onClick={close} aria-label={t.close} data-autofocus-skip>
          <IconX />
        </Button>
      )}
    </>
  );
}

export interface DialogProps extends ModalBaseProps {
  /** Use for confirmations that interrupt: announced as an alert dialog. */
  alert?: boolean;
  /** Widest the dialog gets: 400, 480, 640 or 880 px. It always leaves a margin on small screens. */
  size?: "sm" | "md" | "lg" | "xl";
  /** Exact width; overrides `size`. */
  width?: number | string;
  /** Fill the screen on phones, for long forms. */
  fullScreenOnMobile?: boolean;
}

/**
 * A modal window. Focus moves in and is kept inside, the page behind is
 * hidden from assistive technology and cannot scroll, Escape closes it, and
 * focus returns to where it was (WAI-ARIA dialog pattern).
 */
export function Dialog(props: DialogProps) {
  const { trigger, title, description, titleHidden, footer, dismissible = true, alert, size = "md", width, fullScreenOnMobile, className, children } = props;
  const { isOpen, setOpen, close, ref, id } = useModal(props);
  return (
    <>
      {trigger && cloneTrigger(trigger, { "aria-haspopup": "dialog", onClick: () => setOpen(true) })}
      {isOpen && (
        <Portal>
          <div className="lg-overlay" onClick={dismissible ? close : undefined} aria-hidden="true" />
          <div
            ref={ref}
            role={alert ? "alertdialog" : "dialog"}
            aria-modal="true"
            aria-labelledby={`${id}-title`}
            aria-describedby={description ? `${id}-desc` : undefined}
            tabIndex={-1}
            className={cx("lg-dialog", className)}
            data-size={size}
            data-mobile={fullScreenOnMobile ? "full" : undefined}
            style={width ? ({ "--lg-dialog-width": toLength(width) } as React.CSSProperties) : undefined}
          >
            <ModalParts id={id} title={title} description={description} titleHidden={titleHidden} footer={footer} dismissible={dismissible} close={close}>
              {children}
            </ModalParts>
          </div>
        </Portal>
      )}
    </>
  );
}

export interface AlertDialogProps extends Omit<DialogProps, "alert" | "dismissible" | "footer"> {
  /** Name the action: "Delete archive", not "OK". */
  confirmLabel: React.ReactNode;
  /** Text of the button that backs out. */
  cancelLabel: React.ReactNode;
  /** May return a promise; the confirm button shows a spinner until it settles. */
  onConfirm?: () => void | Promise<void>;
  /** For an action that destroys something: the confirm button is red. */
  danger?: boolean;
}

/**
 * Asks for confirmation before something that cannot be undone. Focus starts
 * on Cancel, and the dialog cannot be dismissed by clicking outside.
 */
export function AlertDialog({ confirmLabel, cancelLabel, onConfirm, danger, open, defaultOpen, onOpenChange, ...rest }: AlertDialogProps) {
  const [isOpen, setOpen] = useControllable(open, defaultOpen ?? false, onOpenChange);
  const [busy, setBusy] = React.useState(false);
  const cancelRef = React.useRef<HTMLButtonElement>(null);
  const confirm = async () => {
    try {
      setBusy(true);
      await onConfirm?.();
      setOpen(false);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog
      alert
      size="sm"
      dismissible={false}
      open={isOpen}
      onOpenChange={setOpen}
      initialFocusRef={cancelRef}
      footer={
        <>
          <Button ref={cancelRef} variant="outline" onClick={() => setOpen(false)}>
            {cancelLabel}
          </Button>
          <Button variant={danger ? "danger" : "primary"} loading={busy} onClick={confirm}>
            {confirmLabel}
          </Button>
        </>
      }
      {...rest}
    />
  );
}

export interface SheetProps extends ModalBaseProps {
  /** Edge the panel slides from. */
  side?: "left" | "right" | "top" | "bottom";
  /** Width (left/right) or max height (top/bottom). */
  size?: number | string;
}

/** A modal panel anchored to an edge of the screen: filters, navigation, details. Same behaviour as Dialog. */
export function Sheet(props: SheetProps) {
  const { trigger, title, description, titleHidden, footer, dismissible = true, side = "right", size, className, children } = props;
  const { isOpen, setOpen, close, ref, id } = useModal(props);
  return (
    <>
      {trigger && cloneTrigger(trigger, { "aria-haspopup": "dialog", onClick: () => setOpen(true) })}
      {isOpen && (
        <Portal>
          <div className="lg-overlay" onClick={dismissible ? close : undefined} aria-hidden="true" />
          <div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${id}-title`}
            aria-describedby={description ? `${id}-desc` : undefined}
            tabIndex={-1}
            className={cx("lg-sheet", className)}
            data-side={side}
            style={size ? ({ "--lg-sheet-size": toLength(size) } as React.CSSProperties) : undefined}
          >
            <ModalParts id={id} title={title} description={description} titleHidden={titleHidden} footer={footer} dismissible={dismissible} close={close}>
              {children}
            </ModalParts>
          </div>
        </Portal>
      )}
    </>
  );
}

export interface DrawerProps extends ModalBaseProps {
  /** Max height of the drawer. */
  size?: number | string;
}

/**
 * A bottom sheet for phones: slides up, and can be dragged down by its handle
 * to close. The close button and Escape do the same for people who cannot drag (WCAG 2.5.7).
 */
export function Drawer(props: DrawerProps) {
  const { trigger, title, description, titleHidden, footer, dismissible = true, size, className, children } = props;
  const { isOpen, setOpen, close, ref, id } = useModal(props);
  const drag = React.useRef<{ y: number; t: number } | null>(null);

  const onPointerDown = (e: React.PointerEvent) => {
    if (!dismissible) return;
    drag.current = { y: e.clientY, t: e.timeStamp };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current || !ref.current) return;
    const dy = Math.max(0, e.clientY - drag.current.y);
    ref.current.style.transform = `translateY(${dy}px)`;
    ref.current.style.transition = "none";
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (!drag.current || !ref.current) return;
    const dy = e.clientY - drag.current.y;
    const fast = dy / Math.max(1, e.timeStamp - drag.current.t) > 0.6;
    drag.current = null;
    ref.current.style.transition = "";
    ref.current.style.transform = "";
    if (dy > 120 || (fast && dy > 30)) close();
  };

  return (
    <>
      {trigger && cloneTrigger(trigger, { "aria-haspopup": "dialog", onClick: () => setOpen(true) })}
      {isOpen && (
        <Portal>
          <div className="lg-overlay" onClick={dismissible ? close : undefined} aria-hidden="true" />
          <div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${id}-title`}
            aria-describedby={description ? `${id}-desc` : undefined}
            tabIndex={-1}
            className={cx("lg-sheet lg-drawer", className)}
            data-side="bottom"
            style={size ? ({ "--lg-sheet-size": toLength(size) } as React.CSSProperties) : undefined}
          >
            <div className="lg-drawer__grip" aria-hidden="true" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
              <span />
            </div>
            <ModalParts id={id} title={title} description={description} titleHidden={titleHidden} footer={footer} dismissible={dismissible} close={close}>
              {children}
            </ModalParts>
          </div>
        </Portal>
      )}
    </>
  );
}
