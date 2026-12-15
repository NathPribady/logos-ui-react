import * as React from "react";
import { cx } from "../utils";

export interface SkeletonProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** `rect` for blocks and images, `circle` for avatars, `text` for a line of text. */
  shape?: "rect" | "circle" | "text";
  /** A number of px or any CSS length. */
  width?: number | string;
  /** A number of px or any CSS length. */
  height?: number | string;
}

/**
 * A placeholder shaped like the content that is loading. It is hidden from
 * assistive technology: put aria-busy="true" on the region being loaded.
 */
export function Skeleton({ shape = "rect", width, height, className, style, ...rest }: SkeletonProps) {
  return <span aria-hidden="true" className={cx("lg-skeleton", className)} data-shape={shape} style={{ width, height, ...style }} {...rest} />;
}
