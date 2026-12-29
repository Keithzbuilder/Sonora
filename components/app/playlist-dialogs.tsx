"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { motion } from "framer-motion";
import { Check, Plus, Search, X } from "lucide-react";
import { CoverArt } from "@/components/landing/cover-art";
import type { Track } from "@/components/landing/data";
import { formatTime } from "@/components/landing/use-mock-playback";
import { catalog } from "@/components/app/app-data";
import { PlaylistCover } from "@/components/app/playlist-views";
import { cn } from "@/lib/cn";
import { getImportedTracks } from "@/lib/imported-tracks";
import {
  cleanPlaylistDescription,
  cleanPlaylistName,
  MAX_PLAYLIST_DESCRIPTION,
  MAX_PLAYLIST_NAME,
  type Playlist,
} from "@/lib/playlists";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const inputClass =
  "h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 text-[14px] text-foreground outline-none transition placeholder:text-muted/60 focus:border-white/30 focus:bg-white/[0.07]";

const secondaryButton =
  "flex h-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] px-4 text-[13px] font-medium text-foreground transition hover:border-white/25 hover:bg-white/[0.08]";

const primaryButton =
  "flex h-10 items-center justify-center rounded-full bg-foreground px-5 text-[13px] font-semibold text-background transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40";

export function DialogFrame({
  title,
  description,
  onClose,
  children,
}: {
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    return () => previous?.focus?.();
  }, []);

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== "Tab") return;
    const root = dialogRef.current;
    if (!root) return;
    const focusable = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
      (element) => element.offsetParent !== null,
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || !root.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex items-end justify-center p-4 sm:items-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onKeyDown={handleKeyDown}
    >
      <button
        type="button"
        aria-label="Close dialog"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/70 backdrop-blur-md"
      />

      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex max-h-[min(680px,86vh)] w-full max-w-[470px] flex-col overflow-hidden rounded-[28px] border border-white/[0.09] bg-[#0b0b12]/95 shadow-[0_40px_120px_-24px_rgba(0,0,0,1)] backdrop-blur-2xl"
      >
        <div className="flex shrink-0 items-start justify-between gap-4 px-6 pt-6">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="text-[22px] font-semibold leading-tight tracking-[-0.025em] text-foreground text-balance"
            >
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="mt-1.5 text-[13px] leading-relaxed text-muted text-pretty">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/10 text-muted transition hover:border-white/25 hover:text-foreground"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        {children}
      </motion.div>
    </motion.div>
  );
}

export function PlaylistFormDialog({
  mode,
  initialName = "",
  initialDescription = "",
  existingNames,
  onSubmit,
  onClose,
}: {
  mode: "create" | "rename";
  initialName?: string;
  initialDescription?: string;
  existingNames: string[];
  onSubmit: (values: { name: string; description: string }) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = cleanPlaylistName(name);
    if (!cleaned) {
      setError("Give your playlist a name.");
      return;
    }
    if (existingNames.some((existing) => existing.toLowerCase() === cleaned.toLowerCase())) {
      setError("You already have a playlist with that name.");
      return;
    }
    onSubmit({ name: cleaned, description: cleanPlaylistDescription(description) });
  };

  return (
    <DialogFrame
      title={mode === "create" ? "New playlist" : "Edit playlist"}
      description={
        mode === "create"
          ? "Name it now — you can add tracks right after."
          : "Rename the playlist or tweak its description."
      }
      onClose={onClose}
    >
      <form noValidate onSubmit={handleSubmit} className="flex min-h-0 flex-col">
        <div className="flex flex-col gap-4 px-6 pb-2 pt-5">
          <div>
            <label
              htmlFor="playlist-name"
              className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.16em] text-muted"
            >
              Name
            </label>
            <input
              id="playlist-name"
              name="name"
              type="text"
              autoFocus
              maxLength={MAX_PLAYLIST_NAME}
              placeholder="Late night drive"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (error) setError(null);
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "playlist-name-error" : undefined}
              className={cn(inputClass, error && "border-crimson/70 focus:border-crimson")}
            />
            {error && (
              <p id="playlist-name-error" role="alert" className="mt-1.5 text-[12px] font-medium text-crimson">
                {error}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="playlist-description"
              className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.16em] text-muted"
            >
              Description <span className="normal-case tracking-normal text-muted/60">(optional)</span>
            </label>
            <textarea
              id="playlist-description"
              name="description"
              rows={2}
              maxLength={MAX_PLAYLIST_DESCRIPTION}
              placeholder="What is this mix for?"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className={cn(inputClass, "h-auto resize-none py-2.5 leading-relaxed")}
            />
          </div>
        </div>

        <div className="mt-3 flex items-center justify-end gap-2.5 border-t border-white/[0.06] px-6 py-4">
          <button type="button" onClick={onClose} className={secondaryButton}>
            Cancel
          </button>
          <button type="submit" className={primaryButton}>
            {mode === "create" ? "Create playlist" : "Save changes"}
          </button>
        </div>
      </form>
    </DialogFrame>
  );
}

export function AddTracksDialog({
  playlist,
  onAdd,
  onRemove,
  onClose,
}: {
  playlist: Playlist;
  onAdd: (trackId: string) => void;
  onRemove: (trackId: string) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const trimmed = query.trim().toLowerCase();

  const results = useMemo(() => {
    const pool = [...getImportedTracks(), ...catalog];
    if (!trimmed) return pool;
    return pool.filter((track) =>
      [track.title, track.artist, track.album].some((value) => value.toLowerCase().includes(trimmed)),
    );
  }, [trimmed]);

  const inPlaylist = new Set(playlist.trackIds);

  return (
    <DialogFrame
      title="Add tracks"
      description={`Tap to add or remove tracks from “${playlist.name}”. Changes save as you go.`}
      onClose={onClose}
    >
      <div className="shrink-0 px-6 pt-5">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter tracks, artists, albums…"
            aria-label="Filter tracks to add"
            className="h-11 w-full rounded-full border border-white/10 bg-white/[0.04] pl-10 pr-4 text-[13.5px] text-foreground outline-none transition placeholder:text-muted/60 focus:border-white/30 focus:bg-white/[0.07]"
          />
        </div>
      </div>

      <ul className="mt-3 min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-2">
        {results.length === 0 ? (
          <li className="px-3 py-8 text-center text-[13px] text-muted">
            No tracks match “{query.trim()}”.
          </li>
        ) : (
          results.map((track) => {
            const added = inPlaylist.has(track.id);
            return (
              <li key={track.id} className="flex items-center gap-3 rounded-2xl px-3 py-2 transition hover:bg-white/[0.04]">
                <span className="size-9 shrink-0 overflow-hidden rounded-lg border border-white/10">
                  <CoverArt
                    variant={track.cover}
                    accent={track.accent}
                    accent2={track.accent2}
                    src={track.thumbnail}
                    className="size-full"
                    grain={false}
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium text-foreground">{track.title}</span>
                  <span className="block truncate text-[11.5px] text-muted">
                    {track.artist} · {track.duration > 0 ? formatTime(track.duration) : "—"}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => (added ? onRemove(track.id) : onAdd(track.id))}
                  aria-pressed={added}
                  aria-label={
                    added
                      ? `Remove ${track.title} from ${playlist.name}`
                      : `Add ${track.title} to ${playlist.name}`
                  }
                  className={cn(
                    "flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[12px] font-medium transition",
                    added
                      ? "border-aqua/40 bg-aqua/10 text-aqua"
                      : "border-white/12 text-muted hover:border-white/30 hover:text-foreground",
                  )}
                >
                  {added ? (
                    <Check className="size-3.5" aria-hidden="true" />
                  ) : (
                    <Plus className="size-3.5" aria-hidden="true" />
                  )}
                  {added ? "Added" : "Add"}
                </button>
              </li>
            );
          })
        )}
      </ul>

      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-white/[0.06] px-6 py-4">
        <span className="text-[12px] tabular-nums text-muted" role="status">
          {playlist.trackIds.length} {playlist.trackIds.length === 1 ? "track" : "tracks"} in playlist
        </span>
        <button type="button" onClick={onClose} className={primaryButton}>
          Done
        </button>
      </div>
    </DialogFrame>
  );
}

export function AddToPlaylistDialog({
  track,
  playlists,
  onToggle,
  onCreateAndAdd,
  onClose,
}: {
  track: Track;
  playlists: Playlist[];
  onToggle: (playlistId: string) => void;
  onCreateAndAdd: (name: string) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = cleanPlaylistName(name);
    if (!cleaned) {
      setError("Give the new playlist a name.");
      return;
    }
    if (playlists.some((playlist) => playlist.name.toLowerCase() === cleaned.toLowerCase())) {
      setError("You already have a playlist with that name.");
      return;
    }
    onCreateAndAdd(cleaned);
    setName("");
    setError(null);
  };

  return (
    <DialogFrame
      title="Add to playlist"
      description={`Pick a playlist for “${track.title}”. Tap again to take it back out.`}
      onClose={onClose}
    >
      <div className="mt-4 flex shrink-0 items-center gap-3 border-y border-white/[0.06] bg-white/[0.02] px-6 py-3">
        <span className="size-10 shrink-0 overflow-hidden rounded-xl border border-white/10">
          <CoverArt
            variant={track.cover}
            accent={track.accent}
            accent2={track.accent2}
            src={track.thumbnail}
            className="size-full"
            grain={false}
          />
        </span>
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold text-foreground">{track.title}</p>
          <p className="truncate text-[12px] text-muted">
            {track.artist} <span className="text-foreground/25">·</span> {track.album}
          </p>
        </div>
      </div>

      <ul className="mt-2 min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-1">
        {playlists.length === 0 ? (
          <li className="px-4 py-6 text-center text-[13px] text-muted">
            No playlists yet — create one below.
          </li>
        ) : (
          playlists.map((playlist) => {
            const added = playlist.trackIds.includes(track.id);
            const count = playlist.trackIds.length;
            return (
              <li key={playlist.id}>
                <button
                  type="button"
                  onClick={() => onToggle(playlist.id)}
                  aria-pressed={added}
                  className="flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left transition hover:bg-white/[0.05]"
                >
                  <PlaylistCover playlist={playlist} className="size-9 shrink-0 rounded-lg border border-white/10" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium text-foreground">
                      {playlist.name}
                    </span>
                    <span className="block truncate text-[11.5px] text-muted">
                      {count} {count === 1 ? "track" : "tracks"}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-full border transition",
                      added
                        ? "border-aqua/50 bg-aqua/15 text-aqua"
                        : "border-white/15 text-muted",
                    )}
                  >
                    {added ? <Check className="size-3.5" /> : <Plus className="size-3.5" />}
                  </span>
                </button>
              </li>
            );
          })
        )}
      </ul>

      <form
        noValidate
        onSubmit={handleCreate}
        className="shrink-0 border-t border-white/[0.06] px-6 py-4"
      >
        <label
          htmlFor="new-playlist-name"
          className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.16em] text-muted"
        >
          New playlist
        </label>
        <div className="flex gap-2">
          <input
            id="new-playlist-name"
            name="new-playlist-name"
            type="text"
            maxLength={MAX_PLAYLIST_NAME}
            placeholder="Playlist name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (error) setError(null);
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "new-playlist-error" : undefined}
            className={cn(inputClass, error && "border-crimson/70 focus:border-crimson")}
          />
          <button
            type="submit"
            className="flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-foreground px-4 text-[13px] font-semibold text-background transition hover:bg-white"
          >
            <Plus className="size-4" aria-hidden="true" />
            Create
          </button>
        </div>
        {error && (
          <p id="new-playlist-error" role="alert" className="mt-1.5 text-[12px] font-medium text-crimson">
            {error}
          </p>
        )}
      </form>
    </DialogFrame>
  );
}

export function DeletePlaylistDialog({
  playlist,
  onConfirm,
  onClose,
}: {
  playlist: Playlist;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <DialogFrame
      title={`Delete “${playlist.name}”?`}
      description="This removes the playlist from this device. The tracks themselves stay in your library."
      onClose={onClose}
    >
      <div className="flex items-center justify-end gap-2.5 px-6 pb-6 pt-5">
        <button type="button" onClick={onClose} autoFocus className={secondaryButton}>
          Keep playlist
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="flex h-10 items-center justify-center rounded-full bg-crimson px-5 text-[13px] font-semibold text-foreground transition hover:bg-crimson/85"
        >
          Delete playlist
        </button>
      </div>
    </DialogFrame>
  );
}
