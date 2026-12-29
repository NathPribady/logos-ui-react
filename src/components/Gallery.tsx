import * as React from "react";
import { cx, useLatest } from "../utils";
import { useAriaHideOthers, useEscape, useFocusTrap, useScrollLock } from "../hooks";
import { useLocale } from "../locale";
import { IconChevronLeft, IconChevronRight, IconX } from "./icons";
import { Portal } from "./Portal";

export interface GalleryImage {
  /** Address of the full-size image. */
  src: string;
  /** A smaller file for the grid. */
  thumbnail?: string;
  /** Describes the image. Required: a caption rarely says what is in the picture. */
  alt: string;
  /** Shown with the image in the viewer. */
  caption?: React.ReactNode;
}

export interface LightboxProps {
  /** The images, in order. */
  images: GalleryImage[];
  /** Whether the viewer is shown. */
  open: boolean;
  /** Called when the viewer asks to close. */
  onOpenChange: (open: boolean) => void;
  /** The image on screen, starting at 0. */
  index: number;
  /** Called when the person moves to another image. */
  onIndexChange: (index: number) => void;
  /** Names the viewer, e.g. "Photographs from the collection". */
  label: string;
}

/**
 * A full-screen image viewer: a modal dialog with previous and next buttons,
 * arrow-key and swipe navigation, a position counter that is announced, and
 * Escape to close.
 */
export function Lightbox({ images, open, onOpenChange, index, onIndexChange, label }: LightboxProps) {
  const { t } = useLocale();
  const ref = React.useRef<HTMLDivElement>(null);
  const swipe = React.useRef<number | null>(null);
  const close = React.useCallback(() => onOpenChange(false), [onOpenChange]);
  useEscape(open, close);
  useFocusTrap(open, ref);
  useScrollLock(open);
  useAriaHideOthers(open, ref);
  const many = images.length > 1;
  const go = (step: number) => onIndexChange((index + step + images.length) % images.length);
  const move = useLatest(go);
  // The viewer is modal, so the arrow keys belong to it wherever focus happens to be.
  React.useEffect(() => {
    if (!open || !many) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") move.current(-1);
      else if (e.key === "ArrowRight") move.current(1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, many, move]);
  const image = images[index];
  if (!open || !image) return null;
  return (
    <Portal>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className="lg-lightbox"
      >
        <div className="lg-lightbox__bar">
          <span className="lg-lightbox__count" role="status">
            {t.imageOf(index + 1, images.length)}
          </span>
          <button type="button" className="lg-lightbox__btn" aria-label={t.close} onClick={close}>
            <IconX size={20} />
          </button>
        </div>
        <figure
          className="lg-lightbox__stage"
          onClick={(e) => e.target === e.currentTarget && close()}
          onPointerDown={(e) => (swipe.current = e.clientX)}
          onPointerUp={(e) => {
            const dx = swipe.current === null ? 0 : e.clientX - swipe.current;
            swipe.current = null;
            if (many && Math.abs(dx) > 48) go(dx < 0 ? 1 : -1);
          }}
        >
          <img key={image.src} className="lg-lightbox__img" src={image.src} alt={image.alt} draggable={false} />
          {image.caption && <figcaption className="lg-lightbox__caption">{image.caption}</figcaption>}
        </figure>
        {many && (
          <>
            <button type="button" className="lg-lightbox__btn lg-lightbox__nav" data-side="previous" aria-label={t.previous} onClick={() => go(-1)}>
              <IconChevronLeft size={24} />
            </button>
            <button type="button" className="lg-lightbox__btn lg-lightbox__nav" data-side="next" aria-label={t.next} onClick={() => go(1)}>
              <IconChevronRight size={24} />
            </button>
          </>
        )}
      </div>
    </Portal>
  );
}

export interface GalleryProps extends React.HTMLAttributes<HTMLUListElement> {
  /** The images, in order. */
  images: GalleryImage[];
  /** Names the set, e.g. "Photographs". */
  label: string;
  /** Smallest thumbnail width in px; the grid fits as many columns as there is room for. */
  minWidth?: number;
  /** Thumbnail shape, width / height. */
  ratio?: number;
}

/** A grid of thumbnails that open in a Lightbox. */
export function Gallery({ images, label, minWidth = 140, ratio = 1, className, style, ...rest }: GalleryProps) {
  const { t } = useLocale();
  const [open, setOpen] = React.useState(false);
  const [index, setIndex] = React.useState(0);
  return (
    <>
      <ul aria-label={label} className={cx("lg-gallery", className)} style={{ ...style, "--lg-gallery-min": `${minWidth}px` } as React.CSSProperties} {...rest}>
        {images.map((image, i) => (
          <li key={image.src}>
            <button
              type="button"
              className="lg-gallery__item"
              style={{ aspectRatio: String(ratio) }}
              aria-label={t.openImage(image.alt)}
              aria-haspopup="dialog"
              onClick={() => {
                setIndex(i);
                setOpen(true);
              }}
            >
              <img src={image.thumbnail ?? image.src} alt="" loading="lazy" decoding="async" />
            </button>
          </li>
        ))}
      </ul>
      <Lightbox images={images} label={label} open={open} onOpenChange={setOpen} index={index} onIndexChange={setIndex} />
    </>
  );
}
