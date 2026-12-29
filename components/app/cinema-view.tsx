"use client";

import { Check, Palette } from "lucide-react";
import { CoverArt } from "@/components/landing/cover-art";
import { cinemaStyles, looksThemes, type Track } from "@/components/landing/data";
import { LyricStage } from "@/components/app/lyric-stage";
import { cn } from "@/lib/cn";
import type { SonoraSettings } from "@/lib/session";

export function CinemaView({
  settings,
  onSettingsChange,
  track,
  ratio,
}: {
  settings: SonoraSettings;
  onSettingsChange: (next: SonoraSettings) => void;
  track: Track;
  ratio: number;
}) {
  const activeStyle = cinemaStyles.find((style) => style.id === settings.cinemaMode) ?? cinemaStyles[0];
  const followCover = settings.dynamicCoverColors;
  const pinnedTheme = looksThemes.find((theme) => theme.name === settings.ambientTheme) ?? looksThemes[0];

  return (
    <div className="pb-14">
      <header>
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-muted">Look &amp; feel</p>
        <h2 className="mt-2.5 font-serif text-[clamp(2rem,4.4vw,3.2rem)] leading-[1.02] text-foreground">
          Cinema &amp; themes
        </h2>
        <p className="mt-2.5 max-w-[62ch] text-[14px] leading-relaxed text-muted text-pretty">
          Let the room take its colors from the artwork, or pin one of ten themes. Then restyle the
          lyrics with any of fourteen cinema modes.
        </p>
      </header>

      <section aria-labelledby="ambient-theme-heading" className="mt-9">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 id="ambient-theme-heading" className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
              Ambient glow
            </h3>
            <p className="mt-0.5 text-[12.5px] text-muted" role="status">
              {followCover
                ? `Following the cover — ${track.title} by ${track.artist}`
                : `Pinned to ${pinnedTheme.name}`}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-muted">
            <Palette className="size-3.5" aria-hidden="true" />
            {followCover ? "Dynamic cover colors · on" : "Dynamic cover colors · off"}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          <button
            type="button"
            aria-pressed={followCover}
            onClick={() => onSettingsChange({ ...settings, dynamicCoverColors: true })}
            className={cn(
              "group rounded-2xl border p-2.5 text-left transition",
              followCover
                ? "border-white/35 bg-white/[0.08]"
                : "border-white/[0.07] bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.05]",
            )}
          >
            <span
              aria-hidden="true"
              className="relative block h-12 w-full overflow-hidden rounded-xl transition duration-700"
              style={{
                background: `linear-gradient(135deg, ${track.accent}, ${track.accent2})`,
              }}
            >
              {followCover && (
                <span className="absolute right-1.5 top-1.5 flex size-5 items-center justify-center rounded-full bg-black/55 text-white">
                  <Check className="size-3" />
                </span>
              )}
            </span>
            <span className="mt-2 block truncate text-[12.5px] font-medium text-foreground">Follow cover</span>
            <span className="block truncate text-[11px] text-muted">Auto · from artwork</span>
          </button>

          {looksThemes.map((theme) => {
            const selected = !followCover && settings.ambientTheme === theme.name;
            return (
              <button
                key={theme.name}
                type="button"
                aria-pressed={selected}
                onClick={() =>
                  onSettingsChange({ ...settings, dynamicCoverColors: false, ambientTheme: theme.name })
                }
                className={cn(
                  "group rounded-2xl border p-2.5 text-left transition",
                  selected
                    ? "border-white/35 bg-white/[0.08]"
                    : "border-white/[0.07] bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.05]",
                )}
              >
                <span
                  aria-hidden="true"
                  className="relative block h-12 w-full overflow-hidden rounded-xl"
                  style={{ background: `linear-gradient(135deg, ${theme.glow}, ${theme.accent2})` }}
                >
                  {selected && (
                    <span className="absolute right-1.5 top-1.5 flex size-5 items-center justify-center rounded-full bg-black/55 text-white">
                      <Check className="size-3" />
                    </span>
                  )}
                </span>
                <span className="mt-2 block truncate text-[12.5px] font-medium text-foreground">{theme.name}</span>
                <span className="block truncate text-[11px] text-muted">{theme.accent.toUpperCase()} · {theme.accent2.toUpperCase()}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="cinema-mode-heading" className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 id="cinema-mode-heading" className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
              Cinema lyric modes
            </h3>
            <p className="mt-0.5 text-[12.5px] text-muted">Fourteen ways to set a lyric — pick one for Now Playing.</p>
          </div>
          <span className="text-[12px] text-muted" role="status">
            {activeStyle.name} · {activeStyle.note}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {cinemaStyles.map((style) => {
            const selected = settings.cinemaMode === style.id;
            return (
              <button
                key={style.id}
                type="button"
                aria-pressed={selected}
                onClick={() => onSettingsChange({ ...settings, cinemaMode: style.id })}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border p-3 text-left transition",
                  selected
                    ? "border-white/35 bg-white/[0.08]"
                    : "border-white/[0.07] bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.05]",
                )}
              >
                <span
                  aria-hidden="true"
                  className="size-9 shrink-0 rounded-lg border border-white/10"
                  style={{ background: `linear-gradient(135deg, ${style.accent}, ${style.accent2})` }}
                />
                <span className="min-w-0">
                  <span className="block truncate text-[12.5px] font-medium text-foreground">{style.name}</span>
                  <span className="block truncate text-[11px] text-muted">{style.note}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="cinema-preview-heading" className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 id="cinema-preview-heading" className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
              Live preview
            </h3>
            <p className="mt-0.5 text-[12.5px] text-muted">
              {activeStyle.name} · {activeStyle.note} · driving {track.title}
            </p>
          </div>
          <p className="text-[12px] text-muted">
            Open the <span className="text-foreground/80">Lyrics</span> panel from the player bar to see it in full.
          </p>
        </div>

        <div className="relative mt-4 aspect-[4/3] overflow-hidden rounded-[28px] border border-white/10 bg-black shadow-[0_40px_100px_-40px_rgba(0,0,0,1)] sm:aspect-[16/7]">
          <CoverArt
            variant={track.cover}
            accent={track.accent}
            accent2={track.accent2}
            grain={false}
            className="absolute inset-0 scale-125 opacity-55 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/40"
          />
          <LyricStage mode={activeStyle} ratio={ratio} size={settings.lyricsSize} className="absolute inset-0" />
        </div>
      </section>
    </div>
  );
}
