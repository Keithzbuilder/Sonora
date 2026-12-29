"use client";

import type { CSSProperties } from "react";
import { Reveal } from "./reveal";
import { SectionHeading, SnapSection } from "./section-shell";

const SPOTIFY_MB = 793;
const SONORA_MB = 7;
const WALL_COLS = 42;
const WALL_ROWS = Math.ceil(SPOTIFY_MB / WALL_COLS);

const cubeColors = ["#8b5cf6", "#22d3ee", "#d946ef"];

const sonoraCluster = [
  { top: "54%", left: "6%", size: 58, delay: 0.2, float: 0, color: 0 },
  { top: "28%", left: "22%", size: 50, delay: 0.32, float: 0.8, color: 1 },
  { top: "58%", left: "36%", size: 64, delay: 0.44, float: 1.3, color: 2 },
  { top: "8%", left: "46%", size: 46, delay: 0.56, float: 0.5, color: 0 },
  { top: "40%", left: "58%", size: 56, delay: 0.68, float: 1.6, color: 1 },
  { top: "62%", left: "76%", size: 48, delay: 0.8, float: 1.0, color: 2 },
  { top: "14%", left: "78%", size: 42, delay: 0.92, float: 1.9, color: 0 },
];

function wallDelay(index: number) {
  const row = Math.floor(index / WALL_COLS);
  const col = index % WALL_COLS;
  return (WALL_ROWS - 1 - row) * 52 + col * 11;
}

export function RamSection() {
  return (
    <SnapSection id="ram" label="RAM cube comparison">
      <SectionHeading
        index="01"
        eyebrow="Memory"
        title={
          <>
            The same songs.
            <br className="hidden sm:block" /> A fraction of the memory.
          </>
        }
        lede="Sonora is a native desktop player that sips RAM instead of gulping it. Here is the Task Manager receipt, stacked one cube at a time."
      />

      <div className="relative mt-4 grid gap-4 lg:grid-cols-2 lg:gap-12">
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 z-10 hidden size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/12 bg-[#08080d] text-[10px] font-semibold uppercase tracking-[0.06em] text-muted shadow-[0_10px_30px_rgba(0,0,0,0.8)] lg:flex"
        >
          vs
        </div>

        {/* Spotify: 793 crimson cubes */}
        <Reveal>
          <article className="relative flex h-full flex-col overflow-hidden rounded-[22px] border border-line bg-white/[0.02] p-5 sm:p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-28 left-1/2 h-64 w-[85%] -translate-x-1/2 rounded-full bg-crimson/25 blur-[90px]"
            />
            <header className="relative flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted">
                  Spotify · desktop
                </p>
                <p className="mt-1.5 flex items-baseline gap-2">
                  <span className="text-[clamp(2.6rem,5.2vw,4.4rem)] font-medium leading-[0.85] tracking-[-0.05em] text-foreground">
                    {SPOTIFY_MB}
                  </span>
                  <span className="text-[13px] font-medium uppercase tracking-[0.18em] text-muted">
                    MB
                  </span>
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-crimson/35 bg-crimson/10 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-foreground/85">
                <span className="size-1.5 rounded-full bg-crimson" aria-hidden="true" />
                {SPOTIFY_MB} cubes
              </span>
            </header>

            <div className="relative mt-5 flex-1" aria-hidden="true">
              <div className="grid grid-cols-[repeat(30,minmax(0,1fr))] gap-x-[2px] gap-y-[1px] sm:grid-cols-[repeat(36,minmax(0,1fr))] lg:grid-cols-[repeat(42,minmax(0,1fr))]">
                {Array.from({ length: SPOTIFY_MB }, (_, i) => (
                  <span
                    key={i}
                    className="iso-cube block animate-cube-settle"
                    style={{ animationDelay: `${wallDelay(i)}ms` }}
                  />
                ))}
              </div>
            </div>

            <p className="relative mt-4 flex items-center justify-between text-[11px] text-muted">
              <span>A dense wall of crimson blocks</span>
              <span className="tabular-nums">42 × 19 grid</span>
            </p>
          </article>
        </Reveal>

        {/* Sonora: 7 glowing cubes */}
        <Reveal delay={0.1}>
          <article className="relative flex h-full flex-col overflow-hidden rounded-[22px] border border-line bg-white/[0.02] p-5 sm:p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-[75%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.4),rgba(34,211,238,0.18)_45%,transparent_72%)] blur-[70px]"
            />
            <header className="relative flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted">
                  Sonora · desktop
                </p>
                <p className="mt-1.5 flex items-baseline gap-2">
                  <span className="text-[clamp(2.6rem,5.2vw,4.4rem)] font-medium leading-[0.85] tracking-[-0.05em] text-foreground">
                    {SONORA_MB}
                  </span>
                  <span className="text-[13px] font-medium uppercase tracking-[0.18em] text-muted">
                    MB
                  </span>
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-brand/40 bg-brand/10 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-foreground/85">
                <span className="size-1.5 rounded-full bg-aqua" aria-hidden="true" />
                {SONORA_MB} cubes
              </span>
            </header>

            <div className="relative mt-5 flex flex-1 items-center justify-center py-3">
              <div className="relative h-[200px] w-full max-w-[320px] sm:h-[220px]">
                {sonoraCluster.map((cube, i) => {
                  const color = cubeColors[cube.color];
                  const vars = {
                    "--cube-top": `color-mix(in oklab, ${color} 52%, white)`,
                    "--cube-right": color,
                    "--cube-left": `color-mix(in oklab, ${color} 48%, black)`,
                    "--cube-glow": color,
                  } as CSSProperties;
                  return (
                    <div
                      key={i}
                      className="absolute"
                      style={{
                        top: cube.top,
                        left: cube.left,
                        width: cube.size,
                        zIndex: i,
                      }}
                    >
                      <div
                        className="animate-cube-pop"
                        style={{ animationDelay: `${cube.delay}s` }}
                      >
                        <div
                          className="animate-cube-float"
                          style={{
                            animationDelay: `${-cube.float}s`,
                            animationDuration: "6s",
                          }}
                        >
                          <div className="iso-cube iso-cube--glow" style={vars} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <p className="relative mt-4 flex items-center justify-between text-[11px] text-muted">
              <span>A handful of glowing blocks</span>
              <span className="tabular-nums">0.3% CPU idle</span>
            </p>
          </article>
        </Reveal>
      </div>

      <Reveal delay={0.16}>
        <p className="mt-3 text-center text-[12px] text-muted/80">
          Each cube is 1 MB of RAM. Task Manager reading; yours may differ.
        </p>
      </Reveal>
    </SnapSection>
  );
}
