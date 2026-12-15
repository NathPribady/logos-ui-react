import * as React from "react";
import { cx } from "../utils";
import { useLocale } from "../locale";
import { IconAlert, IconCircleCheck, IconCircleX, IconInfo, IconX } from "./icons";

export type Tone = "info" | "success" | "warning" | "danger" | "primary" | "neutral";

const icons: Record<Tone, (p: { size?: number }) => React.ReactElement> = {
  info: IconInfo,
  success: IconCircleCheck,
  warning: IconAlert,
  danger: IconCircleX,
  primary: IconInfo,
  neutral: IconInfo,
};

export interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Colour and icon for the kind of message. `danger` and `warning` are announced at once; the others wait their turn. */
  variant?: Tone;
  /** A short heading above the message. */
  title?: React.ReactNode;
  /** Replace the default icon, or pass false for none. */
  icon?: React.ReactNode | false;
  /** Adds a dismiss button. */
  onClose?: () => void;
  /** Buttons or links related to the message. */
  actions?: React.ReactNode;
}

/**
 * A message about the state of the page or a task: saved, failed, needs
 * attention. Announced to screen readers when it appears. For editorial
 * asides that are part of the content, use <Callout>.
 */
export function Alert({ variant = "info", title, icon, onClose, actions, className, children, ...rest }: AlertProps) {
  const { t } = useLocale();
  const Icon = icons[variant];
  return (
    <div role={variant === "danger" || variant === "warning" ? "alert" : "status"} className={cx("lg-alert", className)} data-variant={variant} {...rest}>
      {icon !== false && <span className="lg-alert__icon">{icon ?? <Icon size={20} />}</span>}
      <div className="lg-alert__body">
        {title && <p className="lg-alert__title">{title}</p>}
        {children && <div className="lg-alert__desc">{children}</div>}
        {actions && <div className="lg-alert__actions">{actions}</div>}
      </div>
      {onClose && (
        <button type="button" className="lg-btn lg-alert__close" data-variant="ghost" data-size="icon-sm" onClick={onClose} aria-label={t.dismiss}>
          <IconX />
        </button>
      )}
    </div>
  );
}

export interface CalloutProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Colour and icon for the kind of note. */
  tone?: Tone;
  /** A heading for the note. */
  title?: React.ReactNode;
  /** Replaces the default icon. */
  icon?: React.ReactNode;
}

/**
 * An aside within the content: a caveat, a disputed point, a note on method.
 * Static, so it is not announced as an alert; it is an <aside> with a heading.
 */
export function Callout({ tone = "neutral", title, icon, className, children, ...rest }: CalloutProps) {
  return (
    <aside className={cx("lg-callout", className)} data-tone={tone} {...rest}>
      {icon && <span className="lg-callout__icon">{icon}</span>}
      <div className="lg-callout__body">
        {title && <p className="lg-callout__title">{title}</p>}
        {children}
      </div>
    </aside>
  );
}

export interface BannerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** `primary` is the solid brand colour, `neutral` the dark inverse of the page, `soft` a pink wash. */
  tone?: "primary" | "neutral" | "soft";
  /** A link or button shown after the message. */
  action?: React.ReactNode;
  /** Show a dismiss button. */
  dismissible?: boolean;
  /** Remember the dismissal in this browser under this key. */
  storageKey?: string;
  /** Called when the banner is dismissed. */
  onDismiss?: () => void;
}

/** A page-wide announcement bar: a new feature, an event, a funding appeal. */
export function Banner({ tone = "primary", action, dismissible, storageKey, onDismiss, className, children, ...rest }: BannerProps) {
  const { t } = useLocale();
  const [hidden, setHidden] = React.useState(false);
  React.useEffect(() => {
    if (!storageKey) return;
    try {
      if (window.localStorage.getItem(storageKey) === "1") setHidden(true);
    } catch {
      /* storage unavailable: show the banner */
    }
  }, [storageKey]);
  if (hidden) return null;
  const dismiss = () => {
    setHidden(true);
    if (storageKey) {
      try {
        window.localStorage.setItem(storageKey, "1");
      } catch {
        /* ignore */
      }
    }
    onDismiss?.();
  };
  return (
    <div role="region" aria-label={t.announcement} className={cx("lg-banner", className)} data-tone={tone} {...rest}>
      <div className="lg-banner__inner">
        <div className="lg-banner__text">{children}</div>
        {action && <div className="lg-banner__action">{action}</div>}
      </div>
      {dismissible && (
        <button type="button" className="lg-banner__close" onClick={dismiss} aria-label={t.dismiss}>
          <IconX />
        </button>
      )}
    </div>
  );
}
