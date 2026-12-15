import * as React from "react";
import { cx } from "../utils";

export interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Address of the picture. Without one, or if it fails to load, the initials or `fallback` are shown. */
  src?: string;
  /** The person's or organisation's name: used as alt text and for the initials fallback. */
  name?: string;
  /** 28, 40, 56 or 80 px across. */
  size?: "sm" | "md" | "lg" | "xl";
  /** `circle` for people, `square` for organisations and collections. */
  shape?: "circle" | "square";
  /** Custom fallback when there is no image. */
  fallback?: React.ReactNode;
}

/** A picture of a person or organisation, falling back to initials when the image is missing. */
export function Avatar({ src, name, size = "md", shape = "circle", fallback, className, ...rest }: AvatarProps) {
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => setFailed(false), [src]);
  const initials = name
    ? name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase())
        .join("")
    : "";
  const showImg = src && !failed;
  return (
    <span className={cx("lg-avatar", className)} data-size={size} data-shape={shape} role={showImg ? undefined : "img"} aria-label={showImg ? undefined : name} {...rest}>
      {showImg ? <img className="lg-avatar__img" src={src} alt={name ?? ""} onError={() => setFailed(true)} /> : fallback ?? <span aria-hidden="true">{initials}</span>}
    </span>
  );
}

/** Overlapping avatars. */
export function AvatarGroup({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cx("lg-avatar-group", className)} {...rest} />;
}
