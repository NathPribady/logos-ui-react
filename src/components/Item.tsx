import * as React from "react";
import { cx, flag } from "../utils";
import { IconMusic, IconPlay } from "./icons";

export interface ItemProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** A thumbnail, avatar or icon at the leading edge. */
  media?: React.ReactNode;
  /** The row's main line. */
  title: React.ReactNode;
  /** Makes the title a link whose hit area covers the whole row. */
  href?: string;
  /** A short line above the title: type, date. */
  eyebrow?: React.ReactNode;
  /** A short line under the title: author, year, place. */
  meta?: React.ReactNode;
  /** A longer excerpt or summary. */
  description?: React.ReactNode;
  /** Cut the description off after this many lines. */
  clamp?: number;
  /** Badges or chips under the text. */
  tags?: React.ReactNode;
  /** Buttons or a value at the trailing edge. They stay clickable above the row link. */
  actions?: React.ReactNode;
  /** `outline` draws a border around the row. */
  variant?: "plain" | "outline";
  /** `sm` tightens the row for dense lists. */
  size?: "sm" | "md";
  /** Render the title as a heading of this level. */
  titleLevel?: 2 | 3 | 4 | 5;
  /** The element to render. Use `li` inside a list. */
  as?: "div" | "li" | "article";
}

/**
 * A row of content: a search result, a related document, a person, a topic
 * with its count. One link covers the row, while tags and actions inside stay
 * separately focusable.
 */
export function Item({ media, title, href, eyebrow, meta, description, clamp, tags, actions, variant = "plain", size = "md", titleLevel, as = "div", className, children, ...rest }: ItemProps) {
  const Tag = as as "div";
  const Title = (titleLevel ? `h${titleLevel}` : "div") as "h3";
  return (
    <Tag className={cx("lg-item", className)} data-variant={variant} data-size={size} data-link={flag(href)} {...rest}>
      {media && <div className="lg-item__media">{media}</div>}
      <div className="lg-item__body">
        {eyebrow && <div className="lg-item__eyebrow">{eyebrow}</div>}
        <Title className="lg-item__title">
          {href ? (
            <a href={href} className="lg-item__link">
              {title}
            </a>
          ) : (
            title
          )}
        </Title>
        {meta && <div className="lg-item__meta">{meta}</div>}
        {description && (
          <div className="lg-item__desc" data-clamp={flag(clamp)} style={clamp ? ({ "--lg-clamp": clamp } as React.CSSProperties) : undefined}>
            {description}
          </div>
        )}
        {children}
        {tags && <div className="lg-item__tags">{tags}</div>}
      </div>
      {actions && <div className="lg-item__actions">{actions}</div>}
    </Tag>
  );
}

export interface ItemGroupProps extends React.HTMLAttributes<HTMLUListElement> {
  /** Rule lines between rows. */
  divided?: boolean;
  /** Lay the rows out in columns when there is room. */
  columns?: 1 | 2 | 3;
}

/** A list of <Item as="li"> rows. */
export function ItemGroup({ divided, columns = 1, className, ...rest }: ItemGroupProps) {
  return <ul className={cx("lg-items", className)} data-divided={flag(divided)} data-columns={columns} {...rest} />;
}

export interface MediaCardProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** The card's title. */
  title: React.ReactNode;
  /** Makes the title a link whose hit area covers the whole card. */
  href?: string;
  /** Cover image URL. */
  image?: string;
  /** Alt text. Leave empty when the title already says what the image shows. */
  imageAlt?: string;
  /** Shape of the cover: `cover` 2:3 for books and documents, `video` 16:9, `square` 1:1, or any number. */
  ratio?: "cover" | "video" | "square" | number;
  /** Adds a play or audio mark over the cover. */
  kind?: "video" | "audio";
  /** A <Badge> under the cover: access level, format. */
  badge?: React.ReactNode;
  /** A short line above the title: type, date. */
  eyebrow?: React.ReactNode;
  /** A short line under the title: author, year, place. */
  meta?: React.ReactNode;
  /** Shown instead of the image when there is none. */
  fallback?: React.ReactNode;
  /** Heading level of the title, to fit the page outline. */
  titleLevel?: 2 | 3 | 4 | 5;
  /** The element to render. Use `li` inside a list. */
  as?: "div" | "li" | "article";
}

const ratios = { cover: 2 / 3, video: 16 / 9, square: 1 };

/** A card led by a cover image: a book, a scanned document, a class video, a recording. The whole card is one link. */
export function MediaCard({ title, href, image, imageAlt = "", ratio = "cover", kind, badge, eyebrow, meta, fallback, titleLevel = 3, as = "div", className, ...rest }: MediaCardProps) {
  const Tag = as as "div";
  const Title = `h${titleLevel}` as "h3";
  const r = typeof ratio === "number" ? ratio : ratios[ratio];
  return (
    <Tag className={cx("lg-media", className)} data-link={flag(href)} {...rest}>
      <div className="lg-media__cover" style={{ aspectRatio: String(r) }}>
        {image ? <img src={image} alt={imageAlt} loading="lazy" decoding="async" /> : <span className="lg-media__fallback">{fallback}</span>}
        {kind && (
          <span className="lg-media__kind" aria-hidden="true">
            {kind === "video" ? <IconPlay size={14} /> : <IconMusic size={14} />}
          </span>
        )}
      </div>
      {badge && <div className="lg-media__badge">{badge}</div>}
      {eyebrow && <div className="lg-media__eyebrow">{eyebrow}</div>}
      <Title className="lg-media__title">
        {href ? (
          <a href={href} className="lg-item__link">
            {title}
          </a>
        ) : (
          title
        )}
      </Title>
      {meta && <div className="lg-media__meta">{meta}</div>}
    </Tag>
  );
}
