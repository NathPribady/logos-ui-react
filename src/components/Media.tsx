import * as React from "react";
import { cx, flag } from "../utils";
import { useLocale } from "../locale";
import { IconPause, IconPlay, IconVolume, IconVolumeOff } from "./icons";

export interface VideoEmbedProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Names the video for the play button and the player frame. */
  title: string;
  /** Where the video is hosted. Used with `videoId`. */
  provider?: "youtube" | "vimeo";
  /** The video's id at the provider. */
  videoId?: string;
  /** Any embeddable player address, instead of `provider` and `videoId`. */
  src?: string;
  /** Image shown before playback. YouTube videos get their thumbnail by default; host your own to avoid the request. */
  poster?: string;
  /** Width / height. */
  ratio?: number;
  /** Start position in seconds. */
  start?: number;
}

/**
 * A video player that loads nothing from the provider until someone presses
 * play: the page stays fast and no tracking cookies are set on arrival.
 * YouTube embeds use the privacy-enhanced domain.
 */
export function VideoEmbed({ title, provider = "youtube", videoId, src, poster, ratio = 16 / 9, start, className, style, ...rest }: VideoEmbedProps) {
  const { t } = useLocale();
  const [playing, setPlaying] = React.useState(false);
  const frame = React.useRef<HTMLIFrameElement>(null);
  React.useEffect(() => {
    if (playing) frame.current?.focus();
  }, [playing]);
  const url =
    src ??
    (provider === "vimeo"
      ? `https://player.vimeo.com/video/${videoId}?autoplay=1${start ? `#t=${start}s` : ""}`
      : `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0${start ? `&start=${start}` : ""}`);
  const image = poster ?? (provider === "youtube" && videoId && !src ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : undefined);
  return (
    <div className={cx("lg-video", className)} style={{ ...style, aspectRatio: String(ratio) }} {...rest}>
      {playing ? (
        <iframe ref={frame} src={url} title={title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
      ) : (
        <button type="button" className="lg-video__button" aria-label={t.playVideo(title)} onClick={() => setPlaying(true)}>
          {image && <img src={image} alt="" loading="lazy" decoding="async" />}
          <span className="lg-video__play" aria-hidden="true">
            <IconPlay size={24} />
          </span>
        </button>
      )}
    </div>
  );
}

const clock = (s: number) => {
  if (!isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  return `${m >= 60 ? `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}` : m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};

export interface AudioPlayerProps extends Omit<React.AudioHTMLAttributes<HTMLAudioElement>, "controls" | "title"> {
  /** Address of the audio file. */
  src: string;
  /** Names the recording. */
  title: string;
  /** A line under the title: speaker, date, collection. */
  description?: React.ReactNode;
}

/**
 * A compact audio player for recordings and oral histories: play or pause, a
 * seek slider that announces the position, elapsed and total time, and mute.
 * It drives a real <audio> element, so media keys and background play work.
 */
export const AudioPlayer = /* @__PURE__ */ React.forwardRef<HTMLAudioElement, AudioPlayerProps>(function AudioPlayer({ src, title, description, className, ...rest }, ref) {
  const { t } = useLocale();
  const audio = React.useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = React.useState(false);
  const [time, setTime] = React.useState(0);
  const [duration, setDuration] = React.useState(0);
  const [muted, setMuted] = React.useState(false);
  const ratio = duration > 0 ? time / duration : 0;
  return (
    <div className={cx("lg-audio", className)} data-playing={flag(playing)}>
      <audio
        ref={(el) => {
          audio.current = el;
          if (typeof ref === "function") ref(el);
          else if (ref) ref.current = el;
        }}
        src={src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onDurationChange={(e) => setDuration(isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)}
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
        {...rest}
      />
      <button type="button" className="lg-audio__play" aria-label={`${playing ? t.pause : t.play}: ${title}`} onClick={() => (audio.current?.paused ? void audio.current.play() : audio.current?.pause())}>
        {playing ? <IconPause size={18} /> : <IconPlay size={18} />}
      </button>
      <div className="lg-audio__main">
        <div className="lg-audio__title">{title}</div>
        {description && <div className="lg-audio__desc">{description}</div>}
        <div className="lg-audio__seek">
          <input
            type="range"
            className="lg-slider"
            min={0}
            max={Math.max(1, Math.floor(duration))}
            step={1}
            value={Math.floor(time)}
            aria-label={`${t.seek}: ${title}`}
            aria-valuetext={`${clock(time)} / ${clock(duration)}`}
            style={{ "--lg-slider-ratio": ratio } as React.CSSProperties}
            onChange={(e) => {
              if (audio.current) audio.current.currentTime = Number(e.target.value);
              setTime(Number(e.target.value));
            }}
          />
          <span className="lg-audio__time" aria-hidden="true">
            {clock(time)} / {clock(duration)}
          </span>
        </div>
      </div>
      <button
        type="button"
        className="lg-btn"
        data-variant="ghost"
        data-size="icon-sm"
        aria-label={muted ? t.unmute : t.mute}
        aria-pressed={muted}
        onClick={() => {
          if (audio.current) audio.current.muted = !audio.current.muted;
        }}
      >
        {muted ? <IconVolumeOff size={16} /> : <IconVolume size={16} />}
      </button>
    </div>
  );
});
