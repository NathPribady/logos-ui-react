import * as React from "react";
import { cx } from "../utils";
import { useLocale } from "../locale";
import { IconChevronLeft, IconChevronRight } from "./icons";

export interface CarouselProps extends React.HTMLAttributes<HTMLElement> {
  /** Names the carousel, e.g. "Featured collections". */
  label: string;
  /** Slides visible at once on wide screens. Phones always show one, with the next peeking in. */
  perView?: number;
  /** Space between slides, in px. */
  gap?: number;
  /** Show previous and next buttons. */
  arrows?: boolean;
  /** Show one dot per page. */
  dots?: boolean;
  /** Called with the page now in view, starting at 0. */
  onIndexChange?: (index: number) => void;
}

/** One page of a track: its visible width plus the gap that follows it. */
const pageStep = (el: HTMLElement) => (el.clientWidth || 1) + (parseFloat(getComputedStyle(el).columnGap) || 0);

/**
 * A row of slides that scrolls sideways with native scrolling and scroll-snap:
 * swipe, trackpad, the arrow keys and the buttons all work, and nothing moves
 * by itself. Each child is one slide.
 */
export function Carousel({ label, perView = 1, gap = 16, arrows = true, dots = true, onIndexChange, className, children, style, ...rest }: CarouselProps) {
  const { t } = useLocale();
  const track = React.useRef<HTMLDivElement>(null);
  const [index, setIndex] = React.useState(0);
  const [pages, setPages] = React.useState(1);
  const slides = React.Children.toArray(children);

  const measure = React.useCallback(() => {
    const el = track.current;
    if (!el) return;
    const left = Math.abs(el.scrollLeft);
    // The gaps between slides are not pages of their own: four slides shown one at a time are four pages.
    const step = pageStep(el);
    const count = Math.max(1, Math.ceil((el.scrollWidth + step - el.clientWidth - 2) / step));
    const at = left + el.clientWidth >= el.scrollWidth - 2 ? count - 1 : Math.min(count - 1, Math.round(left / step));
    setPages(count);
    setIndex((prev) => {
      if (prev !== at) onIndexChange?.(at);
      return at;
    });
  }, [onIndexChange]);

  React.useEffect(() => {
    const el = track.current;
    if (!el) return;
    measure();
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    return () => {
      el.removeEventListener("scroll", onScroll);
      ro?.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [measure, slides.length]);

  const go = (page: number) => {
    const el = track.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl";
    el.scrollTo({ left: page * pageStep(el) * (rtl ? -1 : 1), behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <section aria-roledescription="carousel" aria-label={label} className={cx("lg-carousel", className)} data-per={perView} style={{ ...style, "--lg-carousel-per": perView, "--lg-carousel-gap": `${gap}px` } as React.CSSProperties} {...rest}>
      <div ref={track} className="lg-carousel__track" tabIndex={0} role="group" aria-label={label}>
        {slides.map((slide, i) => (
          <div key={i} className="lg-carousel__slide" role="group" aria-roledescription="slide" aria-label={t.slideOf(i + 1, slides.length)}>
            {slide}
          </div>
        ))}
      </div>
      {(arrows || dots) && pages > 1 && (
        <div className="lg-carousel__nav">
          {arrows && (
            <button type="button" className="lg-btn" data-variant="outline" data-size="icon-sm" aria-label={t.previousSlide} disabled={index === 0} onClick={() => go(index - 1)}>
              <IconChevronLeft size={16} />
            </button>
          )}
          {dots && (
            <div className="lg-carousel__dots">
              {Array.from({ length: pages }, (_, i) => (
                <button key={i} type="button" className="lg-carousel__dot" aria-label={t.goToSlide(i + 1)} aria-current={i === index ? "true" : undefined} onClick={() => go(i)} />
              ))}
            </div>
          )}
          {arrows && (
            <button type="button" className="lg-btn" data-variant="outline" data-size="icon-sm" aria-label={t.nextSlide} disabled={index >= pages - 1} onClick={() => go(index + 1)}>
              <IconChevronRight size={16} />
            </button>
          )}
        </div>
      )}
    </section>
  );
}
