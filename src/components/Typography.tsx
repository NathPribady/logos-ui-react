import * as React from "react";
import { cx, flag } from "../utils";
import { useLocale } from "../locale";

export interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  /** Semantic level: h1–h6. Pick it for document structure, not for looks. */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Visual size, independent of the level. Defaults follow the level. */
  size?: "display" | "xl" | "lg" | "md" | "sm" | "xs";
  /** Brand pink, as on hero titles. */
  accent?: boolean;
}

const sizeForLevel = { 1: "lg", 2: "md", 3: "sm", 4: "xs", 5: "xs", 6: "xs" } as const;

/** A heading whose look is decoupled from its place in the outline. */
export function Heading({ level = 2, size, accent, className, ...rest }: HeadingProps) {
  const Tag = `h${level}` as "h1";
  return <Tag className={cx("lg-heading", className)} data-size={size ?? sizeForLevel[level]} data-accent={flag(accent)} {...rest} />;
}

export interface TextProps extends React.HTMLAttributes<HTMLElement> {
  /** Font size, from `xs` for captions to `lg` for introductions. */
  size?: "xs" | "sm" | "md" | "lg";
  /** `body` for running text, `default` for emphasis, `muted`/`subtle` for secondary information. */
  tone?: "default" | "body" | "muted" | "subtle" | "primary" | "danger" | "success";
  /** Font weight. */
  weight?: "regular" | "medium" | "semibold";
  /** Cut off after this many lines with an ellipsis. */
  clamp?: number;
  /** The element to render. */
  as?: "p" | "span" | "div" | "label" | "small" | "strong";
}

/** Running text with the system's sizes and tones. */
export function Text({ size = "md", tone = "body", weight, clamp, as = "p", className, style, ...rest }: TextProps) {
  const Tag = as as "p";
  return (
    <Tag
      className={cx("lg-text", className)}
      data-size={size}
      data-tone={tone}
      data-weight={weight}
      data-clamp={flag(clamp)}
      style={clamp ? ({ ...style, "--lg-clamp": clamp } as React.CSSProperties) : style}
      {...rest}
    />
  );
}

/** The larger opening paragraph under a page title. */
export function Lead({ className, ...rest }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cx("lg-lead", className)} {...rest} />;
}

export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** `quiet` drops the underline until hover; use only where links are obvious from context, such as navigation lists. */
  variant?: "default" | "quiet";
}

/** A text link. Underlined by default so it never relies on colour alone. */
export const Link = /* @__PURE__ */ React.forwardRef<HTMLAnchorElement, LinkProps>(function Link({ variant = "default", className, ...rest }, ref) {
  return <a ref={ref} className={cx("lg-link", className)} data-variant={variant} {...rest} />;
});

/** A keyboard key. */
export function Kbd({ className, ...rest }: React.HTMLAttributes<HTMLElement>) {
  return <kbd className={cx("lg-kbd", className)} {...rest} />;
}

/** Inline code. */
export function Code({ className, ...rest }: React.HTMLAttributes<HTMLElement>) {
  return <code className={cx("lg-code", className)} {...rest} />;
}

export interface BlockquoteProps extends React.BlockquoteHTMLAttributes<HTMLQuoteElement> {
  /** Who said it, shown beneath the quote. */
  attribution?: React.ReactNode;
}

/** A quotation or excerpt, set off with the brand rule. */
export function Blockquote({ attribution, className, children, ...rest }: BlockquoteProps) {
  return (
    <figure className={cx("lg-quote", className)}>
      <blockquote {...rest}>{children}</blockquote>
      {attribution && <figcaption>{attribution}</figcaption>}
    </figure>
  );
}

/** "Skip to content" — render it first in the page so keyboard users can jump past the navigation. */
export function SkipLink({ href = "#main", children, className, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  const { t } = useLocale();
  return (
    <a href={href} className={cx("lg-skip", className)} {...rest}>
      {children ?? t.skipToContent}
    </a>
  );
}

/** Content for screen readers only. */
export function VisuallyHidden({ as: Tag = "span", className, ...rest }: React.HTMLAttributes<HTMLElement> & { as?: "span" | "div" }) {
  return <Tag className={cx("lg-sr-only", className)} {...rest} />;
}
