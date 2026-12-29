"use client";

import {
  Heart,
  ListMusic,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import { CoverArt } from "@/components/landing/cover-art";
import { formatTime } from "@/components/landing/use-mock-playback";
import type { Track } from "@/components/landing/data";
import { cn } from "@/lib/cn";
import { isImportedTrack } from "@/lib/imported-tracks";

export type RepeatMode = "off" | "all" | "one";

export interface PlayerBarProps {
  track: Track;
  /** Real duration reported by the active playback engine; falls back to track.duration. */
  duration: number;
  playing: boolean;
  progress: number;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeat: RepeatMode;
  liked: boolean;
  lyricsOpen: boolean;
  onTogglePlay: () => void;
  onSeek: (seconds: number) => void;
  onVolume: (value: number) => void;
  onToggleMute: () => void;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleLike: () => void;
  onToggleLyrics: () => void;
}

const iconButton =
  "flex size-8 shrink-0 items-center justify-center rounded-full text-muted transition hover:text-foreground";

export function PlayerBar({
  track,
  duration,
  playing,
  progress,
  volume,
  muted,
  shuffle,
  repeat,
  liked,
  lyricsOpen,
  onTogglePlay,
  onSeek,
  onVolume,
  onToggleMute,
  onToggleShuffle,
  onCycleRepeat,
  onPrev,
  onNext,
  onToggleLike,
  onToggleLyrics,
}: PlayerBarProps) {
  const total = duration > 0 ? duration : track.duration;
  const pct = total > 0 ? Math.min(100, Math.max(0, (progress / total) * 100)) : 0;
  const volPct = muted ? 0 : Math.round(volume * 100);
  const repeatLabel = repeat === "off" ? "off" : repeat === "all" ? "all tracks" : "this track";
  const imported = isImportedTrack(track);

  return (
    <footer
      aria-label="Player"
      className="relative z-30 shrink-0 border-t border-white/[0.07] bg-background/85 backdrop-blur-2xl"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 -top-px h-px opacity-70 transition-colors duration-700"
        style={{ background: `linear-gradient(90deg, transparent, ${track.accent}, transparent)` }}
      />

      <div className="mx-auto flex max-w-[1600px] items-center gap-3 px-4 py-3 sm:gap-5 sm:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-3 lg:w-[300px] lg:flex-none">
          <div className="relative size-12 shrink-0 overflow-hidden rounded-xl border border-white/10">
            <CoverArt
              variant={track.cover}
              accent={track.accent}
              accent2={track.accent2}
              src={track.thumbnail}
              className="size-full"
            />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold text-foreground">{track.title}</p>
            <p className="truncate text-[12px] text-muted">{track.artist}</p>
          </div>
          {imported && (
            <span className="hidden shrink-0 rounded-full border border-white/10 px-1.5 py-0.5 text-[9.5px] font-medium uppercase tracking-[0.14em] text-muted lg:inline">
              {track.source.provider === "youtube" ? "YouTube" : "Spotify"}
            </span>
          )}
          <button
            type="button"
            onClick={onToggleLike}
            aria-pressed={liked}
            aria-label={liked ? `Remove ${track.title} from Liked Songs` : `Save ${track.title} to Liked Songs`}
            className={cn(
              "ml-0.5 hidden size-8 shrink-0 items-center justify-center rounded-full transition sm:flex",
              liked ? "text-flare" : "text-muted hover:text-foreground",
            )}
          >
            <Heart className={cn("size-4", liked && "fill-current")} aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-1 flex-col items-center gap-1.5">
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={onToggleShuffle}
              aria-label="Shuffle"
              aria-pressed={shuffle}
              className={cn(iconButton, "hidden sm:flex", shuffle && "bg-white/10 text-foreground")}
            >
              <Shuffle className="size-4" aria-hidden="true" />
            </button>
            <button type="button" onClick={onPrev} aria-label="Previous track" className={iconButton}>
              <SkipBack className="size-4 fill-current" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={playing ? `Pause ${track.title}` : `Play ${track.title}`}
              className="mx-0.5 flex size-10 items-center justify-center rounded-full bg-foreground text-background transition hover:scale-105 active:scale-95"
            >
              {playing ? (
                <Pause className="size-4 fill-current" aria-hidden="true" />
              ) : (
                <Play className="size-4 translate-x-[1px] fill-current" aria-hidden="true" />
              )}
            </button>
            <button type="button" onClick={onNext} aria-label="Next track" className={iconButton}>
              <SkipForward className="size-4 fill-current" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onCycleRepeat}
              aria-label={`Repeat: ${repeatLabel}`}
              aria-pressed={repeat !== "off"}
              className={cn(iconButton, "hidden sm:flex", repeat !== "off" && "bg-white/10 text-foreground")}
            >
              {repeat === "one" ? (
                <Repeat1 className="size-4" aria-hidden="true" />
              ) : (
                <Repeat className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="flex w-full max-w-[520px] items-center gap-2.5">
            <span className="w-9 text-right text-[11px] tabular-nums text-muted">{formatTime(progress)}</span>
            <input
              type="range"
              min={0}
              max={Math.max(1, Math.round(total))}
              step={1}
              value={Math.round(progress)}
              disabled={total <= 0}
              onChange={(event) => onSeek(Number(event.target.value))}
              aria-label={`Seek in ${track.title}`}
              className="range h-1 min-w-0 flex-1 disabled:cursor-not-allowed disabled:opacity-50"
              style={{
                background: `linear-gradient(to right, #f6f6f9 ${pct}%, rgba(255,255,255,0.16) ${pct}%)`,
              }}
            />
            <span className="w-9 text-[11px] tabular-nums text-muted">
              {total > 0 ? formatTime(total) : "--:--"}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-1.5 sm:gap-2 lg:w-[300px] lg:flex-none">
          <button
            type="button"
            onClick={onToggleLyrics}
            aria-expanded={lyricsOpen}
            aria-label={lyricsOpen ? "Hide lyrics" : "Show lyrics"}
            className={cn(
              "flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-[12px] font-medium transition",
              lyricsOpen
                ? "border-white/25 bg-white/[0.12] text-foreground"
                : "border-white/10 text-muted hover:border-white/20 hover:text-foreground",
            )}
          >
            <ListMusic className="size-4" aria-hidden="true" />
            <span className="hidden md:inline">Lyrics</span>
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? "Unmute" : "Mute"}
            aria-pressed={muted}
            className={iconButton}
          >
            {muted || volume === 0 ? (
              <VolumeX className="size-4" aria-hidden="true" />
            ) : (
              <Volume2 className="size-4" aria-hidden="true" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={muted ? 0 : volume}
            onChange={(event) => onVolume(Number(event.target.value))}
            aria-label="Volume"
            className="range hidden h-1 w-20 md:block"
            style={{
              background: `linear-gradient(to right, #f6f6f9 ${volPct}%, rgba(255,255,255,0.16) ${volPct}%)`,
            }}
          />
        </div>
      </div>
    </footer>
  );
}
