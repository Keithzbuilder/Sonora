"use client";

import { useState } from "react";
import { readableOn } from "@/lib/color";
import type { PlayerTheme } from "./data";
import { tracks } from "./data";
import { PlayerMockup } from "./player-mockup";
import { SectionHeading, SnapSection } from "./section-shell";
import { useMockPlayback } from "./use-mock-playback";

const baseTheme: PlayerTheme = {
  name: "Sonora",
  bg: "rgba(13,10,22,0.72)",
  panel: "rgba(9,7,16,0.62)",
  card: "rgba(255,255,255,0.055)",
  border: "rgba(255,255,255,0.10)",
  text: "#f7f5ff",
  muted: "rgba(247,245,255,0.55)",
  accent: "#8b5cf6",
  accent2: "#22d3ee",
  onAccent: "#ffffff",
  glow: "#8b5cf6",
};

export function ColorsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const activeTrack = tracks[activeIndex];
  const [progress, setProgress] = useMockPlayback(activeTrack.duration, playing);

  const theme: PlayerTheme = {
    ...baseTheme,
    name: activeTrack.title,
    accent: activeTrack.accent,
    accent2: activeTrack.accent2,
    glow: activeTrack.accent,
    onAccent: readableOn(activeTrack.accent),
  };

  const handleSelectTrack = (index: number) => {
    if (index === activeIndex) {
      setPlaying((p) => !p);
      return;
    }
    setActiveIndex(index);
    setProgress(0);
    setPlaying(true);
  };

  return (
    <SnapSection id="colors" label="Colors from every cover">
      <div className="relative z-10">
        <SectionHeading
          index="02"
          eyebrow="Color"
          title="Colors from every cover"
          lede="Sonora reads the artwork, pulls its palette, and washes the whole room in it. Pick a track — the glow and the accents follow the cover."
          aside={
            <div className="flex items-center gap-3 rounded-2xl border border-line bg-white/[0.03] px-4 py-3 backdrop-blur-md">
              <span
                aria-hidden="true"
                className="size-8 shrink-0 rounded-full border border-white/15 transition-colors duration-500"
                style={{
                  background: `linear-gradient(135deg, ${activeTrack.accent}, ${activeTrack.accent2})`,
                }}
              />
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted">
                  Palette pulled
                </p>
                <p className="mt-0.5 text-[12.5px] font-medium text-foreground">
                  {activeTrack.accent.replace("#", "").toUpperCase()}
                  <span className="mx-1.5 text-muted">/</span>
                  {activeTrack.accent2.replace("#", "").toUpperCase()}
                </p>
              </div>
            </div>
          }
        />
      </div>

      <div className="relative isolate mt-5">
        {/* Ambient glow that follows the selected cover */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible">
          <div
            className="absolute -left-[7%] -top-[14%] h-[86%] w-[54%] rounded-full opacity-60 blur-[90px] transition-colors duration-700 ease-out"
            style={{ backgroundColor: activeTrack.accent }}
          />
          <div
            className="absolute -bottom-[16%] -right-[6%] h-[80%] w-[52%] rounded-full opacity-50 blur-[100px] transition-colors duration-700 ease-out"
            style={{ backgroundColor: activeTrack.accent2 }}
          />
          <div
            className="absolute left-1/2 top-[42%] h-[40%] w-[36%] -translate-x-1/2 rounded-full opacity-35 blur-[110px] transition-colors duration-700 ease-out"
            style={{ backgroundColor: activeTrack.accent }}
          />
        </div>

        <PlayerMockup
          theme={theme}
          layout="classic"
          activeIndex={activeIndex}
          playing={playing}
          progress={progress}
          onSelectTrack={handleSelectTrack}
          onTogglePlay={() => setPlaying((p) => !p)}
          className="relative z-10 h-auto w-full md:h-[min(620px,calc(100svh-330px))] md:min-h-[400px]"
        />
      </div>
    </SnapSection>
  );
}
