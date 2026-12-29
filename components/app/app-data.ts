import { tracks, type Track } from "@/components/landing/data";
import { findImportedTrack } from "@/lib/imported-tracks";

export type AppView =
  | "home"
  | "library"
  | "playlists"
  | "playlist"
  | "liked"
  | "recents"
  | "local"
  | "search"
  | "cinema"
  | "downloads"
  | "settings";

export const viewTitles: Record<AppView, string> = {
  home: "Music",
  library: "Library",
  playlists: "Playlists",
  playlist: "Playlist",
  liked: "Liked Songs",
  recents: "Recents",
  local: "Local Files",
  search: "Search",
  cinema: "Cinema & Themes",
  downloads: "Downloads",
  settings: "Settings",
};

export const localTracks: Track[] = [
  {
    id: "local-afterglow-live",
    title: "Afterglow (Live at KEXP)",
    artist: "Iona Marsh",
    album: "Local Files",
    duration: 262,
    tags: ["Local"],
    cover: "halo",
    accent: "#8b5cf6",
    accent2: "#22d3ee",
  },
  {
    id: "local-rainy-tape",
    title: "Rainy Window Tape",
    artist: "Unknown Artist",
    album: "~/Music/Field Recordings",
    duration: 188,
    tags: ["Local"],
    cover: "drift",
    accent: "#0ea5e9",
    accent2: "#a78bfa",
  },
  {
    id: "local-sunroom-demo",
    title: "Sunroom (Demo)",
    artist: "Palma Vista",
    album: "~/Music/Demos",
    duration: 157,
    tags: ["Local"],
    cover: "sunburst",
    accent: "#f59e0b",
    accent2: "#fb7185",
  },
  {
    id: "local-nightporter-alt",
    title: "Nightporter (Alt Take)",
    artist: "Vale Hotel",
    album: "~/Music/Demos",
    duration: 203,
    tags: ["Local"],
    cover: "chrome",
    accent: "#7c3aed",
    accent2: "#f472b6",
  },
];

export const catalog: Track[] = [...tracks, ...localTracks];

export function trackById(id: string | null): Track | undefined {
  if (!id) return undefined;
  return catalog.find((track) => track.id === id) ?? findImportedTrack(id);
}

export function trackSizeMb(track: Track): number {
  return Math.round(track.duration * 0.062 * 10) / 10;
}

export interface InstallerOption {
  id: "windows" | "macos";
  name: string;
  meta: string;
  fileName: string;
  sizeMb: number;
}

export const installers: InstallerOption[] = [
  {
    id: "windows",
    name: "Sonora for Windows",
    meta: "Windows 10 / 11 · 64-bit",
    fileName: "Sonora-0.9.2-win64.exe",
    sizeMb: 7.0,
  },
  {
    id: "macos",
    name: "Sonora for macOS",
    meta: "macOS 13+ · Apple silicon & Intel",
    fileName: "Sonora-0.9.2-universal.dmg",
    sizeMb: 6.6,
  },
];
