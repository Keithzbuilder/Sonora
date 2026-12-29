import type { CoverVariant, Track } from "@/components/landing/data";

export type ImportProvider = "youtube" | "spotify";
export type ImportKind = "video" | "playlist" | "track" | "album";

export interface TrackSource {
  provider: ImportProvider;
  kind: ImportKind;
  id: string;
  url: string;
  embedUrl: string;
  uri: string;
  thumbnail?: string;
}

export interface ImportedTrack extends Track {
  source: TrackSource;
  addedAt: number;
  paletteFromImage: boolean;
}

export type ParseResult = { ok: true; source: TrackSource } | { ok: false; error: string };

export interface Palette {
  accent: string;
  accent2: string;
}

const YT_VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const YT_PLAYLIST_ID = /^[A-Za-z0-9_-]{12,}$/;
const YT_PLAYLIST_PREFIX = /^(PL|RD|UU|OLAK|LL|FL)[A-Za-z0-9_-]{10,}$/;
const SPOTIFY_ID = /^[A-Za-z0-9]{22}$/;
const HEX_COLOR = /^#[0-9a-f]{6}$/i;
const COVER_VARIANTS: CoverVariant[] = ["halo", "sunburst", "tide", "chrome", "drift", "velvet"];

const STORAGE_PREFIX = "sonora.library.v1.";
const MAX_TEXT = 120;

const INVALID_MESSAGE =
  "That link isn't a YouTube video, YouTube playlist, or Spotify track/playlist. Try youtube.com/watch?v=… or open.spotify.com/track/…";

function asImportKind(value: string): ImportKind | null {
  return value === "video" || value === "playlist" || value === "track" || value === "album" ? value : null;
}

function youtubeVideoSource(id: string): TrackSource {
  return {
    provider: "youtube",
    kind: "video",
    id,
    url: `https://www.youtube.com/watch?v=${id}`,
    embedUrl: `https://www.youtube.com/embed/${id}`,
    uri: id,
    thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
  };
}

function youtubePlaylistSource(id: string): TrackSource {
  return {
    provider: "youtube",
    kind: "playlist",
    id,
    url: `https://www.youtube.com/playlist?list=${id}`,
    embedUrl: `https://www.youtube.com/embed/videoseries?list=${id}`,
    uri: id,
  };
}

function spotifySource(kind: ImportKind, id: string): TrackSource {
  return {
    provider: "spotify",
    kind,
    id,
    url: `https://open.spotify.com/${kind}/${id}`,
    embedUrl: `https://open.spotify.com/embed/${kind}/${id}?utm_source=generator&theme=0`,
    uri: `spotify:${kind}:${id}`,
  };
}

export function trackIdForSource(source: TrackSource): string {
  return `${source.provider}-${source.kind}-${source.id}`;
}

function parseYouTubeUrl(url: URL): TrackSource | null {
  const host = url.hostname.toLowerCase().replace(/^(www|m|music)\./, "");
  const segments = url.pathname.split("/").filter(Boolean);

  if (host === "youtu.be") {
    const id = segments[0] ?? "";
    return YT_VIDEO_ID.test(id) ? youtubeVideoSource(id) : null;
  }

  if (host !== "youtube.com" && host !== "youtube-nocookie.com") return null;

  if (segments[0] === "watch") {
    const videoId = url.searchParams.get("v") ?? "";
    if (YT_VIDEO_ID.test(videoId)) return youtubeVideoSource(videoId);
    const list = url.searchParams.get("list") ?? "";
    return YT_PLAYLIST_ID.test(list) ? youtubePlaylistSource(list) : null;
  }

  if (segments[0] === "playlist") {
    const list = url.searchParams.get("list") ?? "";
    return YT_PLAYLIST_ID.test(list) ? youtubePlaylistSource(list) : null;
  }

  if (segments[0] === "embed" && segments[1] === "videoseries") {
    const list = url.searchParams.get("list") ?? "";
    return YT_PLAYLIST_ID.test(list) ? youtubePlaylistSource(list) : null;
  }

  if (
    segments[0] === "shorts" ||
    segments[0] === "embed" ||
    segments[0] === "live" ||
    segments[0] === "v"
  ) {
    const id = segments[1] ?? "";
    return YT_VIDEO_ID.test(id) ? youtubeVideoSource(id) : null;
  }

  return null;
}

function parseSpotifyUrl(url: URL): TrackSource | null {
  const host = url.hostname.toLowerCase().replace(/^(www|play)\./, "");
  if (host !== "open.spotify.com") return null;

  const segments = url.pathname.split("/").filter(Boolean);
  if (segments[0]?.startsWith("intl-")) segments.shift();
  if (segments[0] === "embed") segments.shift();

  const kind = asImportKind(segments[0] ?? "");
  const id = segments[1] ?? "";
  if (!kind || kind === "video" || !SPOTIFY_ID.test(id)) return null;
  return spotifySource(kind, id);
}

export function parseSourceInput(raw: string): ParseResult {
  const value = raw.trim();
  if (!value) return { ok: false, error: "Paste a YouTube or Spotify link or ID." };

  const uriMatch = /^spotify:(track|playlist|album):([A-Za-z0-9]{22})$/.exec(value);
  if (uriMatch) {
    const kind = asImportKind(uriMatch[1]);
    if (kind) return { ok: true, source: spotifySource(kind, uriMatch[2]) };
  }

  if (SPOTIFY_ID.test(value)) return { ok: true, source: spotifySource("track", value) };
  if (YT_VIDEO_ID.test(value)) return { ok: true, source: youtubeVideoSource(value) };
  if (YT_PLAYLIST_ID.test(value) && YT_PLAYLIST_PREFIX.test(value)) {
    return { ok: true, source: youtubePlaylistSource(value) };
  }

  let url: URL;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(value) ? value : `https://${value}`);
  } catch {
    return { ok: false, error: INVALID_MESSAGE };
  }

  const parsed = parseYouTubeUrl(url) ?? parseSpotifyUrl(url);
  if (!parsed) return { ok: false, error: INVALID_MESSAGE };
  return { ok: true, source: parsed };
}

export function sourceProviderLabel(provider: ImportProvider): string {
  return provider === "youtube" ? "YouTube" : "Spotify";
}

function cleanText(value: string, max = MAX_TEXT): string {
  return value.trim().replace(/\s+/g, " ").slice(0, max);
}

function hashString(input: string): number {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function hslToHex(hue: number, saturation: number, lightness: number): string {
  const s = Math.min(1, Math.max(0, saturation));
  const l = Math.min(1, Math.max(0, lightness));
  const chroma = (1 - Math.abs(2 * l - 1)) * s;
  const h = ((hue % 360) + 360) % 360;
  const x = chroma * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - chroma / 2;
  const [r, g, b] =
    h < 60
      ? [chroma, x, 0]
      : h < 120
        ? [x, chroma, 0]
        : h < 180
          ? [0, chroma, x]
          : h < 240
            ? [0, x, chroma]
            : h < 300
              ? [x, 0, chroma]
              : [chroma, 0, x];
  const toHex = (channel: number) =>
    Math.round((channel + m) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const lightness = (max + min) / 2;
  const delta = max - min;

  if (delta === 0) return [0, 0, lightness];

  const saturation = delta / (1 - Math.abs(2 * lightness - 1));
  let hue: number;
  if (max === red) hue = ((green - blue) / delta) % 6;
  else if (max === green) hue = (blue - red) / delta + 2;
  else hue = (red - green) / delta + 4;
  return [(hue * 60 + 360) % 360, saturation, lightness];
}

export function seedPalette(seed: string): Palette {
  const hash = hashString(seed);
  const hue = hash % 360;
  const hue2 = (hue + 44 + (hash % 51)) % 360;
  return {
    accent: hslToHex(hue, 0.78, 0.58),
    accent2: hslToHex(hue2, 0.82, 0.6),
  };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.decoding = "async";
    const timer = window.setTimeout(() => {
      image.onload = null;
      image.onerror = null;
      reject(new Error("Image timed out"));
    }, 8000);
    image.onload = () => {
      window.clearTimeout(timer);
      resolve(image);
    };
    image.onerror = () => {
      window.clearTimeout(timer);
      reject(new Error("Image failed to load"));
    };
    image.src = src;
  });
}

/**
 * Draws a cover image to a tiny canvas and ranks hue buckets so the ambient
 * glow picks up the artwork's dominant colors. Returns null when the host
 * blocks CORS reads (the caller then keeps its seeded palette).
 */
export async function paletteFromImage(url: string): Promise<Palette | null> {
  if (typeof window === "undefined" || typeof document === "undefined" || !url) return null;
  try {
    const image = await loadImage(url);
    const size = 40;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return null;
    context.drawImage(image, 0, 0, size, size);
    const { data } = context.getImageData(0, 0, size, size);

    const buckets = new Map<number, { r: number; g: number; b: number; weight: number }>();
    for (let index = 0; index < data.length; index += 4) {
      if (data[index + 3] < 128) continue;
      const r = data[index];
      const g = data[index + 1];
      const b = data[index + 2];
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const lightness = (max + min) / 510;
      if (lightness < 0.07 || lightness > 0.95) continue;
      const delta = max - min;
      const saturation = max === 0 ? 0 : delta / max;
      if (saturation < 0.08) continue;

      let hue: number;
      if (max === r) hue = ((g - b) / delta) % 6;
      else if (max === g) hue = (b - r) / delta + 2;
      else hue = (r - g) / delta + 4;
      hue = (hue * 60 + 360) % 360;

      const key = Math.floor(hue / 15) % 24;
      const weight = 0.3 + saturation * (1 - Math.abs(lightness - 0.5));
      const bucket = buckets.get(key) ?? { r: 0, g: 0, b: 0, weight: 0 };
      bucket.r += r * weight;
      bucket.g += g * weight;
      bucket.b += b * weight;
      bucket.weight += weight;
      buckets.set(key, bucket);
    }

    if (buckets.size === 0) return null;
    const ranked = [...buckets.entries()].sort((a, b) => b[1].weight - a[1].weight);
    const vivid = (bucket: { r: number; g: number; b: number; weight: number }, minSat: number) => {
      const [hue, saturation, lightness] = rgbToHsl(
        bucket.r / bucket.weight,
        bucket.g / bucket.weight,
        bucket.b / bucket.weight,
      );
      return hslToHex(hue, Math.max(saturation, minSat), Math.min(0.66, Math.max(0.46, lightness)));
    };

    const [topKey, topBucket] = ranked[0];
    const accent = vivid(topBucket, 0.58);
    const second = ranked.find(([key]) => {
      const distance = Math.abs(key - topKey);
      return Math.min(distance, 24 - distance) >= 5;
    });
    const firstHsl = rgbToHsl(
      topBucket.r / topBucket.weight,
      topBucket.g / topBucket.weight,
      topBucket.b / topBucket.weight,
    );
    const accent2 = second
      ? vivid(second[1], 0.58)
      : hslToHex((firstHsl[0] + 48) % 360, 0.78, 0.58);

    return { accent, accent2 };
  } catch {
    return null;
  }
}

interface SourceMetadata {
  title?: string;
  artist?: string;
  thumbnail?: string;
}

async function fetchJson(url: string, timeoutMs: number): Promise<Record<string, unknown> | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal, mode: "cors" });
    if (!response.ok) return null;
    return (await response.json()) as Record<string, unknown>;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

function parseSpotifyTitle(raw: string | undefined): { title?: string; artist?: string } {
  if (!raw) return {};
  const value = raw.replace(/\s*\|\s*Spotify\s*$/i, "").trim();
  const song = /^(.*?)\s+-\s+song and lyrics by\s+(.+)$/i.exec(value);
  if (song) return { title: song[1], artist: song[2] };
  const playlist = /^(.*?)\s+-\s+playlist by\s+(.+)$/i.exec(value);
  if (playlist) return { title: playlist[1], artist: playlist[2] };
  return { title: value };
}

export async function fetchSourceMetadata(source: TrackSource): Promise<SourceMetadata> {
  if (typeof window === "undefined") return {};
  if (source.provider === "youtube") {
    if (source.kind !== "video") return {};
    const data = await fetchJson(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(source.url)}&format=json`,
      5000,
    );
    if (!data) return {};
    return {
      title: typeof data.title === "string" ? data.title : undefined,
      artist: typeof data.author_name === "string" ? data.author_name : undefined,
      thumbnail: typeof data.thumbnail_url === "string" ? data.thumbnail_url : undefined,
    };
  }

  const data = await fetchJson(
    `https://open.spotify.com/oembed?url=${encodeURIComponent(source.url)}`,
    3500,
  );
  if (!data) return {};
  const parsed = parseSpotifyTitle(typeof data.title === "string" ? data.title : undefined);
  return {
    title: parsed.title,
    artist: parsed.artist,
    thumbnail: typeof data.thumbnail_url === "string" ? data.thumbnail_url : undefined,
  };
}

export async function buildImportedTrack(input: {
  source: TrackSource;
  titleOverride?: string;
  artistOverride?: string;
  coverOverride?: string;
}): Promise<ImportedTrack> {
  const { source } = input;
  const metadata = await fetchSourceMetadata(source);
  const providerLabel = sourceProviderLabel(source.provider);
  const cover =
    (input.coverOverride && /^https?:\/\//i.test(input.coverOverride) ? input.coverOverride.trim() : "") ||
    metadata.thumbnail ||
    source.thumbnail;

  const imagePalette = cover ? await paletteFromImage(cover) : null;
  const palette = imagePalette ?? seedPalette(`${source.provider}:${source.id}`);
  const variant = COVER_VARIANTS[hashString(`${source.provider}:${source.id}`) % COVER_VARIANTS.length];
  const kindLabel = source.kind === "playlist" ? "Playlist" : source.kind === "album" ? "Album" : null;

  const title =
    cleanText(input.titleOverride ?? "") ||
    cleanText(metadata.title ?? "") ||
    `${providerLabel} ${source.kind === "video" ? "video" : source.kind}`;
  const artist =
    cleanText(input.artistOverride ?? "") ||
    cleanText(metadata.artist ?? "") ||
    `${providerLabel}${kindLabel ? ` · ${kindLabel}` : ""}`;

  return {
    id: trackIdForSource(source),
    title,
    artist,
    album: `${providerLabel}${source.kind === "playlist" ? " playlist" : source.kind === "album" ? " album" : ""}`,
    duration: 0,
    tags: [providerLabel, kindLabel ?? "Imported"],
    cover: variant ?? "halo",
    accent: palette.accent,
    accent2: palette.accent2,
    thumbnail: cover || undefined,
    addedAt: Date.now(),
    paletteFromImage: Boolean(imagePalette),
    source,
  };
}

function storageKey(email: string): string {
  return `${STORAGE_PREFIX}${email.trim().toLowerCase()}`;
}

function sanitizeStoredTrack(raw: unknown): ImportedTrack | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  const rawSource = record.source;
  if (!rawSource || typeof rawSource !== "object") return null;
  const url = (rawSource as Record<string, unknown>).url;
  if (typeof url !== "string") return null;

  const parsed = parseSourceInput(url);
  if (!parsed.ok) return null;
  const source = parsed.source;
  const providerLabel = sourceProviderLabel(source.provider);
  const seed = seedPalette(`${source.provider}:${source.id}`);
  const kindLabel = source.kind === "playlist" ? "Playlist" : source.kind === "album" ? "Album" : null;

  const title =
    typeof record.title === "string" && record.title.trim()
      ? cleanText(record.title)
      : `${providerLabel} ${source.kind === "video" ? "video" : source.kind}`;
  const artist =
    typeof record.artist === "string" && record.artist.trim()
      ? cleanText(record.artist)
      : `${providerLabel}${kindLabel ? ` · ${kindLabel}` : ""}`;
  const thumbnail =
    typeof record.thumbnail === "string" && /^https?:\/\//i.test(record.thumbnail)
      ? record.thumbnail
      : source.thumbnail;

  return {
    id: trackIdForSource(source),
    title,
    artist,
    album: typeof record.album === "string" && record.album.trim() ? cleanText(record.album) : providerLabel,
    duration:
      typeof record.duration === "number" && Number.isFinite(record.duration) && record.duration > 0
        ? record.duration
        : 0,
    tags: [providerLabel, kindLabel ?? "Imported"],
    cover:
      typeof record.cover === "string" && (COVER_VARIANTS as string[]).includes(record.cover)
        ? (record.cover as CoverVariant)
        : (COVER_VARIANTS[hashString(`${source.provider}:${source.id}`) % COVER_VARIANTS.length] ?? "halo"),
    accent: typeof record.accent === "string" && HEX_COLOR.test(record.accent) ? record.accent : seed.accent,
    accent2:
      typeof record.accent2 === "string" && HEX_COLOR.test(record.accent2) ? record.accent2 : seed.accent2,
    thumbnail: thumbnail || undefined,
    addedAt:
      typeof record.addedAt === "number" && Number.isFinite(record.addedAt) ? record.addedAt : Date.now(),
    paletteFromImage: record.paletteFromImage === true,
    source,
  };
}

export function loadImportedTracks(email: string): ImportedTrack[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(storageKey(email));
    if (raw === null) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const tracks: ImportedTrack[] = [];
    for (const item of parsed) {
      const track = sanitizeStoredTrack(item);
      if (!track || seen.has(track.id)) continue;
      seen.add(track.id);
      tracks.push(track);
    }
    return tracks;
  } catch {
    return [];
  }
}

export function saveImportedTracks(email: string, tracks: ImportedTrack[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey(email), JSON.stringify(tracks));
  } catch {
    // The library stays in memory when storage is blocked.
  }
}

export function moveImportedTracks(previousEmail: string, nextEmail: string, tracks: ImportedTrack[]): void {
  saveImportedTracks(nextEmail, tracks);
  if (typeof window === "undefined") return;
  if (previousEmail.trim().toLowerCase() === nextEmail.trim().toLowerCase()) return;
  try {
    window.localStorage.removeItem(storageKey(previousEmail));
  } catch {
    // Leave the old copy behind when storage is blocked.
  }
}

let registry: ImportedTrack[] = [];

export function setImportedTrackRegistry(tracks: ImportedTrack[]): void {
  registry = tracks;
}

export function getImportedTracks(): ImportedTrack[] {
  return registry;
}

export function findImportedTrack(id: string): ImportedTrack | undefined {
  return registry.find((track) => track.id === id);
}

export function isImportedTrack(track: Track): track is ImportedTrack {
  return "source" in track;
}
