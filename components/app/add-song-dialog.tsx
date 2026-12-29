"use client";

import { useId, useMemo, useState, type FormEvent } from "react";
import { CircleAlert, Link2, Loader2, Music2, Plus, Video } from "lucide-react";
import { DialogFrame } from "@/components/app/playlist-dialogs";
import { cn } from "@/lib/cn";
import {
  buildImportedTrack,
  parseSourceInput,
  sourceProviderLabel,
  trackIdForSource,
  type ImportedTrack,
} from "@/lib/imported-tracks";

const inputClass =
  "h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 text-[14px] text-foreground outline-none transition placeholder:text-muted/60 focus:border-white/30 focus:bg-white/[0.07]";

const secondaryButton =
  "flex h-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] px-4 text-[13px] font-medium text-foreground transition hover:border-white/25 hover:bg-white/[0.08]";

const primaryButton =
  "flex h-10 items-center justify-center gap-2 rounded-full bg-foreground px-5 text-[13px] font-semibold text-background transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40";

const labelClass = "mb-1.5 block text-[11px] font-medium uppercase tracking-[0.16em] text-muted";

export function AddSongButton({
  onClick,
  variant = "secondary",
}: {
  onClick: () => void;
  variant?: "primary" | "secondary";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-[13px] font-semibold transition",
        variant === "primary"
          ? "bg-foreground text-background hover:bg-white"
          : "border border-white/12 bg-white/[0.04] text-foreground hover:border-white/25 hover:bg-white/[0.08]",
      )}
    >
      <Plus className="size-4" aria-hidden="true" />
      Add song
    </button>
  );
}

function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function AddSongDialog({
  existingIds,
  onAdd,
  onClose,
}: {
  existingIds: string[];
  onAdd: (track: ImportedTrack) => void;
  onClose: () => void;
}) {
  const [link, setLink] = useState("");
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [cover, setCover] = useState("");
  const [linkError, setLinkError] = useState<string | null>(null);
  const [coverError, setCoverError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const linkId = useId();
  const linkErrorId = useId();

  const parsed = useMemo(() => parseSourceInput(link), [link]);
  const trimmedLink = link.trim();
  const duplicate = parsed.ok && existingIds.includes(trackIdForSource(parsed.source));
  const liveError = trimmedLink
    ? !parsed.ok
      ? parsed.error
      : duplicate
        ? "That track is already in your library."
        : null
    : null;

  const detectedLabel = parsed.ok
    ? `${sourceProviderLabel(parsed.source.provider)} ${
        parsed.source.kind === "video" ? "video" : parsed.source.kind
      } · ${parsed.source.id}`
    : null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const trimmedCover = cover.trim();
    if (!parsed.ok) {
      setLinkError(parsed.error);
      return;
    }
    if (duplicate) {
      setLinkError("That track is already in your library.");
      return;
    }
    if (trimmedCover && !isValidUrl(trimmedCover)) {
      setCoverError("Cover URL must start with http:// or https://.");
      return;
    }

    setLinkError(null);
    setCoverError(null);
    setSubmitError(null);
    setSubmitting(true);
    try {
      const track = await buildImportedTrack({
        source: parsed.source,
        titleOverride: title,
        artistOverride: artist,
        coverOverride: trimmedCover || undefined,
      });
      onAdd(track);
    } catch {
      setSubmitError("Sonora couldn't add that track. Check the link and try again.");
      setSubmitting(false);
    }
  };

  const shownLinkError = linkError ?? liveError;

  return (
    <DialogFrame
      title="Add a song"
      description="Paste a YouTube or Spotify link (or just the ID). Sonora saves it to your library on this device."
      onClose={onClose}
    >
      <form noValidate onSubmit={handleSubmit} className="flex min-h-0 flex-col">
        <div className="flex min-h-0 flex-col gap-4 overflow-y-auto px-6 pb-2 pt-5">
          <div>
            <label htmlFor={linkId} className={labelClass}>
              YouTube or Spotify link
            </label>
            <div className="relative">
              <Link2
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                id={linkId}
                name="source"
                type="text"
                inputMode="url"
                autoComplete="off"
                spellCheck={false}
                autoFocus
                value={link}
                onChange={(event) => {
                  setLink(event.target.value);
                  setLinkError(null);
                  setSubmitError(null);
                }}
                placeholder="youtube.com/watch?v=… or open.spotify.com/track/…"
                aria-invalid={Boolean(shownLinkError)}
                aria-describedby={shownLinkError ? linkErrorId : undefined}
                className={cn(inputClass, "pl-10", shownLinkError && "border-crimson/70 focus:border-crimson")}
              />
            </div>
            {shownLinkError ? (
              <p
                id={linkErrorId}
                role="alert"
                className="mt-1.5 flex items-start gap-1.5 text-[12px] font-medium text-crimson"
              >
                <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                {shownLinkError}
              </p>
            ) : detectedLabel ? (
              <p className="mt-1.5 flex items-center gap-1.5 text-[12px] text-muted">
                <span className="inline-flex size-4 items-center justify-center text-aqua">
                  {parsed.ok && parsed.source.provider === "youtube" ? (
                    <Video className="size-3.5" aria-hidden="true" />
                  ) : (
                    <Music2 className="size-3.5" aria-hidden="true" />
                  )}
                </span>
                Detected: <span className="text-foreground/85">{detectedLabel}</span>
              </p>
            ) : (
              <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
                Works with youtube.com/watch, youtu.be, YouTube playlists, open.spotify.com/track, playlist,
                album, or a bare ID.
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="add-song-title" className={labelClass}>
                Title <span className="normal-case tracking-normal text-muted/60">(optional)</span>
              </label>
              <input
                id="add-song-title"
                name="title"
                type="text"
                maxLength={120}
                placeholder="Fetched automatically"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="add-song-artist" className={labelClass}>
                Artist <span className="normal-case tracking-normal text-muted/60">(optional)</span>
              </label>
              <input
                id="add-song-artist"
                name="artist"
                type="text"
                maxLength={120}
                placeholder="Fetched automatically"
                value={artist}
                onChange={(event) => setArtist(event.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="add-song-cover" className={labelClass}>
              Cover URL <span className="normal-case tracking-normal text-muted/60">(optional)</span>
            </label>
            <input
              id="add-song-cover"
              name="cover"
              type="url"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              maxLength={500}
              placeholder="https://… — also drives the ambient glow"
              value={cover}
              onChange={(event) => {
                setCover(event.target.value);
                setCoverError(null);
              }}
              aria-invalid={Boolean(coverError)}
              aria-describedby={coverError ? "add-song-cover-error" : undefined}
              className={cn(inputClass, coverError && "border-crimson/70 focus:border-crimson")}
            />
            {coverError && (
              <p id="add-song-cover-error" role="alert" className="mt-1.5 text-[12px] font-medium text-crimson">
                {coverError}
              </p>
            )}
          </div>

          {submitError && (
            <p role="alert" className="text-[12.5px] font-medium text-crimson">
              {submitError}
            </p>
          )}
        </div>

        <div className="mt-3 flex items-center justify-end gap-2.5 border-t border-white/[0.06] px-6 py-4">
          <button type="button" onClick={onClose} className={secondaryButton} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className={primaryButton} disabled={submitting || !trimmedLink || duplicate}>
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Adding…
              </>
            ) : (
              "Add to library"
            )}
          </button>
        </div>
      </form>
    </DialogFrame>
  );
}
