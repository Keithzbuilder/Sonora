export type CoverVariant =
  | "halo"
  | "sunburst"
  | "tide"
  | "chrome"
  | "drift"
  | "velvet";

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  tags: string[];
  cover: CoverVariant;
  accent: string;
  accent2: string;
  /** Remote artwork for imported YouTube / Spotify tracks. */
  thumbnail?: string;
}

export const tracks: Track[] = [
  {
    id: "midnight-static",
    title: "Midnight Static",
    artist: "Iona Marsh",
    album: "Afterglow",
    duration: 224,
    tags: ["Made for you", "Synth", "Late night"],
    cover: "halo",
    accent: "#8b5cf6",
    accent2: "#22d3ee",
  },
  {
    id: "citrus-halo",
    title: "Citrus Halo",
    artist: "Palma Vista",
    album: "Sunroom",
    duration: 192,
    tags: ["Made for you", "Jazz"],
    cover: "sunburst",
    accent: "#f59e0b",
    accent2: "#fb7185",
  },
  {
    id: "soft-collapse",
    title: "Soft Collapse",
    artist: "Yuki Arden",
    album: "Tidal",
    duration: 246,
    tags: ["Lo-fi", "Late night"],
    cover: "tide",
    accent: "#10b981",
    accent2: "#22d3ee",
  },
  {
    id: "chrome-tears",
    title: "Chrome Tears",
    artist: "Vale Hotel",
    album: "Nightporter",
    duration: 171,
    tags: ["Synth", "Late night"],
    cover: "chrome",
    accent: "#7c3aed",
    accent2: "#f472b6",
  },
  {
    id: "salt-and-signal",
    title: "Salt & Signal",
    artist: "Marlow Bay",
    album: "Driftwood",
    duration: 209,
    tags: ["Jazz", "Lo-fi"],
    cover: "drift",
    accent: "#0ea5e9",
    accent2: "#a78bfa",
  },
  {
    id: "velvet-static",
    title: "Velvet Static",
    artist: "Iona Marsh",
    album: "Afterglow",
    duration: 238,
    tags: ["Made for you", "Synth"],
    cover: "velvet",
    accent: "#d946ef",
    accent2: "#8b5cf6",
  },
];

export const categories = [
  "All",
  "Made for you",
  "Synth",
  "Lo-fi",
  "Jazz",
  "Late night",
];

export interface PlayerTheme {
  name: string;
  bg: string;
  panel: string;
  card: string;
  border: string;
  text: string;
  muted: string;
  accent: string;
  accent2: string;
  onAccent: string;
  glow: string;
}

const darkBase = {
  card: "rgba(255,255,255,0.055)",
  border: "rgba(255,255,255,0.10)",
  text: "#f7f5ff",
  muted: "rgba(247,245,255,0.55)",
};

export const looksThemes: PlayerTheme[] = [
  {
    ...darkBase,
    name: "Ultraviolet",
    bg: "rgba(14,10,26,0.72)",
    panel: "rgba(10,7,20,0.64)",
    accent: "#8b5cf6",
    accent2: "#22d3ee",
    onAccent: "#ffffff",
    glow: "#7c3aed",
  },
  {
    ...darkBase,
    name: "Aqua Drift",
    bg: "rgba(6,18,22,0.72)",
    panel: "rgba(4,14,18,0.64)",
    accent: "#22d3ee",
    accent2: "#a7f3d0",
    onAccent: "#04202a",
    glow: "#06b6d4",
  },
  {
    ...darkBase,
    name: "Rosewood",
    bg: "rgba(26,8,14,0.72)",
    panel: "rgba(20,6,11,0.64)",
    accent: "#fb7185",
    accent2: "#fbbf24",
    onAccent: "#2a0710",
    glow: "#e11d48",
  },
  {
    ...darkBase,
    name: "Ember",
    bg: "rgba(24,12,4,0.74)",
    panel: "rgba(18,9,3,0.66)",
    accent: "#fb923c",
    accent2: "#facc15",
    onAccent: "#2a1403",
    glow: "#ea580c",
  },
  {
    ...darkBase,
    name: "Verdant",
    bg: "rgba(4,18,12,0.74)",
    panel: "rgba(3,13,9,0.66)",
    accent: "#34d399",
    accent2: "#a3e635",
    onAccent: "#032015",
    glow: "#059669",
  },
  {
    ...darkBase,
    name: "Cobalt",
    bg: "rgba(6,10,28,0.74)",
    panel: "rgba(4,7,20,0.66)",
    accent: "#60a5fa",
    accent2: "#67e8f9",
    onAccent: "#061226",
    glow: "#2563eb",
  },
  {
    ...darkBase,
    name: "Vaporwave",
    bg: "rgba(22,6,28,0.74)",
    panel: "rgba(16,4,21,0.66)",
    accent: "#e879f9",
    accent2: "#22d3ee",
    onAccent: "#26062e",
    glow: "#c026d3",
  },
  {
    ...darkBase,
    name: "Chrome Noir",
    bg: "rgba(14,14,16,0.78)",
    panel: "rgba(9,9,11,0.7)",
    accent: "#e4e4e7",
    accent2: "#a1a1aa",
    onAccent: "#0a0a0f",
    glow: "#71717a",
  },
  {
    name: "Paper",
    bg: "rgba(244,241,235,0.93)",
    panel: "rgba(255,255,255,0.72)",
    card: "rgba(17,17,20,0.05)",
    border: "rgba(17,17,20,0.10)",
    text: "#111114",
    muted: "rgba(17,17,20,0.56)",
    accent: "#4f46e5",
    accent2: "#0ea5e9",
    onAccent: "#ffffff",
    glow: "#818cf8",
  },
  {
    ...darkBase,
    name: "Gold Tape",
    bg: "rgba(20,15,4,0.74)",
    panel: "rgba(15,11,3,0.66)",
    accent: "#fbbf24",
    accent2: "#f472b6",
    onAccent: "#231703",
    glow: "#d97706",
  },
];

export type PlayerLayout = "classic" | "slim" | "minimal";

export const layoutNames: Record<PlayerLayout, string> = {
  classic: "Studio",
  slim: "Rail",
  minimal: "Float",
};

export interface PlayerLook {
  id: string;
  theme: PlayerTheme;
  layout: PlayerLayout;
  label: string;
  index: number;
}

export const playerLooks: PlayerLook[] = looksThemes.flatMap((theme, pIndex) =>
  (["classic", "slim", "minimal"] as PlayerLayout[]).map((layout, lIndex) => ({
    id: `${theme.name.toLowerCase().replace(/\s+/g, "-")}-${layout}`,
    theme,
    layout,
    label: `${theme.name} · ${layoutNames[layout]}`,
    index: pIndex * 3 + lIndex,
  })),
);

export interface CinemaStyle {
  id: string;
  name: string;
  note: string;
  line: string;
  cover: CoverVariant;
  accent: string;
  accent2: string;
  tone: "none" | "ink" | "warm" | "cool" | "mono" | "duo";
  type: "serif" | "serif-italic" | "sans" | "sans-caps";
  size: "sm" | "md" | "lg" | "xl" | "xxl";
  align: "center" | "left-bottom" | "left-top" | "right-bottom";
  bars?: boolean;
  grain?: number;
  vignette?: boolean;
  subtitle?: boolean;
  credits?: boolean;
  split?: boolean;
  vhs?: boolean;
  stamp?: string;
  cream?: boolean;
}

export const cinemaStyles: CinemaStyle[] = [
  {
    id: "silent-era",
    name: "Silent Era",
    note: "1922 · monochrome",
    line: "Streetlights hum in a borrowed key",
    cover: "halo",
    accent: "#8b5cf6",
    accent2: "#22d3ee",
    tone: "mono",
    type: "serif",
    size: "xxl",
    align: "center",
    bars: true,
    grain: 0.55,
    vignette: true,
    stamp: "REEL 1",
  },
  {
    id: "noir",
    name: "Noir",
    note: "1948 · high contrast",
    line: "And the city breathes in stereo",
    cover: "chrome",
    accent: "#7c3aed",
    accent2: "#f472b6",
    tone: "ink",
    type: "sans",
    size: "lg",
    align: "left-bottom",
    grain: 0.4,
    vignette: true,
    stamp: "02:14 AM",
  },
  {
    id: "technicolor",
    name: "Technicolor",
    note: "1959 · three-strip",
    line: "Every window is a frequency",
    cover: "sunburst",
    accent: "#f59e0b",
    accent2: "#fb7185",
    tone: "warm",
    type: "serif-italic",
    size: "xxl",
    align: "center",
    grain: 0.18,
  },
  {
    id: "subtitles",
    name: "Subtitles",
    note: "1961 · foreign print",
    line: "Turn it up and let the static go",
    cover: "tide",
    accent: "#10b981",
    accent2: "#22d3ee",
    tone: "cool",
    type: "serif-italic",
    size: "sm",
    align: "center",
    subtitle: true,
    grain: 0.14,
    stamp: "SONORA",
  },
  {
    id: "kodachrome",
    name: "Kodachrome",
    note: "1974 · warm stock",
    line: "We are signal, we are glow",
    cover: "velvet",
    accent: "#d946ef",
    accent2: "#8b5cf6",
    tone: "warm",
    type: "serif",
    size: "lg",
    align: "left-bottom",
    grain: 0.3,
    vignette: true,
    stamp: "A film by Sonora",
  },
  {
    id: "midnight",
    name: "Midnight",
    note: "1983 · anamorphic",
    line: "Sing it soft and let it echo",
    cover: "drift",
    accent: "#0ea5e9",
    accent2: "#a78bfa",
    tone: "cool",
    type: "sans-caps",
    size: "sm",
    align: "center",
    bars: true,
    grain: 0.2,
    stamp: "CHAPTER IV",
  },
  {
    id: "halation",
    name: "Halation",
    note: "1987 · 35mm bloom",
    line: "Midnight static, hold me slow",
    cover: "halo",
    accent: "#8b5cf6",
    accent2: "#22d3ee",
    tone: "warm",
    type: "serif-italic",
    size: "xl",
    align: "left-bottom",
    grain: 0.28,
    vignette: true,
  },
  {
    id: "vhs",
    name: "VHS",
    note: "1989 · tracking error",
    line: "Play it back, play it back",
    cover: "chrome",
    accent: "#7c3aed",
    accent2: "#f472b6",
    tone: "ink",
    type: "sans-caps",
    size: "lg",
    align: "left-top",
    vhs: true,
    grain: 0.35,
    stamp: "PLAY ▶ 00:12:04",
  },
  {
    id: "arthouse",
    name: "Arthouse",
    note: "1996 · 1.66:1",
    line: "We are signal,\nwe are glow",
    cover: "tide",
    accent: "#10b981",
    accent2: "#22d3ee",
    tone: "ink",
    type: "serif",
    size: "lg",
    align: "left-top",
    cream: true,
    grain: 0.22,
    vignette: true,
    stamp: "37th Festival · Official Selection",
  },
  {
    id: "blockbuster",
    name: "Blockbuster",
    note: "2001 · summer release",
    line: "Every window is a frequency",
    cover: "sunburst",
    accent: "#f59e0b",
    accent2: "#fb7185",
    tone: "warm",
    type: "sans-caps",
    size: "xl",
    align: "center",
    bars: true,
    grain: 0.2,
    vignette: true,
  },
  {
    id: "monochrome",
    name: "Monochrome",
    note: "2008 · bleached print",
    line: "And the city breathes in stereo",
    cover: "velvet",
    accent: "#d946ef",
    accent2: "#8b5cf6",
    tone: "mono",
    type: "serif-italic",
    size: "xxl",
    align: "left-bottom",
    grain: 0.45,
    vignette: true,
  },
  {
    id: "split-diopter",
    name: "Split Diopter",
    note: "2014 · two planes",
    line: "Hold me slow",
    cover: "halo",
    accent: "#8b5cf6",
    accent2: "#22d3ee",
    tone: "ink",
    type: "serif-italic",
    size: "xl",
    align: "center",
    split: true,
    grain: 0.2,
  },
  {
    id: "sunset",
    name: "Sunset",
    note: "2019 · bleached gold",
    line: "Turn it up and let it echo",
    cover: "sunburst",
    accent: "#f59e0b",
    accent2: "#fb7185",
    tone: "duo",
    type: "serif",
    size: "xxl",
    align: "right-bottom",
    grain: 0.24,
    vignette: true,
  },
  {
    id: "end-credits",
    name: "End Credits",
    note: "2026 · closing card",
    line: "Midnight Static",
    cover: "drift",
    accent: "#0ea5e9",
    accent2: "#a78bfa",
    tone: "ink",
    type: "serif",
    size: "md",
    align: "center",
    credits: true,
    grain: 0.25,
    vignette: true,
  },
];

export const lyricLines = [
  { start: 0.0, end: 0.11, text: "Streetlights hum in a borrowed key" },
  { start: 0.12, end: 0.23, text: "and the city breathes in stereo" },
  { start: 0.24, end: 0.35, text: "every window is a frequency" },
  { start: 0.36, end: 0.47, text: "turn it up and let the static go" },
  { start: 0.52, end: 0.63, text: "Midnight static, hold me slow" },
  { start: 0.64, end: 0.75, text: "we are signal, we are glow" },
  { start: 0.76, end: 0.87, text: "seven megabytes of afterglow" },
  { start: 0.88, end: 0.99, text: "sing it soft and let it echo" },
];

export interface WordTiming {
  text: string;
  start: number;
  end: number;
}

export function timeWords(text: string, start: number, end: number): WordTiming[] {
  const words = text.split(" ");
  const weights = words.map((w) => w.length + 1.5);
  const total = weights.reduce((a, b) => a + b, 0);
  let cursor = start;
  return words.map((word, i) => {
    const span = ((end - start) * weights[i]) / total;
    const timing = { text: word, start: cursor, end: cursor + span };
    cursor += span;
    return timing;
  });
}

export const sectionMeta = [
  { id: "ram", label: "Memory" },
  { id: "colors", label: "Colors" },
  { id: "lyrics", label: "Lyrics" },
  { id: "cinema", label: "Cinema" },
  { id: "looks", label: "Looks" },
  { id: "density", label: "Density" },
  { id: "download", label: "Download" },
];
