import * as React from "react";
import { cx, flag, mergeRefs, useControllable, useIsoLayoutEffect } from "../utils";
import { useLocale } from "../locale";
import { IconArrowDown, IconArrowUp, IconFile, IconImage, IconMusic, IconX } from "./icons";

type Sender = "me" | "them";
const SenderContext = /* @__PURE__ */ React.createContext<Sender | null>(null);

export interface MessageListProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Names the conversation for screen readers, e.g. "Conversation with the reading room". */
  label: string;
  /** Keep the newest message in view as messages arrive or grow, unless the reader has scrolled up. */
  follow?: boolean;
  /** Open at the newest message or at the first one. */
  start?: "bottom" | "top";
  /** A reply is still being written. Screen readers then wait and announce it once, when it is complete. */
  busy?: boolean;
}

/**
 * The scrolling transcript of a conversation or comment thread. It opens at
 * the newest message, follows new ones while you are at the end, and leaves
 * you where you are once you scroll up, with a button to jump back. Give it a
 * height (or put it in a flex column) and fill it with <Message> and <Marker>.
 */
export function MessageList({ label, follow = true, start = "bottom", busy, className, children, ...rest }: MessageListProps) {
  const { t } = useLocale();
  const viewport = React.useRef<HTMLDivElement>(null);
  const content = React.useRef<HTMLDivElement>(null);
  const atEnd = React.useRef(start === "bottom");
  const [away, setAway] = React.useState(false);

  const toEnd = React.useCallback((smooth = false) => {
    const el = viewport.current;
    if (!el) return;
    const calm = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (typeof el.scrollTo === "function") el.scrollTo({ top: el.scrollHeight, behavior: smooth && !calm ? "smooth" : "auto" });
    else el.scrollTop = el.scrollHeight;
  }, []);

  useIsoLayoutEffect(() => {
    if (start === "bottom") toEnd();
  }, [start, toEnd]);

  // New or growing content keeps the end in view, but only while the reader is already there.
  React.useEffect(() => {
    if (!follow || !content.current || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => atEnd.current && toEnd());
    observer.observe(content.current);
    return () => observer.disconnect();
  }, [follow, toEnd]);

  const onScroll = () => {
    const el = viewport.current!;
    atEnd.current = el.scrollHeight - el.scrollTop - el.clientHeight < 32;
    setAway(!atEnd.current);
  };

  return (
    <div className={cx("lg-chat", className)} {...rest}>
      <div ref={viewport} className="lg-chat__viewport" role="log" aria-label={label} aria-busy={busy || undefined} tabIndex={0} onScroll={onScroll}>
        <div ref={content} className="lg-chat__content">
          {children}
        </div>
      </div>
      <button type="button" className="lg-chat__jump" data-visible={flag(away)} onClick={() => toEnd(true)}>
        <IconArrowDown size={16} />
        {t.jumpToLatest}
      </button>
    </div>
  );
}

export interface MessageProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Whose message it is. Yours sit on the other side and use the primary colour. */
  from?: Sender;
  /** The sender's name. Screen readers hear "You" for your own messages when you leave it out. */
  name?: React.ReactNode;
  /** An <Avatar>, shown beside the message. */
  avatar?: React.ReactNode;
  /** When it was sent, already formatted. */
  time?: React.ReactNode;
  /** A short note under the message: "Sent", "Seen", "Could not send". */
  status?: React.ReactNode;
  /** Small buttons under the message, such as copy or retry. */
  actions?: React.ReactNode;
}

/** One message in a conversation or comment thread. Put <Bubble>, <Attachment> or any content inside. */
export function Message({ from = "them", name, avatar, time, status, actions, className, children, ...rest }: MessageProps) {
  const { t } = useLocale();
  return (
    <SenderContext.Provider value={from}>
      <div className={cx("lg-msg", className)} data-from={from} {...rest}>
        {avatar && <div className="lg-msg__avatar">{avatar}</div>}
        <div className="lg-msg__body">
          {from === "me" && !name && <span className="lg-sr-only">{t.you}</span>}
          {(name || time) && (
            <div className="lg-msg__meta">
              {name && <span className="lg-msg__name">{name}</span>}
              {time && <span className="lg-msg__time">{time}</span>}
            </div>
          )}
          <div className="lg-msg__content">{children}</div>
          {(status || actions) && (
            <div className="lg-msg__foot">
              {status && <span className="lg-msg__status">{status}</span>}
              {actions}
            </div>
          )}
        </div>
      </div>
    </SenderContext.Provider>
  );
}

export interface BubbleProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Defaults to primary for your own messages and neutral for everyone else's. */
  tone?: "primary" | "neutral";
  /** Three moving dots in place of the content: someone is typing, or a reply has not started. */
  pending?: boolean;
  /** What screen readers hear while pending, e.g. "Sari is typing". */
  pendingLabel?: string;
}

/** The rounded box around a message's text. Long words and links wrap inside it. */
export function Bubble({ tone, pending, pendingLabel, className, children, ...rest }: BubbleProps) {
  const { t } = useLocale();
  const sender = React.useContext(SenderContext);
  return (
    <div className={cx("lg-bubble", className)} data-tone={tone ?? (sender === "me" ? "primary" : "neutral")} {...rest}>
      {pending ? (
        <span className="lg-bubble__dots" role="status" aria-label={pendingLabel ?? t.loading}>
          <span />
          <span />
          <span />
        </span>
      ) : (
        children
      )}
    </div>
  );
}

export interface AttachmentProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** The file name. */
  name: string;
  /** Type and size, e.g. "PDF, 2.4 MB". */
  meta?: React.ReactNode;
  /** Picks the icon. */
  kind?: "file" | "image" | "audio";
  /** A small preview image in place of the icon. */
  thumbnail?: string;
  /** Makes the whole tile a link that opens the file. */
  href?: string;
  /** With `href`: download the file instead of opening it. */
  download?: boolean | string;
  /** Upload progress from 0 to 100. */
  progress?: number;
  /** Shows a remove button, for files that are not sent yet. */
  onRemove?: () => void;
}

/** A file in a message or waiting in the composer: icon or thumbnail, name, details, and an optional link or remove button. */
export function Attachment({ name, meta, kind = "file", thumbnail, href, download, progress, onRemove, className, ...rest }: AttachmentProps) {
  const { t } = useLocale();
  const Icon = kind === "image" ? IconImage : kind === "audio" ? IconMusic : IconFile;
  return (
    <div className={cx("lg-attachment", className)} data-kind={kind} {...rest}>
      <span className="lg-attachment__icon">{thumbnail ? <img src={thumbnail} alt="" /> : <Icon size={20} />}</span>
      <span className="lg-attachment__text">
        {href ? (
          <a className="lg-attachment__name" href={href} download={download}>
            {name}
          </a>
        ) : (
          <span className="lg-attachment__name">{name}</span>
        )}
        {meta && <span className="lg-attachment__meta">{meta}</span>}
      </span>
      {onRemove && (
        <button type="button" className="lg-attachment__remove" aria-label={t.removeFile(name)} onClick={onRemove}>
          <IconX size={14} />
        </button>
      )}
      {progress != null && (
        <span className="lg-attachment__progress" role="progressbar" aria-label={name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
          <span style={{ width: `${Math.min(100, Math.max(0, progress))}%` }} />
        </span>
      )}
    </div>
  );
}

export interface MarkerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** `separator` draws a rule on both sides, for dates and "New messages". `note` is a plain centred line, for events such as "Sari joined". */
  variant?: "separator" | "note";
  /** `primary` draws the eye, e.g. for "New messages". */
  tone?: "neutral" | "primary";
}

/** A line between messages that is not a message: a date, "New messages", or something that happened. */
export function Marker({ variant = "separator", tone = "neutral", className, ...rest }: MarkerProps) {
  return <div className={cx("lg-marker", className)} data-variant={variant} data-tone={tone} {...rest} />;
}

export interface MessageInputProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "defaultValue" | "onChange" | "onSubmit"> {
  /** Names the field for screen readers, e.g. "Message to the reading room". */
  label: string;
  /** The text in the field (controlled). */
  value?: string;
  /** Text to begin with. */
  defaultValue?: string;
  /** Called with the text as it changes. */
  onValueChange?: (value: string) => void;
  /** Called with the trimmed text when the person sends. The field is cleared afterwards. */
  onSubmit?: (value: string) => void;
  /** Sending is under way, or the other side is still answering: the send button becomes a stop button. */
  busy?: boolean;
  /** Called when the stop button is pressed while `busy`. */
  onStop?: () => void;
  /** Rows the field may grow to before it scrolls. */
  maxRows?: number;
  /** Shown above the field: <Attachment> tiles waiting to be sent. */
  attachments?: React.ReactNode;
  /** Controls at the start of the bottom row, such as an attach button. */
  tools?: React.ReactNode;
  /** A line of help under the field. */
  hint?: React.ReactNode;
}

/**
 * The field you write a message in. It grows with the text, Enter sends and
 * Shift+Enter starts a new line (on touch keyboards Enter always starts a new
 * line and the button sends), and it never sends while an input method is
 * still composing a character.
 */
export const MessageInput = /* @__PURE__ */ React.forwardRef<HTMLTextAreaElement, MessageInputProps>(function MessageInput(
  { label, value: valueProp, defaultValue = "", onValueChange, onSubmit, busy, onStop, maxRows = 8, attachments, tools, hint, className, disabled, onKeyDown, ...rest },
  ref,
) {
  const { t } = useLocale();
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const field = React.useRef<HTMLTextAreaElement>(null);
  const hintId = React.useId();
  const empty = value.trim() === "";

  // Grow with the text, up to maxRows.
  useIsoLayoutEffect(() => {
    const el = field.current;
    if (!el) return;
    el.style.height = "auto";
    const style = window.getComputedStyle(el);
    const line = parseFloat(style.lineHeight) || 21;
    const pad = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) || 0;
    el.style.height = `${Math.min(el.scrollHeight, line * maxRows + pad)}px`;
  }, [value, maxRows]);

  const send = () => {
    if (empty || busy || disabled) return;
    onSubmit?.(value.trim());
    setValue("");
    field.current?.focus();
  };

  return (
    <form
      className={cx("lg-compose", className)}
      data-disabled={flag(disabled)}
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
    >
      {attachments && <div className="lg-compose__attachments">{attachments}</div>}
      <textarea
        ref={mergeRefs(field, ref)}
        className="lg-compose__input"
        rows={1}
        aria-label={label}
        aria-describedby={hint ? hintId : undefined}
        enterKeyHint="enter"
        disabled={disabled}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.defaultPrevented || e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
          // A touch keyboard has no Shift+Enter, so Enter stays a new line there and the button sends.
          if (typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches) return;
          e.preventDefault();
          send();
        }}
        {...rest}
      />
      <div className="lg-compose__bar">
        <div className="lg-compose__tools">{tools}</div>
        {busy ? (
          <button type="button" className="lg-btn lg-compose__send" data-variant="secondary" data-size="icon" aria-label={t.stop} onClick={onStop}>
            <span className="lg-compose__stop" />
          </button>
        ) : (
          <button type="submit" className="lg-btn lg-compose__send" data-variant="primary" data-size="icon" aria-label={t.send} disabled={empty || disabled}>
            <IconArrowUp size={18} />
          </button>
        )}
      </div>
      {hint && (
        <p id={hintId} className="lg-compose__hint">
          {hint}
        </p>
      )}
    </form>
  );
});
