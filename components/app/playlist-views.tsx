"use client";

import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ListMusic,
  Pause,
  Pencil,
  Play,
  Plus,
  Shuffle,
  Trash2,
  X,
} from "lucide-react";
import { CoverArt } from "@/components/landing/cover-art";
import { TrackRow, type TrackInteraction } from "@/components/app/music-views";
import { cn } from "@/lib/cn";
import {
  formatRuntime,
  playlistTracks,
  type Playlist,
} from "@/lib/playlists";

export function PlaylistCover({ playlist, className }: { playlist: Playlist; className?: string }) {
  const tracks = playlistTracks(playlist).slice(0, 4);

  return (
    <div className={cn("relative overflow-hidden", className)} aria-hidden="true">
      {tracks.length === 0 ? (
        <div className="flex size-full items-center justify-center bg-[radial-gradient(120%_120%_at_20%_10%,rgba(139,92,246,0.5),rgba(11,11,17,1)_62%)]">
          <ListMusic className="size-8 text-foreground/55" />
        </div>
      ) : tracks.length === 1 ? (
        <CoverArt
          variant={tracks[0].cover}
          accent={tracks[0].accent}
          accent2={tracks[0].accent2}
          src={tracks[0].thumbnail}
          className="size-full"
        />
      ) : (
        <div
          className={cn(
            "grid size-full grid-cols-2 gap-px bg-black/60",
            tracks.length === 2 ? "grid-rows-1" : "grid-rows-2",
          )}
        >
          {tracks.length >= 3 ? (
            Array.from({ length: 4 }).map((_, index) => {
              const track = tracks[index];
              return track ? (
                <CoverArt
                  key={index}
                  variant={track.cover}
                  accent={track.accent}
                  accent2={track.accent2}
                  src={track.thumbnail}
                  className="size-full"
                  grain={false}
                />
              ) : (
                <span key={index} className="block size-full bg-white/[0.06]" />
              );
            })
          ) : (
            tracks.map((track) => (
              <CoverArt
                key={track.id}
                variant={track.cover}
                accent={track.accent}
                accent2={track.accent2}
                src={track.thumbnail}
                className="size-full"
                grain={false}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}

export function PlaylistsView({
  playlists,
  queuePlaylistId,
  onOpen,
  onPlayPlaylist,
  onCreate,
}: {
  playlists: Playlist[];
  queuePlaylistId: string | null;
  onOpen: (id: string) => void;
  onPlayPlaylist: (id: string) => void;
  onCreate: () => void;
}) {
  return (
    <div className="pb-14">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-muted">Collection</p>
          <h2 className="mt-2.5 font-serif text-[clamp(2rem,4.4vw,3.2rem)] leading-[1.02] text-foreground">
            Playlists
          </h2>
          <p className="mt-2.5 max-w-[60ch] text-[14px] leading-relaxed text-muted text-pretty">
            Build your own sets from the catalogue and local files. Playlists stay on this device
            with your account and update as you edit them.
          </p>
        </div>
        <button
          type="button"
          onClick={onCreate}
          className="flex h-10 items-center gap-2 rounded-full bg-foreground px-4 text-[13px] font-semibold text-background transition hover:bg-white"
        >
          <Plus className="size-4" aria-hidden="true" />
          New playlist
        </button>
      </header>

      {playlists.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-14 text-center">
          <span className="flex size-12 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-muted">
            <ListMusic className="size-5" aria-hidden="true" />
          </span>
          <p className="mt-4 text-[15px] font-semibold text-foreground">No playlists yet</p>
          <p className="mt-1.5 max-w-[42ch] text-[13px] leading-relaxed text-muted text-pretty">
            Start with a name, then add tracks from the catalogue or your local files.
          </p>
          <button
            type="button"
            onClick={onCreate}
            className="mt-5 flex h-10 items-center gap-2 rounded-full bg-foreground px-4 text-[13px] font-semibold text-background transition hover:bg-white"
          >
            <Plus className="size-4" aria-hidden="true" />
            Create a playlist
          </button>
        </div>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {playlists.map((playlist) => {
            const tracks = playlistTracks(playlist);
            const isQueue = queuePlaylistId === playlist.id;
            const empty = tracks.length === 0;

            return (
              <li key={playlist.id} className="group">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => onOpen(playlist.id)}
                    aria-label={`Open playlist ${playlist.name}`}
                    className="block w-full text-left"
                  >
                    <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] shadow-[0_18px_40px_-22px_rgba(0,0,0,0.95)] transition duration-300 group-hover:-translate-y-1 group-hover:border-white/20">
                      <PlaylistCover playlist={playlist} className="aspect-square w-full" />
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
                      />
                      {isQueue && (
                        <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/50 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-foreground backdrop-blur-md">
                          Queue
                        </span>
                      )}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onPlayPlaylist(playlist.id)}
                    disabled={empty}
                    aria-label={`Play ${playlist.name}`}
                    className={cn(
                      "absolute bottom-3 right-3 flex size-10 items-center justify-center rounded-full bg-white text-black shadow-xl transition duration-300 hover:scale-105",
                      empty
                        ? "pointer-events-none opacity-0"
                        : "opacity-100 sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:focus-visible:translate-y-0 sm:focus-visible:opacity-100",
                    )}
                  >
                    <Play className="size-4 translate-x-[1px] fill-current" aria-hidden="true" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onOpen(playlist.id)}
                  className="mt-2.5 block w-full truncate text-left text-[13.5px] font-semibold tracking-[-0.01em] text-foreground transition hover:underline"
                >
                  {playlist.name}
                </button>
                <p className="truncate text-[12px] text-muted">
                  {empty
                    ? "Empty playlist"
                    : `${tracks.length} ${tracks.length === 1 ? "song" : "songs"} · ${formatRuntime(
                        tracks.reduce((total, track) => total + track.duration, 0),
                      )}`}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function PlaylistView({
  playlist,
  interaction,
  queueActive,
  playing,
  onBack,
  onPlay,
  onShuffle,
  onAddTracks,
  onRename,
  onDelete,
  onRemoveTrack,
  onMoveTrack,
}: {
  playlist: Playlist;
  interaction: TrackInteraction;
  queueActive: boolean;
  playing: boolean;
  onBack: () => void;
  onPlay: () => void;
  onShuffle: () => void;
  onAddTracks: () => void;
  onRename: () => void;
  onDelete: () => void;
  onRemoveTrack: (trackId: string) => void;
  onMoveTrack: (trackId: string, direction: -1 | 1) => void;
}) {
  const tracks = playlistTracks(playlist);
  const empty = tracks.length === 0;
  const totalSeconds = tracks.reduce((total, track) => total + track.duration, 0);
  const showPause = queueActive && playing;

  return (
    <div className="pb-14">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded-full text-[12.5px] font-medium text-muted transition hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        All playlists
      </button>

      <header className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-end">
        <PlaylistCover
          playlist={playlist}
          className="aspect-square w-[168px] shrink-0 self-start rounded-2xl border border-white/10 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.95)] sm:w-[200px]"
        />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-muted">Playlist</p>
          <h2 className="mt-2 font-serif text-[clamp(2rem,4.6vw,3.3rem)] leading-[1.02] text-foreground text-balance">
            {playlist.name}
          </h2>
          {playlist.description && (
            <p className="mt-2.5 max-w-[58ch] text-[14px] leading-relaxed text-muted text-pretty">
              {playlist.description}
            </p>
          )}
          <p className="mt-2 text-[12.5px] text-muted">
            {empty
              ? "No tracks yet"
              : `${tracks.length} ${tracks.length === 1 ? "song" : "songs"} · ${formatRuntime(totalSeconds)}`}
            <span className="mx-1.5 text-foreground/30">·</span>
            {queueActive ? "Playing from this playlist" : "Saved to this device"}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onPlay}
              disabled={empty}
              className="flex h-10 items-center gap-2 rounded-full bg-foreground px-5 text-[13px] font-semibold text-background transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              {showPause ? (
                <Pause className="size-4 fill-current" aria-hidden="true" />
              ) : (
                <Play className="size-4 translate-x-[1px] fill-current" aria-hidden="true" />
              )}
              {showPause ? "Pause" : "Play"}
            </button>
            <button
              type="button"
              onClick={onShuffle}
              disabled={empty}
              className="flex h-10 items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-4 text-[13px] font-medium text-foreground transition hover:border-white/25 hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Shuffle className="size-4" aria-hidden="true" />
              Shuffle
            </button>
            <button
              type="button"
              onClick={onAddTracks}
              className="flex h-10 items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-4 text-[13px] font-medium text-foreground transition hover:border-white/25 hover:bg-white/[0.08]"
            >
              <Plus className="size-4" aria-hidden="true" />
              Add tracks
            </button>
            <button
              type="button"
              onClick={onRename}
              aria-label={`Edit ${playlist.name}`}
              className="flex size-10 items-center justify-center rounded-full border border-white/10 text-muted transition hover:border-white/25 hover:text-foreground"
            >
              <Pencil className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onDelete}
              aria-label={`Delete ${playlist.name}`}
              className="flex size-10 items-center justify-center rounded-full border border-white/10 text-muted transition hover:border-crimson/50 hover:text-crimson"
            >
              <Trash2 className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {empty ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-14 text-center">
          <span className="flex size-12 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-muted">
            <ListMusic className="size-5" aria-hidden="true" />
          </span>
          <p className="mt-4 text-[15px] font-semibold text-foreground">This playlist is empty</p>
          <p className="mt-1.5 max-w-[44ch] text-[13px] leading-relaxed text-muted text-pretty">
            Add tracks from the catalogue or your local files, then press play or shuffle.
          </p>
          <button
            type="button"
            onClick={onAddTracks}
            className="mt-5 flex h-10 items-center gap-2 rounded-full bg-foreground px-4 text-[13px] font-semibold text-background transition hover:bg-white"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add tracks
          </button>
        </div>
      ) : (
        <ol className="mt-8 flex flex-col gap-0.5" aria-label={`Tracks in ${playlist.name}`}>
          {tracks.map((track, index) => (
            <TrackRow
              key={track.id}
              track={track}
              interaction={interaction}
              action={
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => onMoveTrack(track.id, -1)}
                    disabled={index === 0}
                    aria-label={`Move ${track.title} up`}
                    className="hidden size-7 items-center justify-center rounded-full text-muted transition hover:text-foreground disabled:opacity-25 disabled:hover:text-muted sm:flex"
                  >
                    <ArrowUp className="size-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMoveTrack(track.id, 1)}
                    disabled={index === tracks.length - 1}
                    aria-label={`Move ${track.title} down`}
                    className="hidden size-7 items-center justify-center rounded-full text-muted transition hover:text-foreground disabled:opacity-25 disabled:hover:text-muted sm:flex"
                  >
                    <ArrowDown className="size-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveTrack(track.id)}
                    aria-label={`Remove ${track.title} from ${playlist.name}`}
                    className="flex size-7 items-center justify-center rounded-full text-muted transition hover:text-crimson"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                </div>
              }
            />
          ))}
        </ol>
      )}
    </div>
  );
}
