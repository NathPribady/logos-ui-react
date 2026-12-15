import * as React from "react";
import { cx, flag, isBrowser } from "../utils";
import { useCopy, useOverflowing } from "../hooks";
import { useLocale } from "../locale";
import { Button, type ButtonProps } from "./Button";
import { IconCheck, IconCopy, IconLink, IconShare } from "./icons";
import { Menu, MenuItem, MenuSeparator } from "./Menu";
import { Tab, TabList, TabPanel, Tabs } from "./Tabs";

export interface CopyButtonProps extends Omit<ButtonProps, "value"> {
  /** The text to copy, or a function that returns it at click time. */
  value: string | (() => string);
  /** Called after a successful copy. */
  onCopied?: () => void;
}

/**
 * Copies text to the clipboard and confirms it: the icon turns into a check
 * and "Copied" is announced. Without children it is an icon button.
 */
export const CopyButton = /* @__PURE__ */ React.forwardRef<HTMLButtonElement, CopyButtonProps>(function CopyButton(
  { value, onCopied, variant = "ghost", size, children, onClick, ...rest },
  ref,
) {
  const { t } = useLocale();
  const [copied, copy] = useCopy();
  const iconOnly = children == null;
  return (
    <>
      <Button
        ref={ref}
        variant={variant}
        size={size ?? (iconOnly ? "icon-sm" : "sm")}
        aria-label={iconOnly ? t.copy : undefined}
        data-copied={flag(copied)}
        onClick={async (e) => {
          onClick?.(e);
          if (await copy(typeof value === "function" ? value() : value)) onCopied?.();
        }}
        {...rest}
      >
        {copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
        {!iconOnly && (copied ? t.copied : children)}
      </Button>
      <span role="status" className="lg-sr-only">
        {copied ? t.copied : ""}
      </span>
    </>
  );
});

export interface SnippetProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "prefix"> {
  /** The command or value. */
  children: string;
  /** A prompt shown before the text and left out of the copy, e.g. "$". */
  prefix?: string;
}

/** One line to copy: an install command, an embed code, a permalink. */
export function Snippet({ children, prefix, className, ...rest }: SnippetProps) {
  return (
    <div className={cx("lg-snippet", className)} {...rest}>
      {prefix && (
        <span className="lg-snippet__prefix" aria-hidden="true">
          {prefix}
        </span>
      )}
      <code className="lg-snippet__code">{children}</code>
      <CopyButton value={children} />
    </div>
  );
}

/* ---------- A small syntax highlighter ---------- */

type Token = { type?: string; text: string };
type Grammar = [RegExp, string[]];

const SCRIPT: Grammar = [
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|\b(as|async|await|break|case|catch|class|const|continue|default|do|else|enum|export|extends|false|finally|fn|for|from|function|if|impl|import|in|interface|let|match|mod|mut|new|null|of|pub|return|self|static|struct|super|switch|this|throw|trait|true|try|type|typeof|undefined|use|var|void|while|yield)\b|\b(\d[\w.]*)\b|(<\/?[A-Za-z][\w.]*|\/?>)|\b([A-Za-z_$][\w$]*)(?=\s*\()/g,
  ["comment", "string", "keyword", "number", "tag", "fn"],
];
const MARKUP: Grammar = [/(<!--[\s\S]*?-->)|("[^"]*"|'[^']*')|(<\/?[\w-]+|\/?>)|([\w:-]+)(?==)/g, ["comment", "string", "tag", "attr"]];
const STYLE: Grammar = [
  /(\/\*[\s\S]*?\*\/)|("[^"]*"|'[^']*')|(@[\w-]+)|(#[\da-fA-F]{3,8}\b|\b\d[\d.]*(?:px|rem|em|%|ms|s|vh|vw|deg|fr)?)|(--[\w-]+|[\w-]+(?=\s*:[^{}]*?;))/g,
  ["comment", "string", "keyword", "number", "attr"],
];
const SHELL: Grammar = [/(#[^\n]*)|("[^"]*"|'[^']*')|\b(npm|npx|pnpm|yarn|bun|cargo|git|cd|curl|node)\b|(\s--?[\w-]+)/g, ["comment", "string", "keyword", "attr"]];

const GRAMMARS: Record<string, Grammar> = {
  js: SCRIPT, jsx: SCRIPT, ts: SCRIPT, tsx: SCRIPT, json: SCRIPT, rust: SCRIPT, rs: SCRIPT,
  html: MARKUP, xml: MARKUP, svg: MARKUP,
  css: STYLE,
  bash: SHELL, sh: SHELL, shell: SHELL,
};

/** Split source into coloured tokens. Good enough for documentation, not a parser. */
function tokenize(code: string, language?: string): Token[] {
  const grammar = language ? GRAMMARS[language] : undefined;
  if (!grammar) return [{ text: code }];
  const [re, types] = grammar;
  const out: Token[] = [];
  let last = 0;
  re.lastIndex = 0;
  for (let m: RegExpExecArray | null; (m = re.exec(code)); ) {
    if (!m[0]) {
      re.lastIndex++;
      continue;
    }
    if (m.index > last) out.push({ text: code.slice(last, m.index) });
    const group = m.findIndex((v, i) => i > 0 && v !== undefined);
    out.push({ type: types[group - 1], text: m[0] });
    last = m.index + m[0].length;
  }
  if (last < code.length) out.push({ text: code.slice(last) });
  return out;
}

function toLines(tokens: Token[]): Token[][] {
  const lines: Token[][] = [[]];
  for (const tok of tokens)
    tok.text.split("\n").forEach((part, i) => {
      if (i) lines.push([]);
      if (part) lines[lines.length - 1]!.push({ type: tok.type, text: part });
    });
  return lines;
}

export interface CodeBlockProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** The source text. */
  code: string;
  /** Turns on syntax colours: ts, tsx, js, jsx, json, rust, html, css or bash. */
  language?: string;
  /** A file name or caption shown above the code. */
  title?: React.ReactNode;
  /** Number the lines. */
  showLineNumbers?: boolean;
  /** Lines to emphasise, counted from 1. */
  highlightLines?: number[];
  /** Show a copy button (default). */
  copyable?: boolean;
  /** Wrap long lines instead of scrolling sideways. */
  wrap?: boolean;
  /** Scroll vertically beyond this height. */
  maxHeight?: number | string;
}

/**
 * A block of source code with optional syntax colours, line numbers and a copy
 * button. The built-in highlighter weighs under 1 kB; when the code scrolls,
 * the block becomes focusable so it can be scrolled from the keyboard.
 */
export function CodeBlock({ code, language, title, showLineNumbers, highlightLines, copyable = true, wrap, maxHeight, className, ...rest }: CodeBlockProps) {
  const source = code.replace(/\n$/, "");
  const lines = React.useMemo(() => toLines(tokenize(source, language)), [source, language]);
  const pre = React.useRef<HTMLPreElement>(null);
  const scrolls = useOverflowing(pre, [source, wrap, maxHeight]);
  const label = typeof title === "string" ? title : language;
  return (
    <figure className={cx("lg-codeblock", className)} data-numbers={flag(showLineNumbers)} data-wrap={flag(wrap)} data-titled={flag(title)} {...rest}>
      {title && <figcaption className="lg-codeblock__title">{title}</figcaption>}
      {copyable && <CopyButton value={source} className="lg-codeblock__copy" />}
      <pre ref={pre} className="lg-codeblock__pre" style={maxHeight ? { maxHeight } : undefined} tabIndex={scrolls ? 0 : undefined} role={scrolls ? "group" : undefined} aria-label={scrolls ? label ?? "Code" : undefined}>
        <code>
          {lines.map((line, i) => (
            <span key={i} className="lg-codeblock__line" data-highlight={flag(highlightLines?.includes(i + 1))}>
              {line.map((tok, j) =>
                tok.type ? (
                  <span key={j} className={`lg-tok-${tok.type}`}>
                    {tok.text}
                  </span>
                ) : (
                  tok.text
                ),
              )}
              {"\n"}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}

export interface CitationProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Heading of the box, e.g. "Cite this page". */
  title: React.ReactNode;
  /** One entry per style. With several, people switch between them with tabs. */
  formats: Array<{ label: string; text: string }>;
  /** Heading level of the title, to fit the page outline. */
  titleLevel?: 2 | 3 | 4;
}

/** A ready-to-copy citation in one or more styles (APA, Chicago, BibTeX…). */
export function Citation({ title, formats, titleLevel = 3, className, ...rest }: CitationProps) {
  const { t } = useLocale();
  const Title = `h${titleLevel}` as "h3";
  const [active, setActive] = React.useState(formats[0]?.label ?? "");
  const current = formats.find((f) => f.label === active) ?? formats[0];
  const body = (f: { label: string; text: string }) => (
    <p className="lg-cite__text" data-mono={flag(/^\s*@\w+\{/.test(f.text))}>
      {f.text}
    </p>
  );
  return (
    <div className={cx("lg-cite", className)} {...rest}>
      <div className="lg-cite__head">
        <Title className="lg-cite__title">{title}</Title>
        {current && (
          <CopyButton value={current.text} variant="outline">
            {t.copy}
          </CopyButton>
        )}
      </div>
      {formats.length > 1 ? (
        <Tabs value={active} onValueChange={setActive}>
          <TabList label={typeof title === "string" ? title : "Citation"}>
            {formats.map((f) => (
              <Tab key={f.label} value={f.label}>
                {f.label}
              </Tab>
            ))}
          </TabList>
          {formats.map((f) => (
            <TabPanel key={f.label} value={f.label}>
              {body(f)}
            </TabPanel>
          ))}
        </Tabs>
      ) : (
        current && body(current)
      )}
    </div>
  );
}

export type ShareChannel = "copy" | "native" | "whatsapp" | "x" | "facebook" | "telegram" | "linkedin" | "email";

export interface ShareButtonProps extends Omit<ButtonProps, "title"> {
  /** The address to share. Defaults to the current page. */
  url?: string;
  /** A title or short message sent along with the link. */
  title?: string;
  /** Which destinations to offer, in order. `native` opens the device's share sheet where there is one. */
  channels?: ShareChannel[];
  /** Side of the button the menu opens on. */
  side?: "top" | "bottom";
  /** How the menu lines up with the button. */
  align?: "start" | "center" | "end";
}

const NAMES: Record<Exclude<ShareChannel, "copy" | "native">, string> = { whatsapp: "WhatsApp", x: "X", facebook: "Facebook", telegram: "Telegram", linkedin: "LinkedIn", email: "Email" };

function shareHref(channel: keyof typeof NAMES, url: string, title: string) {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  switch (channel) {
    case "whatsapp":
      return `https://wa.me/?text=${title ? `${t}%20` : ""}${u}`;
    case "x":
      return `https://x.com/intent/post?url=${u}${title ? `&text=${t}` : ""}`;
    case "facebook":
      return `https://www.facebook.com/sharer/sharer.php?u=${u}`;
    case "telegram":
      return `https://t.me/share/url?url=${u}${title ? `&text=${t}` : ""}`;
    case "linkedin":
      return `https://www.linkedin.com/sharing/share-offsite/?url=${u}`;
    default:
      return `mailto:?subject=${t}&body=${u}`;
  }
}

/**
 * A share menu: copy the link, open the device's share sheet, or post to a
 * network. Share links are plain URLs, so no third-party script is loaded.
 */
export const ShareButton = /* @__PURE__ */ React.forwardRef<HTMLButtonElement, ShareButtonProps>(function ShareButton(
  { url, title = "", channels = ["copy", "native", "whatsapp", "x", "facebook", "telegram", "email"], side = "bottom", align = "end", variant = "outline", children, ...rest },
  ref,
) {
  const { t } = useLocale();
  const [copied, copy] = useCopy();
  const [open, setOpen] = React.useState(false);
  const href = () => url ?? (isBrowser ? window.location.href : "");
  const canShare = isBrowser && typeof navigator.share === "function";
  const links = channels.filter((c): c is keyof typeof NAMES => c !== "copy" && c !== "native");
  return (
    <>
      <Menu
        open={open}
        onOpenChange={setOpen}
        side={side}
        align={align}
        label={t.share}
        trigger={
          <Button ref={ref} variant={variant} {...rest}>
            <IconShare size={16} />
            {children ?? t.share}
          </Button>
        }
      >
        {channels.includes("copy") && (
          <MenuItem icon={copied ? <IconCheck size={16} /> : <IconLink size={16} />} onSelect={() => void copy(href())}>
            {t.copyLink}
          </MenuItem>
        )}
        {channels.includes("native") && canShare && (
          <MenuItem icon={<IconShare size={16} />} onSelect={() => void navigator.share({ url: href(), title }).catch(() => {})}>
            {t.more}…
          </MenuItem>
        )}
        {links.length > 0 && (channels.includes("copy") || (channels.includes("native") && canShare)) && <MenuSeparator />}
        {open &&
          links.map((c) => (
            <MenuItem key={c} href={shareHref(c, href(), title)} target={c === "email" ? undefined : "_blank"}>
              {NAMES[c]}
            </MenuItem>
          ))}
      </Menu>
      <span role="status" className="lg-sr-only">
        {copied ? t.linkCopied : ""}
      </span>
    </>
  );
});
