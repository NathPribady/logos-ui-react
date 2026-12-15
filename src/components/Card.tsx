import * as React from "react";
import { cx, flag } from "../utils";

export interface CardProps extends React.HTMLAttributes<HTMLElement> {
  /**
   * `default` is a bordered surface. `tinted` uses the pink border, `soft` a pink
   * wash, `muted` the grey band colour, and `accent` adds the bar on the leading
   * edge used for case and event cards.
   */
  variant?: "default" | "tinted" | "soft" | "muted" | "accent";
  /** Inner spacing. `none` leaves the layout to you; CardMedia bleeds to the edges at any setting. */
  padding?: "md" | "sm" | "none";
  /** Makes the whole card clickable: put a link in its CardTitle and the link's hit area is stretched over the card. */
  interactive?: boolean;
  /** The element to render: `article` for a self-contained item, `li` inside a list. */
  as?: "div" | "article" | "section" | "li";
}

/** A flat, bordered surface that groups related content. It pads itself and spaces its children evenly. */
export function Card({ variant = "default", padding = "md", interactive, as = "div", className, ...rest }: CardProps) {
  const Tag = as as "div";
  return <Tag className={cx("lg-card", className)} data-variant={variant} data-padding={padding} data-interactive={flag(interactive)} {...rest} />;
}
export function CardHeader({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cx("lg-card__header", className)} {...rest} />;
}
export function CardTitle({ as: Tag = "h3", className, ...rest }: React.HTMLAttributes<HTMLHeadingElement> & { as?: "h2" | "h3" | "h4" | "h5" }) {
  return <Tag className={cx("lg-card__title", className)} {...rest} />;
}
export function CardDescription({ className, ...rest }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cx("lg-card__description", className)} {...rest} />;
}
export function CardContent({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cx("lg-card__content", className)} {...rest} />;
}
export function CardFooter({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cx("lg-card__footer", className)} {...rest} />;
}
/** An image flush with the card's edge. Pass `alt` (empty if decorative). */
export function CardMedia({ className, alt = "", ...rest }: React.ImgHTMLAttributes<HTMLImageElement>) {
  return <img alt={alt} className={cx("lg-card__media", className)} {...rest} />;
}
