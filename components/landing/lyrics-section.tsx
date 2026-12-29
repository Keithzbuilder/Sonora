"use client";

import { useState, type CSSProperties } from "react";
import { useReducedMotion } from "framer-motion";
import { Pause, Play, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";
import { CoverArt } from "./cover-art";
import { lyricLines, timeWords, tracks } from "./data";
import { Reveal } from "./reveal";
import { SectionHeading, SnapSection } from "./section-shell";
import { formatTime, useMockPlayback } from "./use-mock-playback";

const track = tracks[0];

const lines = lyricLines.map((line) => ({
  ...line,
  words: timeWords(line.text, line.start, line.end),
}));

export function LyricsSection() {
  const reduceMotion = useReducedMotion();
  const [userPlaying, setUserPlaying] = useState<boolean | null>(null);
  const playing = userPlaying ?? !reduceMotion;
  const [progress, setProgress] = useMockPlayback(track.duration, playing);
  const displayProgress =
    reduceMotion && progress === 0 && userPlaying === null ? 0.555 : progress;

  const togglePlayback = () => {
    if (!playing && progress === 0 && reduceMotion) setProgress(0.555);
    setUserPlaying(!playing);
  };

  const activeIndex = lines.reduce(
    (acc, line, i) => (displayProgress >= line.start ? i : acc),
    0,
  );
  const offset = Math.max(0, activeIndex - 2);

  return (
    <SnapSection id="lyrics" label="Lyrics, word by word">
      <SectionHeading
        index="03"
        eyebrow="Lyrics"
        title="Lyrics, word by word"
        lede="Karaoke that keeps up. Every word lights up exactly as it is sung, large and centered where your eyes already are."
      />

      <div className="mt-5 grid items-center gap-8 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)] lg:gap-14">
        {/* Artwork */}
        <Reveal className="mx-auto w-full max-w-[260px] sm:max-w-[300px] lg:mx-0 lg:max-w-none">
          <div className="relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-8 -z-10 rounded-[40px] opacity-60 blur-[70px]"
              style={{
                background: `radial-gradient(circle, ${track.accent}, transparent 68%)`,
              }}
            />
            <div className="relative overflow-hidden rounded-[24px] border border-white/10 shadow-[0_40px_100px_-30px_rgba(0,0,0,1)]">
              <CoverArt
                variant={track.cover}
                accent={track.accent}
                accent2={track.accent2}
                className="aspect-square w-full"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/15"
              />
              {playing && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-4 left-4 flex h-4 items-end gap-[3px]"
                >
                  {[0.6, 1, 0.45, 0.8].map((h, i) => (
                    <span
                      key={i}
                      className="eq-bar w-[3px] rounded-full bg-white/90"
                      style={{ height: `${h * 16}px`, animationDelay: `${i * 0.13}s` }}
                    />
                  ))}
                </span>
              )}
            </div>

            <div className="mt-5">
              <p className="text-[17px] font-semibold tracking-[-0.02em] text-foreground">
                {track.title}
              </p>
              <p className="mt-1 text-[13px] text-muted">
                {track.artist} — {track.album}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/35 bg-brand/10 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-foreground/85">
                  <Sparkles className="size-3 text-aqua" strokeWidth={2} />
                  Synced
                </span>
                <span className="rounded-full border border-line px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
                  {track.album}
                </span>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Lyrics stage */}
        <Reveal delay={0.1}>
          <div
            className="min-w-0"
            style={{ "--row-h": "clamp(56px, 7.8vh, 78px)" } as CSSProperties}
          >
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-muted">
                Now singing · word by word
              </p>
              <p className="hidden text-[10px] font-medium uppercase tracking-[0.2em] text-muted sm:block">
                Click a line to jump
              </p>
            </div>

            <div
              className="relative mt-3 overflow-hidden"
              style={{ height: "calc(var(--row-h) * 5)" }}
            >
              <div
                style={{
                  transform: `translate3d(0, calc(var(--row-h) * -${offset}), 0)`,
                  transition: "transform 700ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              >
                {lines.map((line, i) => {
                  const state =
                    i === activeIndex ? "active" : i < activeIndex ? "past" : "future";
                  return (
                    <div
                      key={i}
                      className="flex items-center"
                      style={{ height: "var(--row-h)" }}
                    >
                      <button
                        type="button"
                        onClick={() => setProgress(line.start + 0.002)}
                        className={cn(
                          "block w-full truncate text-left transition-all duration-500",
                          state === "active" &&
                            "text-[clamp(1.2rem,2.7vw,2.35rem)] font-medium tracking-[-0.03em] text-foreground",
                          state === "past" &&
                            "text-[clamp(1rem,1.6vw,1.35rem)] font-medium tracking-[-0.02em] text-foreground/25 hover:text-foreground/50",
                          state === "future" &&
                            "text-[clamp(1rem,1.6vw,1.35rem)] font-medium tracking-[-0.02em] text-foreground/15 hover:text-foreground/40",
                        )}
                      >
                        {state === "active"
                          ? line.words.map((word, w) => {
                              const sung = displayProgress >= word.end;
                              const now = displayProgress >= word.start && !sung;
                              const nextUp = w === 0 && !now;
                              return (
                                <span key={w}>
                                  <span
                                    className={cn(
                                      "transition-colors duration-200",
                                      sung || now
                                        ? "text-foreground"
                                        : nextUp
                                          ? "text-foreground/35"
                                          : "text-foreground/25",
                                    )}
                                    style={
                                      now
                                        ? { textShadow: `0 0 30px ${track.accent}` }
                                        : undefined
                                    }
                                  >
                                    {word.text}
                                  </span>
                                  {w < line.words.length - 1 ? " " : ""}
                                </span>
                              );
                            })
                          : line.text}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-background to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-background to-transparent"
              />
            </div>

            <div className="mt-5 flex items-center gap-4">
              <button
                type="button"
                onClick={togglePlayback}
                aria-label={playing ? "Pause lyrics" : "Play lyrics"}
                className="flex size-11 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition hover:scale-105 active:scale-95"
              >
                {playing ? (
                  <Pause className="size-4 fill-current" strokeWidth={0} />
                ) : (
                  <Play className="size-4 translate-x-[1px] fill-current" strokeWidth={0} />
                )}
              </button>

              <div className="min-w-0 flex-1">
                <div
                  className="h-[3px] w-full overflow-hidden rounded-full bg-white/10"
                  aria-hidden="true"
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${displayProgress * 100}%`,
                      background: `linear-gradient(90deg, ${track.accent}, ${track.accent2})`,
                    }}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] tabular-nums text-muted">
                  <span>{formatTime(displayProgress * track.duration)}</span>
                  <span>{formatTime(track.duration)}</span>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </SnapSection>
  );
}
