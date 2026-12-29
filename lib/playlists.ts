import { catalog, trackById } from "@/components/app/app-data";
import type { Track } from "@/components/landing/data";

export interface Playlist {
  id: string;
  name: string;
  description: string;
  trackIds: string[];
  createdAt: number;
  updatedAt: number;
}

export const MAX_PLAYLIST_NAME = 48;
export const MAX_PLAYLIST_DESCRIPTION = 120;

const STORAGE_PREFIX = "sonora.playlists.v1.";
const catalogTrackIds = new Set(catalog.map((track) => track.id));

function isKnownTrackId(id: string): boolean {
  return catalogTrackIds.has(id) || Boolean(trackById(id));
}

function storageKey(email: string): string {
  return `${STORAGE_PREFIX}${email.trim().toLowerCase()}`;
}

export function cleanPlaylistName(value: string): string {
  return value.trim().replace(/\s+/g, " ").slice(0, MAX_PLAYLIST_NAME);
}

export function cleanPlaylistDescription(value: string): string {
  return value.trim().replace(/\s+/g, " ").slice(0, MAX_PLAYLIST_DESCRIPTION);
}

function sanitizeTrackIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const ids: string[] = [];
  for (const item of value) {
    if (typeof item === "string" && isKnownTrackId(item) && !seen.has(item)) {
      seen.add(item);
      ids.push(item);
    }
  }
  return ids;
}

function createPlaylistId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `pl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function newPlaylist(name: string, description = "", trackIds: string[] = []): Playlist {
  const now = Date.now();
  return {
    id: createPlaylistId(),
    name: cleanPlaylistName(name),
    description: cleanPlaylistDescription(description),
    trackIds: sanitizeTrackIds(trackIds),
    createdAt: now,
    updatedAt: now,
  };
}

function sanitizePlaylists(raw: unknown): Playlist[] {
  if (!Array.isArray(raw)) return [];
  const seenIds = new Set<string>();
  const playlists: Playlist[] = [];

  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    if (typeof record.id !== "string" || !record.id || seenIds.has(record.id)) continue;
    const name = typeof record.name === "string" ? cleanPlaylistName(record.name) : "";
    if (!name) continue;

    seenIds.add(record.id);
    const createdAt =
      typeof record.createdAt === "number" && Number.isFinite(record.createdAt)
        ? record.createdAt
        : Date.now();
    const updatedAt =
      typeof record.updatedAt === "number" && Number.isFinite(record.updatedAt)
        ? record.updatedAt
        : createdAt;

    playlists.push({
      id: record.id,
      name,
      description:
        typeof record.description === "string" ? cleanPlaylistDescription(record.description) : "",
      trackIds: sanitizeTrackIds(record.trackIds),
      createdAt,
      updatedAt,
    });
  }

  return playlists;
}

function starterPlaylists(): Playlist[] {
  const now = Date.now();
  return [
    {
      id: "starter-late-night-drive",
      name: "Late Night Drive",
      description: "Synth and slow-burn tracks for the long way home.",
      trackIds: ["midnight-static", "chrome-tears", "velvet-static", "soft-collapse", "salt-and-signal"],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "starter-sunroom-sunday",
      name: "Sunroom Sunday",
      description: "Jazz, lo-fi and a demo recorded in the next room.",
      trackIds: ["citrus-halo", "salt-and-signal", "soft-collapse", "local-sunroom-demo"],
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export function loadPlaylists(email: string): Playlist[] {
  if (typeof window === "undefined") return starterPlaylists();
  try {
    const raw = window.localStorage.getItem(storageKey(email));
    if (raw === null) return starterPlaylists();
    return sanitizePlaylists(JSON.parse(raw));
  } catch {
    return starterPlaylists();
  }
}

export function savePlaylists(email: string, playlists: Playlist[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey(email), JSON.stringify(playlists));
  } catch {
    // Playlists stay in memory when storage is blocked.
  }
}

export function movePlaylists(previousEmail: string, nextEmail: string, playlists: Playlist[]): void {
  savePlaylists(nextEmail, playlists);
  if (typeof window === "undefined") return;
  if (previousEmail.trim().toLowerCase() === nextEmail.trim().toLowerCase()) return;
  try {
    window.localStorage.removeItem(storageKey(previousEmail));
  } catch {
    // Leave the old copy behind when storage is blocked.
  }
}

export function playlistTracks(playlist: Playlist): Track[] {
  return playlist.trackIds
    .map((id) => trackById(id))
    .filter((track): track is Track => Boolean(track));
}

export function playlistDuration(playlist: Playlist): number {
  return playlistTracks(playlist).reduce((total, track) => total + track.duration, 0);
}

export function formatRuntime(seconds: number): string {
  if (seconds <= 0) return "0 min";
  const minutes = Math.round(seconds / 60);
  if (minutes < 1) return "<1 min";
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} hr` : `${hours} hr ${rest} min`;
}
