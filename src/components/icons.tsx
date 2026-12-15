import * as React from "react";

/**
 * The icons the components themselves need, exported for reuse. 24×24, drawn
 * with currentColor, hidden from assistive technology by default (pair them
 * with a text label or an aria-label on the button). Shapes follow the
 * Lucide / Feather conventions (ISC / MIT).
 */
export type IconProps = React.SVGProps<SVGSVGElement> & { size?: number | string };

const base = ({ size = 16, ...p }: IconProps) => ({
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 24 24",
  width: size,
  height: size,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
  ...p,
});

export const IconX = (p: IconProps) => <svg {...base(p)}><path d="M18 6 6 18M6 6l12 12" /></svg>;
export const IconCheck = (p: IconProps) => <svg {...base(p)}><path d="M20 6 9 17l-5-5" /></svg>;
export const IconPlus = (p: IconProps) => <svg {...base(p)}><path d="M5 12h14M12 5v14" /></svg>;
export const IconMinus = (p: IconProps) => <svg {...base(p)}><path d="M5 12h14" /></svg>;
export const IconChevronDown = (p: IconProps) => <svg {...base(p)}><path d="m6 9 6 6 6-6" /></svg>;
export const IconChevronUp = (p: IconProps) => <svg {...base(p)}><path d="m18 15-6-6-6 6" /></svg>;
export const IconChevronRight = (p: IconProps) => <svg {...base(p)}><path d="m9 18 6-6-6-6" /></svg>;
export const IconChevronLeft = (p: IconProps) => <svg {...base(p)}><path d="m15 18-6-6 6-6" /></svg>;
export const IconChevronsUpDown = (p: IconProps) => <svg {...base(p)}><path d="m7 15 5 5 5-5M7 9l5-5 5 5" /></svg>;
export const IconArrowUp = (p: IconProps) => <svg {...base(p)}><path d="M12 19V5M5 12l7-7 7 7" /></svg>;
export const IconArrowDown = (p: IconProps) => <svg {...base(p)}><path d="M12 5v14M19 12l-7 7-7-7" /></svg>;
export const IconArrowLeft = (p: IconProps) => <svg {...base(p)}><path d="M19 12H5M12 19l-7-7 7-7" /></svg>;
export const IconArrowRight = (p: IconProps) => <svg {...base(p)}><path d="M5 12h14M12 5l7 7-7 7" /></svg>;
export const IconArrowUpDown = (p: IconProps) => <svg {...base(p)}><path d="m21 16-4 4-4-4M17 20V4M3 8l4-4 4 4M7 4v16" /></svg>;
export const IconSearch = (p: IconProps) => <svg {...base(p)}><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>;
export const IconCalendar = (p: IconProps) => <svg {...base(p)}><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>;
export const IconClock = (p: IconProps) => <svg {...base(p)}><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>;
export const IconInfo = (p: IconProps) => <svg {...base(p)}><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></svg>;
export const IconAlert = (p: IconProps) => <svg {...base(p)}><path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><path d="M12 9v4M12 17h.01" /></svg>;
export const IconCircleCheck = (p: IconProps) => <svg {...base(p)}><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></svg>;
export const IconCircleX = (p: IconProps) => <svg {...base(p)}><circle cx="12" cy="12" r="10" /><path d="m15 9-6 6M9 9l6 6" /></svg>;
export const IconInbox = (p: IconProps) => <svg {...base(p)}><path d="M22 12h-6l-2 3h-4l-2-3H2" /><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" /></svg>;
export const IconMoreHorizontal = (p: IconProps) => <svg {...base(p)}><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /><circle cx="5" cy="12" r="1" /></svg>;
export const IconMenu = (p: IconProps) => <svg {...base(p)}><path d="M4 6h16M4 12h16M4 18h16" /></svg>;
export const IconEye = (p: IconProps) => <svg {...base(p)}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></svg>;
export const IconEyeOff = (p: IconProps) => <svg {...base(p)}><path d="M9.9 4.2A10.9 10.9 0 0 1 12 4c6.5 0 10 8 10 8a17.6 17.6 0 0 1-2.2 3.2M6.6 6.6A17.3 17.3 0 0 0 2 12s3.5 8 10 8a10.7 10.7 0 0 0 5.4-1.6M2 2l20 20M9.9 9.9a3 3 0 0 0 4.2 4.2" /></svg>;
export const IconUpload = (p: IconProps) => <svg {...base(p)}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" /></svg>;
export const IconDownload = (p: IconProps) => <svg {...base(p)}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" /></svg>;
export const IconCopy = (p: IconProps) => <svg {...base(p)}><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>;
export const IconShare = (p: IconProps) => <svg {...base(p)}><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13" /></svg>;
export const IconLink = (p: IconProps) => <svg {...base(p)}><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></svg>;
export const IconExternalLink = (p: IconProps) => <svg {...base(p)}><path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /></svg>;
export const IconSun = (p: IconProps) => <svg {...base(p)}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>;
export const IconMoon = (p: IconProps) => <svg {...base(p)}><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" /></svg>;
export const IconMonitor = (p: IconProps) => <svg {...base(p)}><rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8M12 17v4" /></svg>;
export const IconPlay = (p: IconProps) => <svg {...base(p)}><path d="M7 4.5v15l12-7.5-12-7.5Z" fill="currentColor" /></svg>;
export const IconPause = (p: IconProps) => <svg {...base(p)}><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" /><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" /></svg>;
export const IconVolume = (p: IconProps) => <svg {...base(p)}><path d="M11 5 6 9H2v6h4l5 4V5ZM15.5 8.5a5 5 0 0 1 0 7M18.4 5.6a9 9 0 0 1 0 12.8" /></svg>;
export const IconVolumeOff = (p: IconProps) => <svg {...base(p)}><path d="M11 5 6 9H2v6h4l5 4V5ZM22 9l-6 6M16 9l6 6" /></svg>;
export const IconStar = (p: IconProps) => <svg {...base(p)}><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2L5.8 21 7 14.2l-5-4.9 6.9-1L12 2Z" /></svg>;
export const IconHeart = (p: IconProps) => <svg {...base(p)}><path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7 7-7Z" /></svg>;
export const IconGripVertical = (p: IconProps) => <svg {...base(p)}><circle cx="9" cy="5" r="1" /><circle cx="9" cy="12" r="1" /><circle cx="9" cy="19" r="1" /><circle cx="15" cy="5" r="1" /><circle cx="15" cy="12" r="1" /><circle cx="15" cy="19" r="1" /></svg>;
export const IconMaximize = (p: IconProps) => <svg {...base(p)}><path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3" /></svg>;
export const IconRotateCcw = (p: IconProps) => <svg {...base(p)}><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" /></svg>;
export const IconFile = (p: IconProps) => <svg {...base(p)}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6ZM14 2v6h6" /></svg>;
export const IconFolder = (p: IconProps) => <svg {...base(p)}><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" /></svg>;
export const IconImage = (p: IconProps) => <svg {...base(p)}><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" /></svg>;
export const IconMusic = (p: IconProps) => <svg {...base(p)}><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></svg>;
export const IconBook = (p: IconProps) => <svg {...base(p)}><path d="M4 19.5V5a2 2 0 0 1 2-2h14v14H6.5a2.5 2.5 0 0 0 0 5H20" /></svg>;
export const IconMapPin = (p: IconProps) => <svg {...base(p)}><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>;
export const IconFilter = (p: IconProps) => <svg {...base(p)}><path d="M22 3H2l8 9.5V19l4 2v-8.5L22 3Z" /></svg>;
export const IconHome = (p: IconProps) => <svg {...base(p)}><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z" /></svg>;
export const IconUser = (p: IconProps) => <svg {...base(p)}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>;
export const IconTrash = (p: IconProps) => <svg {...base(p)}><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>;
export const IconPanelLeft = (p: IconProps) => <svg {...base(p)}><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 3v18" /></svg>;
export const IconCircle = (p: IconProps) => <svg {...base(p)}><circle cx="12" cy="12" r="9" /></svg>;
