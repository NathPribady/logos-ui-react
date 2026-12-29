import { Gallery } from "@logosid/ui";
import { definePage } from "../lib/page";
import { picture } from "../lib/sample";

const images = Array.from({ length: 8 }, (_, i) => ({
  src: picture(i, 1280, 960),
  thumbnail: picture(i, 320, 320),
  alt: `Placeholder landscape ${i + 1}: hills under a pale sun`,
  caption: `Generated placeholder ${i + 1}. In a real gallery this caption gives the photographer, place and year.`,
}));

export function Basic() {
  return <Gallery label="Placeholder photographs" images={images} />;
}

export function Wide() {
  return <Gallery label="Placeholder photographs, wide thumbnails" images={images.slice(0, 4)} minWidth={200} ratio={4 / 3} />;
}

export default definePage({
  title: "Gallery and lightbox",
  summary: "A grid of thumbnails that open in a full-screen viewer.",
  components: ["Gallery", "Lightbox"],
  demos: [
    { id: "Basic", title: "Gallery", description: "Open an image, then use the arrow keys, the buttons or a swipe to move through the set.", render: Basic },
    { id: "Wide", title: "Wider thumbnails", render: Wide },
  ],
  usage: ["Use Lightbox by itself when your thumbnails are laid out some other way: it takes images, open and index.", "Serve a small thumbnail for the grid and the large src only in the viewer."],
  a11y: [
    "Each thumbnail is a button named “Open image:” followed by the image's alt text, which is required.",
    "The viewer is a modal dialog: focus is trapped, Escape closes it, and focus returns to the thumbnail.",
    "The position (“Image 3 of 8”) is announced when it changes, and captions are real text below the image.",
    "The viewer's controls are white on near-black with their own white focus ring, in both themes.",
  ],
  keyboard: [
    ["Enter / Space", "Opens the focused thumbnail"],
    ["← / →", "Previous or next image"],
    ["Escape", "Closes the viewer"],
  ],
});
