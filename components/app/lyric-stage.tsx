"use client";

import type { CSSProperties } from "react";
import { lyricLines, timeWords, type CinemaStyle } from "@/components/landing/data";
import { cn } from "@/lib/cn";
import type { LyricsSize } from "@/lib/session";

const lines = lyricLines.map((line) => ({
  ...line,
  words: timeWords(line.text, line.start, line.end),
}));

const toneColor: Record<CinemaStyle["tone"], string> = {
  none: "var(--foreground)",
  ink: "#ffffff",
  warm: "#ffe7c7",
  cool: "#d5f6ff",
  mono: "#ececf1",
  duo: "#fbcfe8",
};

const sizeMap: Record<LyricsSize, { active: string; idle: string }> = {
  sm: { active: "text-[clamp(1.15rem,2.2vw,1.75rem)]", idle: "text-[clamp(0.85rem,1.2vw,1rem)]" },
  md: { active: "text-[clamp(1.35rem,2.8vw,2.25rem)]", idle: "text-[clamp(0.9rem,1.3vw,1.05rem)]" },
  lg: { active: "text-[clamp(1.65rem,3.4vw,2.75rem)]", idle: "text-[clamp(1rem,1.4vw,1.15rem)]" },
};

const alignMap: Record<CinemaStyle["align"], string> = {
  center: "items-center justify-center text-center",
  "left-bottom": "items-start justify-end text-left",
  "left-top": "items-start justify-start text-left",
  "right-bottom": "items-end justify-end text-right",
};

export function LyricStage({
  mode,
  ratio,
  size = "md",
  className,
}: {
  mode: CinemaStyle;
  ratio: number;
  size?: LyricsSize;
  className?: string;
}) {
  const clamped = Math.min(0.999, Math.max(0, ratio));
  const activeIndex = lines.reduce((acc, line, index) => (clamped >= line.start ? index : acc), 0);
  const active = lines[activeIndex];
  const previous = activeIndex > 0 ? lines[activeIndex - 1] : null;
  const upcoming = activeIndex < lines.length - 1 ? lines[activeIndex + 1] : null;

  const sizes = sizeMap[size];
  const color = mode.cream ? "#f5ecd9" : toneColor[mode.tone];
  const typeClass =
    mode.type === "serif"
      ? "font-serif"
      : mode.type === "serif-italic"
        ? "font-serif italic"
        : mode.type === "sans-caps"
          ? "font-sans uppercase tracking-[0.14em]"
          : "font-sans";

  const activeWords = active.words.map((word, index) => {
    const sung = clamped >= word.end;
    const now = clamped >= word.start && !sung;
    return (
      <span
        key={index}
        className="transition-opacity duration-200"
        style={{ opacity: sung || now ? 1 : index === 0 ? 0.5 : 0.28 }}
      >
        {word.text}
        {index < active.words.length - 1 ? " " : ""}
      </span>
    );
  });

  return (
    <div
      className={cn(
        "relative flex h-full w-full flex-col overflow-hidden px-6 py-8 sm:px-10",
        alignMap[mode.align],
        className,
      )}
    >
      {mode.bars && (
        <>
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[7%] bg-black" />
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[7%] bg-black" />
        </>
      )}
      {mode.grain ? (
        <div
          aria-hidden="true"
          className="grain pointer-events-none absolute inset-0"
          style={{ "--grain-opacity": mode.grain } as CSSProperties}
        />
      ) : null}
      {mode.vignette && <div aria-hidden="true" className="vignette pointer-events-none absolute inset-0" />}
      {mode.vhs && <div aria-hidden="true" className="scanlines pointer-events-none absolute inset-0" />}

      {mode.stamp && (
        <span
          className="pointer-events-none absolute left-5 z-10 rounded-full border border-white/25 bg-black/35 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.22em] text-white/85 backdrop-blur-sm sm:left-7"
          style={{ top: mode.bars ? "calc(7% + 0.85rem)" : "1.25rem" }}
        >
          {mode.stamp}
        </span>
      )}

      <div
        className={cn(
          "relative z-10 flex w-full max-w-[900px] flex-col gap-2",
          mode.align === "center" ? "mx-auto items-center text-center" : "items-start",
          mode.stamp && mode.align === "left-top" && "mt-9",
        )}
      >
        {previous && (
          <p className={cn("line-clamp-1 opacity-40", sizes.idle, typeClass)} style={{ color }}>
            {previous.text}
          </p>
        )}

        {mode.subtitle ? (
          <p
            className={cn("mt-1 rounded-md bg-black/70 px-4 py-2 shadow-[0_10px_40px_rgba(0,0,0,0.6)]", sizes.active, typeClass)}
            style={{ color: "#ffffff", textShadow: "0 2px 12px rgba(0,0,0,0.85)" }}
          >
            {activeWords}
          </p>
        ) : (
          <p
            className={cn("text-balance leading-[1.08]", sizes.active, typeClass)}
            style={{
              color,
              textShadow: mode.vhs
                ? "2px 0 rgba(255,0,80,0.55), -2px 0 rgba(0,210,255,0.55)"
                : "0 12px 48px rgba(0,0,0,0.6)",
            }}
          >
            {activeWords}
          </p>
        )}

        {mode.credits && (
          <p className="mt-1 text-[10.5px] font-medium uppercase tracking-[0.24em] text-white/55">
            A Sonora picture · Lyrics by Iona Marsh
          </p>
        )}

        {upcoming && (
          <p className={cn("line-clamp-1 opacity-35", sizes.idle, typeClass)} style={{ color }}>
            {upcoming.text}
          </p>
        )}
      </div>
    </div>
  );
}
