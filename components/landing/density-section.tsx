"use client";

import { useRef } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";
import { SectionHeading, SnapSection } from "./section-shell";

const TILE_COUNT = 105;
const SONORA_MB = 7;
const SPOTIFY_MB = 793;
const tileAccents = ["#8b5cf6", "#22d3ee", "#d946ef", "#60a5fa"];

function PlayerTile({
  index,
  accent,
  inView,
  reduce,
}: {
  index: number;
  accent: string;
  inView: boolean;
  reduce: boolean | null;
}) {
  return (
    <div
      className={cn(
        "relative aspect-[16/10] overflow-hidden rounded-[5px] border border-white/10 bg-[#0c0c14] transition duration-300 hover:z-10 hover:scale-110 hover:border-white/35 hover:shadow-[0_0_20px_rgba(139,92,246,0.5)]",
        inView && !reduce && "animate-cube-settle",
      )}
      style={{
        animationDelay: `${index * 7}ms`,
        ...(inView ? {} : { opacity: 0 }),
      }}
    >
      <span
        className="absolute inset-y-0 left-0 w-[3px]"
        style={{ backgroundColor: accent }}
      />
      <span
        className="absolute right-1 top-1 size-1 rounded-full"
        style={{ backgroundColor: accent }}
      />
      <div className="flex h-full flex-col justify-between py-1 pl-[8px] pr-1">
        <div className="space-y-[3px]">
          <span className="block h-[3px] w-3/4 rounded-full bg-white/55" />
          <span className="block h-[2px] w-1/2 rounded-full bg-white/25" />
        </div>
        <div className="flex items-end gap-[2px]">
          {[0.45, 0.9, 0.6, 1, 0.5].map((h, k) => (
            <span
              key={k}
              className="w-[2px] rounded-sm"
              style={{
                height: `${Math.round(h * 8)}px`,
                backgroundColor: k === 1 ? accent : "rgba(255,255,255,0.3)",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function DensitySection() {
  const gridRef = useRef<HTMLDivElement>(null);
  const inView = useInView(gridRef, { once: true, amount: 0.12 });
  const reduce = useReducedMotion();
  const totalMb = TILE_COUNT * SONORA_MB;

  return (
    <SnapSection id="density" label="Density grid">
      <SectionHeading
        index="06"
        eyebrow="Density"
        title="One Spotify fits 105 Sonoras"
        lede="Seven megabytes each. Put a hundred players on screen at once and you still come in under a single install of the alternative."
      />

      <div className="relative mx-auto mt-5 w-full max-w-[1120px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-6 -z-10 rounded-[40px] opacity-70 blur-3xl"
          style={{
            background:
              "linear-gradient(115deg, rgba(139,92,246,0.5), rgba(34,211,238,0.3) 40%, rgba(217,70,239,0.5))",
          }}
        />

        <div
          className="rounded-[22px] p-px shadow-[0_0_70px_-18px_rgba(139,92,246,0.65)]"
          style={{
            background:
              "linear-gradient(115deg, #8b5cf6, #22d3ee 34%, #d946ef 66%, #8b5cf6)",
          }}
        >
          <div className="rounded-[21px] bg-[#06060b] p-3 sm:p-5">
            <div className="mb-3 flex items-center justify-between px-0.5 text-[10px] font-medium uppercase tracking-[0.22em] text-muted">
              <span className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-aqua animate-soft-pulse"
                />
                {TILE_COUNT} Sonoras running
              </span>
              <span>{SONORA_MB} MB each</span>
            </div>

            <p className="sr-only">
              A mosaic of {TILE_COUNT} miniature Sonora player windows, each using
              {" "}
              {SONORA_MB} megabytes of RAM.
            </p>

            <div
              ref={gridRef}
              aria-hidden="true"
              className="grid grid-cols-7 gap-1.5 sm:grid-cols-[repeat(15,minmax(0,1fr))]"
            >
              {Array.from({ length: TILE_COUNT }, (_, i) => (
                <PlayerTile
                  key={i}
                  index={i}
                  accent={tileAccents[i % tileAccents.length]}
                  inView={inView}
                  reduce={reduce}
                />
              ))}
            </div>

            <div className="mt-3 flex flex-col gap-1 px-0.5 text-[11px] text-muted sm:flex-row sm:items-center sm:justify-between">
              <span className="tabular-nums">
                {TILE_COUNT} × {SONORA_MB} MB = {totalMb} MB
              </span>
              <span className="tabular-nums">
                One Spotify install: {SPOTIFY_MB} MB · {SPOTIFY_MB - totalMb} MB to spare
              </span>
            </div>
          </div>
        </div>
      </div>
    </SnapSection>
  );
}
