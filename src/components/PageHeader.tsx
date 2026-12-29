import * as React from "react";
import { cx } from "../utils";

export interface PageHeaderProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** A <Breadcrumb>. */
  breadcrumb?: React.ReactNode;
  /** A short line above the title: the content type, the date. */
  eyebrow?: React.ReactNode;
  /** The page's main heading. */
  title: React.ReactNode;
  /** One or two sentences introducing the page. */
  lead?: React.ReactNode;
  /** Facts about the page as chips or badges: period, place, status. */
  meta?: React.ReactNode;
  /** Page-level actions: share, save, edit. */
  actions?: React.ReactNode;
  /** Heading level of the title. */
  titleLevel?: 1 | 2;
}

/** The top of a page: where you are, what this is, and what you can do with it. */
export function PageHeader({ breadcrumb, eyebrow, title, lead, meta, actions, titleLevel = 1, className, children, ...rest }: PageHeaderProps) {
  const Title = `h${titleLevel}` as "h1";
  return (
    <header className={cx("lg-pagehead", className)} {...rest}>
      {breadcrumb}
      <div className="lg-pagehead__main">
        {eyebrow && <p className="lg-pagehead__eyebrow">{eyebrow}</p>}
        <Title className="lg-heading" data-size="lg">
          {title}
        </Title>
        {lead && <p className="lg-pagehead__lead">{lead}</p>}
      </div>
      {meta && <div className="lg-pagehead__meta">{meta}</div>}
      {actions && <div className="lg-pagehead__actions">{actions}</div>}
      {children}
    </header>
  );
}

export interface SectionHeaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** The section's heading. */
  title: React.ReactNode;
  /** A sentence under the heading. */
  description?: React.ReactNode;
  /** A link or buttons at the trailing edge, typically "See all". */
  actions?: React.ReactNode;
  /** Heading level of the title, to fit the page outline. */
  titleLevel?: 2 | 3 | 4;
  /** Id for the heading, to label the section with aria-labelledby. */
  headingId?: string;
}

/** A section title with an optional "see all" link on the same line. */
export function SectionHeader({ title, description, actions, titleLevel = 2, headingId, className, ...rest }: SectionHeaderProps) {
  const Title = `h${titleLevel}` as "h2";
  return (
    <div className={cx("lg-sechead", className)} {...rest}>
      <div className="lg-sechead__text">
        <Title id={headingId} className="lg-heading" data-size={titleLevel === 2 ? "md" : "sm"}>
          {title}
        </Title>
        {description && <p className="lg-sechead__desc">{description}</p>}
      </div>
      {actions && <div className="lg-sechead__action">{actions}</div>}
    </div>
  );
}
