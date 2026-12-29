"use client";

import { useState, type CSSProperties } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  FolderOpen,
  Heart,
  Library,
  ListMusic,
  Palette,
  Pause,
  Play,
  Repeat,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { BrandMark } from "./brand-mark";
import { CoverArt } from "./cover-art";
import {
  categories,
  tracks,
  type PlayerLayout,
  type PlayerTheme,
} from "./data";
import { formatTime } from "./use-mock-playback";

const navItems = [
  { label: "Search", icon: Search },
  { label: "Liked Songs", icon: Heart, badge: "42" },
  { label: "Recents", icon: Clock },
  { label: "Local Files", icon: FolderOpen },
  { label: "Themes", icon: Palette, badge: "30" },
  { label: "Library", icon: Library, badge: "218" },
];

const playlists = ["Late Night", "Focus", "Kitchen Radio", "Cassette Club"];

export interface PlayerMockupProps {
  theme: PlayerTheme;
  layout?: PlayerLayout;
  activeIndex?: number;
  playing?: boolean;
  progress?: number;
  onSelectTrack?: (index: number) => void;
  onTogglePlay?: () => void;
  compact?: boolean;
  className?: string;
}

export function PlayerMockup({
  theme,
  layout = "classic",
  activeIndex = 0,
  playing = false,
  progress = 0,
  onSelectTrack,
  onTogglePlay,
  compact = false,
  className,
}: PlayerMockupProps) {
  const [category, setCategory] = useState("All");
  const interactive = Boolean(onSelectTrack);
  const visibleLimit = compact ? 3 : 4;
  const current = tracks[activeIndex] ?? tracks[0];
  const visibleTracks = tracks
    .map((track, index) => ({ track, index }))
    .filter(({ track }) => category === "All" || track.tags.includes(category));

  const style = {
    "--p-bg": theme.bg,
    "--p-panel": theme.panel,
    "--p-card": theme.card,
    "--p-border": theme.border,
    "--p-text": theme.text,
    "--p-muted": theme.muted,
    "--p-accent": theme.accent,
    "--p-accent-2": theme.accent2,
    "--p-on-accent": theme.onAccent,
    "--p-line": `color-mix(in oklab, ${theme.text} 14%, transparent)`,
    "--p-line-strong": `color-mix(in oklab, ${theme.text} 26%, transparent)`,
  } as CSSProperties;

  return (
    <div
      className={cn(
        "player-root relative isolate flex flex-col overflow-hidden rounded-[18px] border border-[var(--p-border)] bg-[var(--p-bg)] text-[var(--p-text)] shadow-[0_50px_140px_-40px_rgba(0,0,0,0.95),0_0_0_1px_rgba(255,255,255,0.04)_inset] backdrop-blur-2xl transition-colors duration-500",
        className,
      )}
      style={style}
    >
      {layout === "minimal" && (
        <div className="mx-3 mt-3 flex items-center justify-between gap-3 rounded-2xl border border-[var(--p-border)] bg-[var(--p-panel)] px-3.5 py-2 backdrop-blur-xl">
          <div className="flex items-center gap-2">
            <BrandMark className="size-4 text-[var(--p-text)]" />
            <span className="text-[13px] font-semibold tracking-[-0.02em]">Sonora</span>
          </div>
          <div className="hidden items-center gap-1 rounded-full border border-[var(--p-border)] bg-[var(--p-card)] px-1 py-1 sm:flex">
            {["Home", "Search", "Library", "Themes"].map((item, i) => (
              <span
                key={item}
                className={cn(
                  "rounded-full px-3 py-1 text-[11px] font-medium",
                  i === 0
                    ? "bg-[var(--p-accent)] text-[var(--p-on-accent)]"
                    : "text-[var(--p-muted)]",
                )}
              >
                {item}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--p-muted)] md:inline">
              7 MB
            </span>
            <span className="flex size-6 items-center justify-center rounded-full bg-[var(--p-accent)] text-[10px] font-semibold text-[var(--p-on-accent)]">
              K
            </span>
          </div>
        </div>
      )}

      <div className="flex min-h-0 flex-1">
        {layout !== "minimal" && (
          <aside
            className={cn(
              "hidden shrink-0 flex-col border-r border-[var(--p-border)] bg-[var(--p-panel)] py-3 sm:flex",
              layout === "slim" ? "w-[52px] items-center px-0" : "w-[188px] px-3 md:w-[204px]",
            )}
          >
            {layout === "slim" ? (
              <>
                <BrandMark className="mb-4 size-5 text-[var(--p-text)]" />
                <div className="flex flex-col items-center gap-1.5">
                  {navItems.map((item, i) => (
                    <span
                      key={item.label}
                      title={item.label}
                      className={cn(
                        "flex size-8 items-center justify-center rounded-lg transition-colors",
                        i === 1
                          ? "bg-[var(--p-accent)] text-[var(--p-on-accent)]"
                          : "text-[var(--p-muted)]",
                      )}
                    >
                      <item.icon className="size-4" strokeWidth={1.8} />
                      <span className="sr-only">{item.label}</span>
                    </span>
                  ))}
                </div>
                <span className="mt-auto flex size-8 items-center justify-center rounded-lg text-[var(--p-muted)]">
                  <ListMusic className="size-4" strokeWidth={1.8} />
                </span>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 px-1.5">
                  <BrandMark className="size-5 text-[var(--p-text)]" />
                  <span className="text-[13px] font-semibold tracking-[-0.02em]">Sonora</span>
                </div>

                <div className="mt-3 flex h-8 items-center gap-2 rounded-lg border border-[var(--p-border)] bg-[var(--p-card)] px-2.5 text-[12px] text-[var(--p-muted)]">
                  <Search className="size-3.5" strokeWidth={2} />
                  <span className="flex-1 truncate">Search</span>
                  <span className="rounded border border-[var(--p-border)] px-1 text-[9px] leading-4">
                    ⌘K
                  </span>
                </div>

                <nav aria-label="Library" className="mt-3 flex flex-col gap-0.5">
                  {navItems.map((item, i) => (
                    <span
                      key={item.label}
                      className={cn(
                        "flex h-7 items-center gap-2.5 rounded-md px-1.5 text-[12.5px] transition-colors",
                        i === 1 ? "text-[var(--p-text)]" : "text-[var(--p-muted)]",
                      )}
                    >
                      <item.icon
                        className={cn("size-3.5", i === 1 && "text-[var(--p-accent)]")}
                        strokeWidth={1.9}
                      />
                      <span className="flex-1 truncate">{item.label}</span>
                      {item.badge && (
                        <span className="text-[10px] tabular-nums text-[var(--p-muted)]">
                          {item.badge}
                        </span>
                      )}
                    </span>
                  ))}
                </nav>

                {!compact && (
                  <div className="mt-4 border-t border-[var(--p-border)] pt-3">
                    <p className="px-1.5 text-[9.5px] font-medium uppercase tracking-[0.2em] text-[var(--p-muted)]">
                      Playlists
                    </p>
                    <div className="mt-1.5 flex flex-col gap-0.5">
                      {playlists.map((name, i) => (
                        <span
                          key={name}
                          className="flex h-6 items-center gap-2 truncate px-1.5 text-[12px] text-[var(--p-muted)]"
                        >
                          <span
                            className="size-1 shrink-0 rounded-full"
                            style={{ opacity: 1 - i * 0.18, background: "var(--p-accent)" }}
                          />
                          {name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-auto rounded-lg border border-[var(--p-border)] bg-[var(--p-card)] px-2.5 py-2">
                  <div className="flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--p-muted)]">
                    <span>RAM</span>
                    <span className="text-[var(--p-text)]">7 MB</span>
                  </div>
                  <div className="mt-1.5 flex h-3 items-end gap-[3px]">
                    {[35, 55, 40, 70, 45, 60, 100, 50, 65, 45].map((h, i) => (
                      <span
                        key={i}
                        className="flex-1 rounded-sm"
                        style={{
                          height: `${h}%`,
                          background:
                            i === 6 ? "var(--p-accent)" : "var(--p-line-strong)",
                        }}
                      />
                    ))}
                  </div>
                </div>
              </>
            )}
          </aside>
        )}

        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          {layout !== "minimal" && (
            <div className="flex h-11 shrink-0 items-center gap-2 px-3 sm:px-4">
              <span className="flex size-7 items-center justify-center rounded-full border border-[var(--p-border)] bg-[var(--p-card)] text-[var(--p-muted)]">
                <ChevronLeft className="size-3.5" strokeWidth={2} />
              </span>
              <span className="flex size-7 items-center justify-center rounded-full border border-[var(--p-border)] bg-[var(--p-card)] text-[var(--p-muted)]">
                <ChevronRight className="size-3.5" strokeWidth={2} />
              </span>
              <div className="ml-1 hidden h-8 max-w-[320px] flex-1 items-center gap-2 rounded-full border border-[var(--p-border)] bg-[var(--p-card)] px-3 text-[12px] text-[var(--p-muted)] sm:flex">
                <Search className="size-3.5" strokeWidth={2} />
                <span className="truncate">What do you want to hear?</span>
              </div>
              <div className="ml-auto flex items-center gap-2">
                <span className="hidden rounded-full border border-[var(--p-border)] bg-[var(--p-card)] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--p-muted)] md:inline">
                  Lossless · 24-bit
                </span>
                <span className="hidden text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--p-muted)] md:inline">
                  7 MB
                </span>
                <span className="flex size-6 items-center justify-center rounded-full bg-[var(--p-accent)] text-[10px] font-semibold text-[var(--p-on-accent)]">
                  K
                </span>
              </div>
            </div>
          )}

          <div
            className={cn(
              "flex min-h-0 flex-1 flex-col pb-2",
              layout === "minimal" ? "px-4 pt-3 sm:px-5" : "px-3 pt-1 sm:px-4",
            )}
          >
            <div>
              <h3 className="text-[clamp(1.05rem,1.5vw,1.45rem)] font-semibold tracking-[-0.03em]">
                Good evening
              </h3>
              <p className="mt-0.5 text-[11.5px] text-[var(--p-muted)]">
                Pulled from your library · {visibleTracks.length} tracks
              </p>
            </div>

            <div className="no-scrollbar mt-2.5 flex items-center gap-1.5 overflow-x-auto">
              {categories.map((cat) => {
                const active = cat === category;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    aria-pressed={active}
                    className={cn(
                      "h-7 shrink-0 rounded-full px-3 text-[11.5px] font-medium transition-colors duration-300",
                      active
                        ? "bg-[var(--p-accent)] text-[var(--p-on-accent)]"
                        : "bg-[var(--p-card)] text-[var(--p-muted)] hover:text-[var(--p-text)]",
                    )}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div
              className={cn(
                "no-scrollbar mt-3 grid min-h-0 gap-x-2.5 gap-y-2.5 overflow-hidden",
                compact ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-3",
              )}
            >
              {visibleTracks.map(({ track, index }, position) => {
                const active = index === activeIndex;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={interactive ? () => onSelectTrack?.(index) : undefined}
                    aria-current={active ? "true" : undefined}
                    aria-label={
                      interactive
                        ? `${active && playing ? "Pause" : "Play"} ${track.title} by ${track.artist}`
                        : undefined
                    }
                    tabIndex={interactive ? 0 : -1}
                    className={cn(
                      "group relative min-w-0 rounded-xl border p-2 text-left transition-all duration-300",
                      active
                        ? "border-[var(--p-accent)] bg-[var(--p-card)]"
                        : "border-transparent hover:bg-[var(--p-card)]",
                      !interactive && "cursor-default",
                      compact
                        ? position >= visibleLimit && "hidden"
                        : position >= visibleLimit && "hidden sm:block",
                    )}
                  >
                    <div className="relative overflow-hidden rounded-lg">
                      <CoverArt
                        variant={track.cover}
                        accent={track.accent}
                        accent2={track.accent2}
                        className="h-[clamp(58px,9vh,104px)] w-full transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      <span
                        className={cn(
                          "absolute bottom-1.5 right-1.5 flex size-7 items-center justify-center rounded-full bg-[var(--p-accent)] text-[var(--p-on-accent)] shadow-lg transition duration-300",
                          active
                            ? "translate-y-0 opacity-100"
                            : "translate-y-1 opacity-0 group-hover:translate-y-0 group-hover:opacity-100",
                        )}
                      >
                        {active && playing ? (
                          <Pause className="size-3 fill-current" strokeWidth={0} />
                        ) : (
                          <Play className="size-3 translate-x-[1px] fill-current" strokeWidth={0} />
                        )}
                      </span>
                      {active && (
                        <span
                          className="absolute bottom-2 left-2 flex h-3 items-end gap-[2px]"
                          aria-hidden="true"
                        >
                          {[0.7, 1, 0.5].map((h, i) => (
                            <span
                              key={i}
                              className={cn(
                                "w-[2.5px] rounded-full bg-[var(--p-on-accent)]",
                                playing && "eq-bar",
                              )}
                              style={{
                                height: `${h * 12}px`,
                                animationDelay: `${i * 0.14}s`,
                              }}
                            />
                          ))}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 truncate text-[12.5px] font-medium tracking-[-0.01em]">
                      {track.title}
                    </p>
                    <p className="truncate text-[11px] text-[var(--p-muted)]">
                      {track.artist}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {layout === "minimal" ? (
        <div className="relative mx-3 mb-3 flex items-center gap-3 rounded-2xl border border-[var(--p-border)] bg-[var(--p-panel)] px-3 py-2.5 backdrop-blur-xl">
          <CoverArt
            variant={current.cover}
            accent={current.accent}
            accent2={current.accent2}
            className="size-9 shrink-0 rounded-lg"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12.5px] font-medium">{current.title}</p>
            <p className="truncate text-[11px] text-[var(--p-muted)]">{current.artist}</p>
          </div>
          <div className="hidden flex-1 items-center gap-2 sm:flex">
            <span className="text-[10px] tabular-nums text-[var(--p-muted)]">
              {formatTime(progress * current.duration)}
            </span>
            <span className="h-1 flex-1 overflow-hidden rounded-full bg-[var(--p-line)]">
              <span
                className="block h-full rounded-full bg-[var(--p-accent)]"
                style={{ width: `${progress * 100}%` }}
              />
            </span>
            <span className="text-[10px] tabular-nums text-[var(--p-muted)]">
              {formatTime(current.duration)}
            </span>
          </div>
          <span
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--p-accent)] text-[var(--p-on-accent)] transition-colors"
            aria-hidden="true"
          >
            {playing ? (
              <Pause className="size-4 fill-current" strokeWidth={0} />
            ) : (
              <Play className="size-4 translate-x-[1px] fill-current" strokeWidth={0} />
            )}
          </span>
        </div>
      ) : (
        <footer className="relative flex shrink-0 flex-col gap-2 border-t border-[var(--p-border)] bg-[var(--p-panel)] px-3 py-2.5 backdrop-blur-xl sm:h-16 sm:flex-row sm:items-center sm:gap-4 sm:py-0 sm:px-4">
          <span
            className="absolute inset-x-0 top-0 h-[2px] bg-[var(--p-line)] sm:hidden"
            aria-hidden="true"
          >
            <span
              className="block h-full bg-[var(--p-accent)]"
              style={{ width: `${progress * 100}%` }}
            />
          </span>

          <div className="flex min-w-0 items-center gap-2.5 sm:w-[30%]">
            <CoverArt
              variant={current.cover}
              accent={current.accent}
              accent2={current.accent2}
              className="size-9 shrink-0 rounded-md"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-medium">{current.title}</p>
              <p className="truncate text-[11px] text-[var(--p-muted)]">{current.artist}</p>
            </div>
            <Heart className="hidden size-3.5 shrink-0 text-[var(--p-muted)] sm:block" strokeWidth={1.9} />
          </div>

          <div className="flex min-w-0 flex-1 items-center justify-between gap-3 sm:flex-col sm:justify-center sm:gap-1">
            <div className="flex items-center gap-3">
              <Shuffle className="hidden size-3.5 text-[var(--p-muted)] sm:block" strokeWidth={1.9} />
              <SkipBack className="size-3.5 text-[var(--p-muted)]" strokeWidth={2} />
              <button
                type="button"
                onClick={onTogglePlay}
                disabled={!interactive}
                aria-label={playing ? "Pause" : "Play"}
                tabIndex={interactive ? 0 : -1}
                className={cn(
                  "flex size-9 items-center justify-center rounded-full bg-[var(--p-accent)] text-[var(--p-on-accent)] transition duration-300",
                  interactive && "hover:scale-105 active:scale-95",
                  !interactive && "cursor-default",
                )}
              >
                {playing ? (
                  <Pause className="size-4 fill-current" strokeWidth={0} />
                ) : (
                  <Play className="size-4 translate-x-[1px] fill-current" strokeWidth={0} />
                )}
              </button>
              <SkipForward className="size-3.5 text-[var(--p-muted)]" strokeWidth={2} />
              <Repeat className="hidden size-3.5 text-[var(--p-muted)] sm:block" strokeWidth={1.9} />
            </div>
            <div className="hidden w-full items-center gap-2 sm:flex">
              <span className="w-7 text-right text-[10px] tabular-nums text-[var(--p-muted)]">
                {formatTime(progress * current.duration)}
              </span>
              <span className="h-1 flex-1 overflow-hidden rounded-full bg-[var(--p-line)]">
                <span
                  className="block h-full rounded-full bg-[var(--p-accent)]"
                  style={{ width: `${progress * 100}%` }}
                />
              </span>
              <span className="w-7 text-[10px] tabular-nums text-[var(--p-muted)]">
                {formatTime(current.duration)}
              </span>
            </div>
          </div>

          <div className="hidden items-center justify-end gap-3 sm:flex sm:w-[30%]">
            <Volume2 className="size-3.5 text-[var(--p-muted)]" strokeWidth={1.9} />
            <span className="h-1 w-16 overflow-hidden rounded-full bg-[var(--p-line)]">
              <span className="block h-full w-2/3 rounded-full bg-[var(--p-text)]/60" />
            </span>
            <ListMusic className="size-3.5 text-[var(--p-muted)]" strokeWidth={1.9} />
          </div>
        </footer>
      )}
    </div>
  );
}
