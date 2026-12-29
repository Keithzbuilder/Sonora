"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Apple } from "lucide-react";
import { Reveal } from "./reveal";
import { SnapSection } from "./section-shell";

const TICK_COUNT = 96;
const HIGHLIGHT_TICKS = 7;
const highlightColors = ["#8b5cf6", "#22d3ee", "#d946ef"];

const round = (n: number) => Math.round(n * 100) / 100;

function TickRing() {
  const reduce = useReducedMotion();

  const ticks = Array.from({ length: TICK_COUNT }, (_, i) => {
    const angle = (i / TICK_COUNT) * Math.PI * 2 - Math.PI / 2;
    const major = i % 8 === 0;
    const highlighted = i < HIGHLIGHT_TICKS;
    const inner = highlighted ? 146 : major ? 152 : 162;
    const outer = 176;
    return (
      <line
        key={i}
        x1={round(200 + Math.cos(angle) * inner)}
        y1={round(200 + Math.sin(angle) * inner)}
        x2={round(200 + Math.cos(angle) * outer)}
        y2={round(200 + Math.sin(angle) * outer)}
        stroke={
          highlighted ? highlightColors[i % highlightColors.length] : "rgba(255,255,255,0.26)"
        }
        strokeWidth={highlighted ? 2.6 : major ? 1.5 : 1}
        strokeLinecap="round"
      />
    );
  });

  return (
    <motion.div
      className="absolute inset-0"
      animate={reduce ? undefined : { rotate: 360 }}
      transition={reduce ? undefined : { repeat: Infinity, duration: 180, ease: "linear" }}
    >
      <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden="true">
        <defs>
          <radialGradient id="sonora-emblem-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.4" />
            <stop offset="55%" stopColor="#22d3ee" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#050507" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="200" cy="200" r="132" fill="url(#sonora-emblem-glow)" />
        <circle
          cx="200"
          cy="200"
          r="130"
          fill="none"
          stroke="rgba(255,255,255,0.09)"
          strokeWidth="1"
        />
        {ticks}
      </svg>
    </motion.div>
  );
}

function WindowsGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        fill="currentColor"
        d="M2.5 4.2 10.5 3.1v8.3h-8V4.2Zm9.2-1.2 9.8-1.3v9.7h-9.8V3Zm-9.2 9.6h8v8.3l-8-1.1v-7.2Zm9.2 0h9.8v9.7l-9.8-1.3v-8.4Z"
      />
    </svg>
  );
}

export function DownloadSection() {
  const [status, setStatus] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const startDownload = (platform: "Windows" | "Mac") => {
    if (timer.current) clearTimeout(timer.current);
    setStatus(`Preparing Sonora for ${platform}… 7.0 MB`);
    timer.current = setTimeout(() => {
      setStatus("Sonora is a concept build — the beta installer isn't public yet.");
    }, 1500);
  };

  return (
    <SnapSection id="download" label="Download Sonora">
      <div className="flex flex-col items-center text-center">
        <Reveal>
          <p className="flex items-center justify-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.28em] text-muted">
            <span className="text-foreground/45">07</span>
            <span aria-hidden="true" className="h-px w-6 bg-white/20" />
            Ready when you are
          </p>
        </Reveal>

        <Reveal delay={0.05} className="mt-3 w-full">
          <div className="relative mx-auto aspect-square w-[min(76vw,440px,44svh)]">
            <TickRing />
            <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-[clamp(2.6rem,9vw,5.5rem)] font-medium leading-none tracking-[-0.055em] text-foreground">
              Sonora
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.12}>
          <p className="mt-2 text-balance text-[clamp(1.15rem,2.2vw,1.6rem)] font-medium tracking-[-0.025em] text-foreground">
            All your music. 7 MB of RAM.
          </p>
        </Reveal>

        <Reveal delay={0.18}>
          <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => startDownload("Windows")}
              className="inline-flex h-12 items-center justify-center gap-2.5 rounded-full bg-foreground px-6 text-[14px] font-semibold text-background transition hover:bg-foreground/90 active:scale-[0.98]"
            >
              <WindowsGlyph className="size-4" />
              Download for Windows
            </button>
            <button
              type="button"
              onClick={() => startDownload("Mac")}
              className="inline-flex h-12 items-center justify-center gap-2.5 rounded-full border border-white/15 bg-white/[0.05] px-6 text-[14px] font-semibold text-foreground backdrop-blur-md transition hover:border-white/30 hover:bg-white/10 active:scale-[0.98]"
            >
              <Apple className="size-4" strokeWidth={1.8} />
              Download for Mac
            </button>
          </div>
        </Reveal>

        <p
          aria-live="polite"
          className="mt-3 min-h-6 text-pretty text-[12.5px] text-muted"
        >
          {status ?? "Version 0.9.4 · 7.0 MB installer"}
        </p>

        <footer className="mt-5 max-w-2xl text-balance text-[11.5px] leading-relaxed text-muted/85">
          Sonora is an independent design concept and is not affiliated with Spotify AB.
          Memory figures come from a single machine&apos;s Task Manager and will vary with
          library size and OS. Download buttons are illustrative.
        </footer>
      </div>
    </SnapSection>
  );
}
