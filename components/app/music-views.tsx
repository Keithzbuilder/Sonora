"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Clock, FolderOpen, Heart, ListPlus, Pause, Play, Search, Trash2 } from "lucide-react";
import { CoverArt } from "@/components/landing/cover-art";
import { categories, tracks, type Track } from "@/components/landing/data";
import { formatTime } from "@/components/landing/use-mock-playback";
import { AddSongButton } from "@/components/app/add-song-dialog";
import { catalog, localTracks, trackById } from "@/components/app/app-data";
import { cn } from "@/lib/cn";
import type { ImportedTrack } from "@/lib/imported-tracks";
import { firstName, type SonoraUser } from "@/lib/session";

export interface TrackInteraction {
  currentId: string;
  playing: boolean;
  likedIds: string[];
  onActivate: (track: Track) => void;
  onToggleLike: (track: Track) => void;
  onAddToPlaylist?: (track: Track) => void;
}

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 5) return "Good night";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function ViewHeading({
  eyebrow,
  title,
  lede,
  action,
}: {
  eyebrow: string;
  title: string;
  lede: string;
  action?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-muted">{eyebrow}</p>
        <h2 className="mt-2.5 font-serif text-[clamp(2rem,4.4vw,3.2rem)] leading-[1.02] text-foreground">
          {title}
        </h2>
        <p className="mt-2.5 max-w-[60ch] text-[14px] leading-relaxed text-muted text-pretty">{lede}</p>
      </div>
      {action}
    </header>
  );
}

function EmptyState({ icon, title, hint }: { icon: ReactNode; title: string; hint: string }) {
  return (
    <div className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-14 text-center">
      <span className="flex size-12 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-muted">
        {icon}
      </span>
      <p className="mt-4 text-[15px] font-semibold text-foreground">{title}</p>
      <p className="mt-1.5 max-w-[42ch] text-[13px] leading-relaxed text-muted text-pretty">{hint}</p>
    </div>
  );
}

function Equalizer() {
  return (
    <span className="flex h-4 items-end gap-[3px]" aria-hidden="true">
      {[60, 100, 75, 45].map((height, index) => (
        <span
          key={index}
          className="eq-bar w-[3px] rounded-full bg-white"
          style={{ height: `${height}%`, animationDelay: `${index * 0.12}s` }}
        />
      ))}
    </span>
  );
}

export function TrackCard({
  track,
  interaction,
}: {
  track: Track;
  interaction: TrackInteraction;
}) {
  const isCurrent = interaction.currentId === track.id;
  const isPlaying = isCurrent && interaction.playing;
  const liked = interaction.likedIds.includes(track.id);

  return (
    <div className="group relative">
      <button
        type="button"
        onClick={() => interaction.onActivate(track)}
        aria-label={
          isPlaying ? `Pause ${track.title} by ${track.artist}` : `Play ${track.title} by ${track.artist}`
        }
        className="block w-full text-left"
      >
        <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] shadow-[0_18px_40px_-22px_rgba(0,0,0,0.95)] transition duration-300 group-hover:-translate-y-1 group-hover:border-white/20">
          <CoverArt
            variant={track.cover}
            accent={track.accent}
            accent2={track.accent2}
            src={track.thumbnail}
            className="aspect-square w-full"
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
          />
          {isPlaying && (
            <span className="absolute left-3 top-3 rounded-full bg-black/40 p-1.5 backdrop-blur-sm">
              <Equalizer />
            </span>
          )}
          <span
            aria-hidden="true"
            className={cn(
              "absolute bottom-3 right-3 flex size-10 items-center justify-center rounded-full bg-white text-black shadow-xl transition duration-300",
              isPlaying
                ? "translate-y-0 opacity-100"
                : "translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100",
            )}
          >
            {isPlaying ? (
              <Pause className="size-4 fill-current" />
            ) : (
              <Play className="size-4 translate-x-[1px] fill-current" />
            )}
          </span>
        </div>
        <p
          className={cn(
            "mt-2.5 truncate text-[13.5px] font-semibold tracking-[-0.01em]",
            isCurrent ? "text-aqua" : "text-foreground",
          )}
        >
          {track.title}
        </p>
        <p className="truncate text-[12px] text-muted">{track.artist}</p>
      </button>

      <button
        type="button"
        onClick={() => interaction.onToggleLike(track)}
        aria-pressed={liked}
        aria-label={liked ? `Remove ${track.title} from Liked Songs` : `Save ${track.title} to Liked Songs`}
        className={cn(
          "absolute right-2 top-2 flex size-8 items-center justify-center rounded-full border border-white/10 bg-black/45 backdrop-blur-md transition hover:border-white/30",
          liked ? "text-flare" : "text-white/70 hover:text-white",
        )}
      >
        <Heart className={cn("size-3.5", liked && "fill-current")} aria-hidden="true" />
      </button>

      {interaction.onAddToPlaylist && (
        <button
          type="button"
          onClick={() => interaction.onAddToPlaylist?.(track)}
          aria-label={`Add ${track.title} to a playlist`}
          className="absolute right-2 top-12 flex size-8 items-center justify-center rounded-full border border-white/10 bg-black/45 text-white/70 backdrop-blur-md transition hover:border-white/30 hover:text-white sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
        >
          <ListPlus className="size-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function TrackRow({
  track,
  interaction,
  action,
}: {
  track: Track;
  interaction: TrackInteraction;
  action?: ReactNode;
}) {
  const isCurrent = interaction.currentId === track.id;
  const isPlaying = isCurrent && interaction.playing;
  const liked = interaction.likedIds.includes(track.id);

  return (
    <li className="group flex items-center gap-3 rounded-2xl border border-transparent px-2.5 py-2 transition hover:border-white/[0.07] hover:bg-white/[0.04] sm:px-3">
      <button
        type="button"
        onClick={() => interaction.onActivate(track)}
        aria-label={
          isPlaying ? `Pause ${track.title} by ${track.artist}` : `Play ${track.title} by ${track.artist}`
        }
        className="relative size-11 shrink-0 overflow-hidden rounded-xl border border-white/10"
      >
        <CoverArt
          variant={track.cover}
          accent={track.accent}
          accent2={track.accent2}
          src={track.thumbnail}
          className="size-full"
        />
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-0 flex items-center justify-center bg-black/45 text-white transition",
            isPlaying || isCurrent ? "opacity-100" : "opacity-0 group-hover:opacity-100",
          )}
        >
          {isPlaying ? <Pause className="size-4 fill-current" /> : <Play className="size-4 fill-current" />}
        </span>
      </button>

      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={() => interaction.onActivate(track)}
          className={cn(
            "block max-w-full truncate text-left text-[13.5px] font-medium transition hover:underline",
            isCurrent ? "text-aqua" : "text-foreground",
          )}
        >
          {track.title}
        </button>
        <p className="truncate text-[12px] text-muted">
          {track.artist} <span className="text-foreground/25">·</span> {track.album}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
        {action}

        {interaction.onAddToPlaylist && (
          <button
            type="button"
            onClick={() => interaction.onAddToPlaylist?.(track)}
            aria-label={`Add ${track.title} to a playlist`}
            className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted transition hover:text-foreground"
          >
            <ListPlus className="size-4" aria-hidden="true" />
          </button>
        )}

        <span className="hidden w-10 text-right text-[12px] tabular-nums text-muted sm:block">
          {track.duration > 0 ? formatTime(track.duration) : "—"}
        </span>

        <button
          type="button"
          onClick={() => interaction.onToggleLike(track)}
          aria-pressed={liked}
          aria-label={liked ? `Remove ${track.title} from Liked Songs` : `Save ${track.title} to Liked Songs`}
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-full transition",
            liked ? "text-flare" : "text-muted hover:text-foreground",
          )}
        >
          <Heart className={cn("size-4", liked && "fill-current")} aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}

export function HomeView({
  user,
  recentIds,
  interaction,
  onAddSong,
}: {
  user: SonoraUser;
  recentIds: string[];
  interaction: TrackInteraction;
  onAddSong?: () => void;
}) {
  const [category, setCategory] = useState("All");
  const list = category === "All" ? tracks : tracks.filter((track) => track.tags.includes(category));
  const recents = recentIds
    .map((id) => trackById(id))
    .filter((track): track is Track => Boolean(track))
    .slice(0, 4);

  return (
    <div className="pb-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-muted">Your music</p>
          <h2 className="mt-3 font-serif text-[clamp(2.3rem,5vw,3.7rem)] leading-[1.02] text-foreground">
            {greeting()}, <span className="italic">{firstName(user.name)}</span>
          </h2>
          <p className="mt-3 max-w-[54ch] text-[14px] leading-relaxed text-muted text-pretty">
            Everything below fits in 7 MB of RAM. Tap a cover to play — the room takes its colors from the
            artwork.
          </p>
        </div>
        {onAddSong && <AddSongButton onClick={onAddSong} />}
      </div>

      <div role="group" aria-label="Filter tracks" className="mt-6 flex flex-wrap gap-2">
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={category === item}
            onClick={() => setCategory(item)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition",
              category === item
                ? "bg-foreground text-background"
                : "border border-white/10 bg-white/[0.03] text-muted hover:border-white/20 hover:text-foreground",
            )}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {list.map((track) => (
          <TrackCard key={track.id} track={track} interaction={interaction} />
        ))}
      </div>

      {recents.length > 0 && (
        <section aria-label="Recently played" className="mt-10">
          <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">Jump back in</h3>
          <ul className="mt-3 flex flex-col gap-0.5">
            {recents.map((track) => (
              <TrackRow key={track.id} track={track} interaction={interaction} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export function LibraryView({
  interaction,
  importedTracks,
  onAddSong,
  onRemoveImported,
}: {
  interaction: TrackInteraction;
  importedTracks: ImportedTrack[];
  onAddSong?: () => void;
  onRemoveImported?: (trackId: string) => void;
}) {
  return (
    <div className="pb-14">
      <ViewHeading
        eyebrow="Collection"
        title="Your Library"
        lede="Tracks from the Sonora catalogue, files read straight from disk, and anything you import from YouTube or Spotify. Imported songs stay on this device."
        action={onAddSong ? <AddSongButton onClick={onAddSong} variant="primary" /> : undefined}
      />

      {importedTracks.length > 0 && (
        <section aria-label="Imported songs" className="mt-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
              Imported from YouTube &amp; Spotify
            </h3>
            <span className="text-[12px] tabular-nums text-muted">
              {importedTracks.length} {importedTracks.length === 1 ? "song" : "songs"} saved on this device
            </span>
          </div>
          <ul className="mt-3 flex flex-col gap-0.5">
            {importedTracks.map((track) => (
              <TrackRow
                key={track.id}
                track={track}
                interaction={interaction}
                action={
                  onRemoveImported ? (
                    <button
                      type="button"
                      onClick={() => onRemoveImported(track.id)}
                      aria-label={`Remove ${track.title} from your library`}
                      className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted transition hover:text-crimson"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  ) : undefined
                }
              />
            ))}
          </ul>
        </section>
      )}

      {importedTracks.length === 0 && onAddSong && (
        <section
          aria-label="Import songs"
          className="mt-7 flex flex-col items-start gap-3 rounded-3xl border border-dashed border-white/10 bg-white/[0.02] px-5 py-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="text-[14px] font-semibold text-foreground">Bring your own links</p>
            <p className="mt-1 max-w-[52ch] text-[13px] leading-relaxed text-muted text-pretty">
              Paste a YouTube or Spotify link and it lands here, playable from Sonora&apos;s transport bar
              with cover-matched glow.
            </p>
          </div>
          <AddSongButton onClick={onAddSong} />
        </section>
      )}

      <h3 className="mt-8 text-[15px] font-semibold tracking-[-0.01em] text-foreground">
        Sonora catalogue &amp; local files
      </h3>
      <ul className="mt-3 flex flex-col gap-0.5">
        {catalog.map((track) => (
          <TrackRow key={track.id} track={track} interaction={interaction} />
        ))}
      </ul>
    </div>
  );
}

export function LikedView({ interaction }: { interaction: TrackInteraction }) {
  const liked = interaction.likedIds
    .map((id) => trackById(id))
    .filter((track): track is Track => Boolean(track));

  return (
    <div className="pb-14">
      <ViewHeading
        eyebrow="Collection"
        title="Liked Songs"
        lede={
          liked.length > 0
            ? `${liked.length} ${liked.length === 1 ? "song" : "songs"} you keep close. Hearts sync from the player bar and every track list.`
            : "Tap the heart on any track and it will land here."
        }
      />
      {liked.length > 0 ? (
        <ul className="mt-6 flex flex-col gap-0.5">
          {liked.map((track) => (
            <TrackRow key={track.id} track={track} interaction={interaction} />
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={<Heart className="size-5" aria-hidden="true" />}
          title="Nothing liked yet"
          hint="Tap the heart on any track — in the player bar or a track list — and it will show up here."
        />
      )}
    </div>
  );
}

export function RecentsView({
  recentIds,
  interaction,
}: {
  recentIds: string[];
  interaction: TrackInteraction;
}) {
  const recents = recentIds
    .map((id) => trackById(id))
    .filter((track): track is Track => Boolean(track));

  return (
    <div className="pb-14">
      <ViewHeading
        eyebrow="Collection"
        title="Recents"
        lede="Every track you have started this session, newest first. Sonora keeps this list in memory — about 2 KB."
      />
      {recents.length > 0 ? (
        <ul className="mt-6 flex flex-col gap-0.5">
          {recents.map((track) => (
            <TrackRow key={track.id} track={track} interaction={interaction} />
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={<Clock className="size-5" aria-hidden="true" />}
          title="No listening history yet"
          hint="Play something from Music, Search, or your Library and it will appear here."
        />
      )}
    </div>
  );
}

export function LocalView({ interaction }: { interaction: TrackInteraction }) {
  return (
    <div className="pb-14">
      <ViewHeading
        eyebrow="Collection"
        title="Local Files"
        lede="Read from ~/Music on this machine. Nothing is uploaded, scanned, or indexed anywhere."
      />
      <ul className="mt-6 flex flex-col gap-0.5">
        {localTracks.map((track) => (
          <TrackRow key={track.id} track={track} interaction={interaction} />
        ))}
      </ul>
      <p className="mt-5 text-[12px] leading-relaxed text-muted">
        Watching 1 folder <span className="text-foreground/40">·</span> 4 files{" "}
        <span className="text-foreground/40">·</span> playable offline
      </p>
    </div>
  );
}

export function SearchView({
  interaction,
  importedTracks,
  onAddSong,
}: {
  interaction: TrackInteraction;
  importedTracks: ImportedTrack[];
  onAddSong?: () => void;
}) {
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("All");
  const trimmed = query.trim().toLowerCase();

  const results = useMemo(() => {
    const pool: Track[] = [...importedTracks, ...catalog];
    return pool.filter((track) => {
      const matchesTag = tag === "All" || track.tags.includes(tag);
      if (!matchesTag) return false;
      if (!trimmed) return true;
      return [track.title, track.artist, track.album, ...track.tags].some((value) =>
        value.toLowerCase().includes(trimmed),
      );
    });
  }, [tag, trimmed, importedTracks]);

  return (
    <div className="pb-14">
      <ViewHeading
        eyebrow="Find anything"
        title="Search"
        lede="Filter the whole library locally — catalogue, local files, and your YouTube and Spotify imports."
        action={onAddSong ? <AddSongButton onClick={onAddSong} variant="primary" /> : undefined}
      />

      <div className="relative mt-6 max-w-[560px]">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Tracks, artists, albums…"
          aria-label="Search your library"
          className="h-12 w-full rounded-full border border-white/10 bg-white/[0.04] pl-11 pr-4 text-[14px] text-foreground outline-none transition placeholder:text-muted/60 focus:border-white/30 focus:bg-white/[0.07]"
        />
      </div>

      <div role="group" aria-label="Filter by mood" className="mt-4 flex flex-wrap gap-2">
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={tag === item}
            onClick={() => setTag(item)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition",
              tag === item
                ? "bg-foreground text-background"
                : "border border-white/10 bg-white/[0.03] text-muted hover:border-white/20 hover:text-foreground",
            )}
          >
            {item}
          </button>
        ))}
      </div>

      <p className="mt-6 text-[12px] uppercase tracking-[0.2em] text-muted" role="status">
        {results.length} {results.length === 1 ? "result" : "results"}
        {trimmed ? ` for “${query.trim()}”` : ""}
      </p>

      {results.length > 0 ? (
        <ul className="mt-3 flex flex-col gap-0.5">
          {results.map((track) => (
            <TrackRow key={track.id} track={track} interaction={interaction} />
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={<Search className="size-5" aria-hidden="true" />}
          title="No matches"
          hint="Try an artist like Iona Marsh, an album like Afterglow, or clear the mood filter."
        />
      )}

      <p className="mt-6 flex items-center gap-2 text-[12px] text-muted">
        <FolderOpen className="size-3.5" aria-hidden="true" />
        Local files and imported songs are searched alongside your catalogue.
      </p>
    </div>
  );
}
