"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { CoverArt } from "@/components/landing/cover-art";
import { formatTime } from "@/components/landing/use-mock-playback";
import type { CinemaStyle, Track } from "@/components/landing/data";
import { LyricStage } from "@/components/app/lyric-stage";
import type { LyricsSize } from "@/lib/session";

export function NowPlaying({
  track,
  duration,
  progress,
  ratio,
  mode,
  lyricsSize,
  onClose,
}: {
  track: Track;
  duration: number;
  progress: number;
  ratio: number;
  mode: CinemaStyle;
  lyricsSize: LyricsSize;
  onClose: () => void;
}) {
  const total = duration > 0 ? duration : track.duration;
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <motion.section
      aria-label={`Now playing: ${track.title}`}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="absolute inset-0 z-20 overflow-y-auto bg-background/[0.975] backdrop-blur-3xl"
    >
      <div className="mx-auto flex w-full max-w-[1180px] flex-col px-5 pb-10 pt-5 sm:px-8">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[10.5px] font-medium uppercase tracking-[0.26em] text-muted">
            Now playing · {mode.name} <span className="text-foreground/40">/ {mode.note}</span>
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close now playing"
            className="flex size-9 items-center justify-center rounded-full border border-white/10 text-muted transition hover:border-white/25 hover:text-foreground"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:gap-10">
          <div>
            <div className="relative mx-auto w-full max-w-[320px] lg:mx-0 lg:max-w-none">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-8 -z-10 rounded-full opacity-50 blur-[80px] transition-colors duration-700"
                style={{ background: `radial-gradient(circle, ${track.accent}, transparent 68%)` }}
              />
              <div className="overflow-hidden rounded-[28px] border border-white/10 shadow-[0_40px_100px_-30px_rgba(0,0,0,1)]">
                <CoverArt
                  variant={track.cover}
                  accent={track.accent}
                  accent2={track.accent2}
                  src={track.thumbnail}
                  className="aspect-square w-full"
                />
              </div>
            </div>

            <h2 className="mt-6 text-[clamp(1.8rem,3vw,2.4rem)] font-semibold leading-tight tracking-[-0.03em] text-foreground text-balance">
              {track.title}
            </h2>
            <p className="mt-1 text-[14px] text-muted">
              {track.artist} · {track.album}
            </p>
            <p className="mt-3 text-[12px] tabular-nums text-muted">
              {formatTime(progress)} <span className="text-foreground/30">/</span>{" "}
              {total > 0 ? formatTime(total) : "--:--"}
            </p>
            <p className="mt-5 text-[12px] leading-relaxed text-muted">
              Lyric mode: <span className="font-medium text-foreground/85">{mode.name}</span> · {mode.note}.
              Change it in Cinema &amp; Themes.
            </p>
          </div>

          <div className="relative min-h-[360px] overflow-hidden rounded-[28px] border border-white/10 bg-black shadow-[0_40px_100px_-40px_rgba(0,0,0,1)] lg:min-h-[480px]">
            <CoverArt
              variant={track.cover}
              accent={track.accent}
              accent2={track.accent2}
              src={track.thumbnail}
              grain={false}
              className="absolute inset-0 scale-125 opacity-55 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/40"
            />
            <LyricStage mode={mode} ratio={ratio} size={lyricsSize} className="absolute inset-0" />
          </div>
        </div>
      </div>
    </motion.section>
  );
}
