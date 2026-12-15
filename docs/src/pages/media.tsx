import * as React from "react";
import { AudioPlayer, VideoEmbed } from "@logosid/ui";
import { Col, definePage } from "../lib/page";
import { cover } from "../lib/sample";

// A stand-in for a provider's player, so this demo makes no third-party request.
const player = `data:text/html;charset=utf-8,${encodeURIComponent('<body style="margin:0;display:grid;place-items:center;height:100vh;background:#111114;color:#fff;font:16px system-ui">The provider\'s player loads here.</body>')}`;

/** Three seconds of a soft tone as a WAV file in a data: URL, generated so the demo needs no audio file. */
function useTone() {
  return React.useMemo(() => {
    const rate = 8000;
    const samples = rate * 3;
    const bytes = new Uint8Array(44 + samples);
    const view = new DataView(bytes.buffer);
    const text = (at: number, s: string) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
    text(0, "RIFF");
    view.setUint32(4, 36 + samples, true);
    text(8, "WAVEfmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, rate, true);
    view.setUint32(28, rate, true);
    view.setUint16(32, 1, true);
    view.setUint16(34, 8, true);
    text(36, "data");
    view.setUint32(40, samples, true);
    for (let i = 0; i < samples; i++) bytes[44 + i] = 128 + Math.round(40 * Math.sin((i / rate) * 2 * Math.PI * 330) * Math.min(1, i / 800, (samples - i) / 800));
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return `data:audio/wav;base64,${btoa(binary)}`;
  }, []);
}

export function Video() {
  return (
    <Col max={560}>
      <VideoEmbed title="Reading old handwriting, lesson 3" poster={cover("Reading old handwriting", 1, "wide")} src={player} />
    </Col>
  );
}

export function Audio() {
  const src = useTone();
  return (
    <Col max={520}>
      <AudioPlayer src={src} title="Interview with a batik workshop owner" description="Sample tone, three seconds" />
    </Col>
  );
}

export default definePage({
  title: "Video and audio",
  summary: "A video embed that loads nothing from the provider until someone presses play, and a compact player for recordings.",
  components: ["VideoEmbed", "AudioPlayer"],
  demos: [
    { id: "Video", title: "Video embed", description: "Until play is pressed this is one image and a button. For YouTube pass videoId: the embed then uses the privacy-enhanced domain and the video's own thumbnail. This demo uses a stand-in player.", render: Video },
    { id: "Audio", title: "Audio player", description: "Play or pause, seek, see the time, mute. It drives a real <audio> element, so media keys and background playback keep working.", render: Audio },
  ],
  usage: ["Videos with speech need captions, and recordings need a transcript nearby (WCAG 1.2). The players cannot supply those for you.", "Host the poster image yourself to avoid any request to the provider before play."],
  a11y: [
    "The play button is named after the video (“Play video: Reading old handwriting”); the frame that replaces it has the same title and receives focus.",
    "The seek slider is a native range input that announces the position as “0:42 / 3:10”.",
    "The play and mute buttons are 44 pixels on touch screens.",
  ],
  keyboard: [
    ["Enter / Space", "Plays or pauses"],
    ["← / →", "Seeks, when the slider is focused"],
  ],
});
