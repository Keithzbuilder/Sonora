"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Download, HardDrive } from "lucide-react";
import { tracks } from "@/components/landing/data";
import { installers, trackSizeMb } from "@/components/app/app-data";
import { TrackRow, type TrackInteraction } from "@/components/app/music-views";
import { cn } from "@/lib/cn";

function formatMb(value: number): string {
  return `${value.toFixed(1)} MB`;
}

export function DownloadsView({
  offlineIds,
  onToggleOffline,
  interaction,
}: {
  offlineIds: string[];
  onToggleOffline: (trackId: string) => void;
  interaction: TrackInteraction;
}) {
  const [progress, setProgress] = useState<Record<string, number>>({});
  const [installerDone, setInstallerDone] = useState<string[]>([]);
  const progressRef = useRef<Record<string, number>>({});
  const toggleRef = useRef(onToggleOffline);

  useEffect(() => {
    toggleRef.current = onToggleOffline;
  }, [onToggleOffline]);

  const pendingCount = Object.keys(progress).length;

  useEffect(() => {
    if (pendingCount === 0) return;
    const timer = window.setInterval(() => {
      const previous = progressRef.current;
      const next: Record<string, number> = {};
      const completed: string[] = [];

      for (const [key, pct] of Object.entries(previous)) {
        if (pct >= 100) completed.push(key);
        else next[key] = Math.min(100, pct + 8 + Math.random() * 10);
      }

      progressRef.current = next;
      setProgress(next);

      for (const key of completed) {
        if (key.startsWith("installer:")) {
          setInstallerDone((done) => (done.includes(key) ? done : [...done, key]));
        } else if (key.startsWith("track:")) {
          toggleRef.current(key.slice("track:".length));
        }
      }
    }, 140);
    return () => window.clearInterval(timer);
  }, [pendingCount]);

  const start = (key: string) => {
    if (progressRef.current[key] !== undefined) return;
    const next = { ...progressRef.current, [key]: 0 };
    progressRef.current = next;
    setProgress(next);
  };

  const startInstaller = (id: string) => {
    setInstallerDone((done) => done.filter((key) => key !== `installer:${id}`));
    start(`installer:${id}`);
  };

  const offlineTracks = tracks.filter((track) => offlineIds.includes(track.id));
  const cachedMb = offlineTracks.reduce((total, track) => total + trackSizeMb(track), 0);

  return (
    <div className="pb-14">
      <header>
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-muted">Offline &amp; desktop</p>
        <h2 className="mt-2.5 font-serif text-[clamp(2rem,4.4vw,3.2rem)] leading-[1.02] text-foreground">
          Downloads
        </h2>
        <p className="mt-2.5 max-w-[62ch] text-[14px] leading-relaxed text-muted text-pretty">
          Keep tracks offline and grab the tiny desktop installers. Everything here is simulated — no
          bytes actually leave this tab.
        </p>
      </header>

      <div className="mt-7 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section
          aria-labelledby="offline-heading"
          className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <h3 id="offline-heading" className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
              Offline tracks
            </h3>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 text-[11px] tabular-nums text-muted">
              <HardDrive className="size-3.5" aria-hidden="true" />
              {offlineTracks.length} saved · {formatMb(cachedMb)} cached
            </span>
          </div>

          <ul className="mt-3 flex flex-col gap-0.5">
            {tracks.map((track) => {
              const pct = progress[`track:${track.id}`];
              const saved = offlineIds.includes(track.id);
              let action: ReactNode;

              if (pct !== undefined) {
                action = (
                  <span className="hidden w-[118px] flex-col gap-1 sm:flex" aria-live="polite">
                    <span className="h-1 overflow-hidden rounded-full bg-white/10">
                      <span
                        className="block h-full rounded-full bg-foreground transition-[width] duration-150"
                        style={{ width: `${pct}%` }}
                      />
                    </span>
                    <span className="text-[10.5px] tabular-nums text-muted">
                      Saving… {Math.round(pct)}%
                    </span>
                  </span>
                );
              } else {
                action = (
                  <button
                    type="button"
                    onClick={() => (saved ? onToggleOffline(track.id) : start(`track:${track.id}`))}
                    aria-label={
                      saved ? `Remove ${track.title} from offline tracks` : `Save ${track.title} offline`
                    }
                    className={cn(
                      "flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-[12px] font-medium transition",
                      saved
                        ? "border-white/25 bg-white/[0.1] text-foreground hover:border-crimson/50 hover:text-crimson"
                        : "border-white/10 text-muted hover:border-white/25 hover:text-foreground",
                    )}
                  >
                    {saved ? (
                      <Check className="size-3.5" aria-hidden="true" />
                    ) : (
                      <Download className="size-3.5" aria-hidden="true" />
                    )}
                    <span className="hidden sm:inline">
                      {saved ? "Saved" : `${trackSizeMb(track).toFixed(1)} MB`}
                    </span>
                  </button>
                );
              }

              return <TrackRow key={track.id} track={track} interaction={interaction} action={action} />;
            })}
          </ul>

          <p className="mt-3 px-1 text-[12px] leading-relaxed text-muted">
            Offline copies use the <span className="text-foreground/80">Balanced · 160 kbps</span> profile.
            Change it in Settings.
          </p>
        </section>

        <section
          aria-labelledby="installer-heading"
          className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-4 sm:p-5"
        >
          <h3 id="installer-heading" className="px-1 text-[15px] font-semibold tracking-[-0.01em] text-foreground">
            Desktop app
          </h3>
          <p className="mt-0.5 px-1 text-[12.5px] text-muted">Version 0.9.2 · 7 MB installed</p>

          <ul className="mt-4 flex flex-col gap-3">
            {installers.map((installer) => {
              const key = `installer:${installer.id}`;
              const pct = progress[key];
              const done = installerDone.includes(key);
              const platform = installer.id === "windows" ? "Windows" : "macOS";

              return (
                <li key={installer.id} className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[13.5px] font-semibold text-foreground">{installer.name}</p>
                      <p className="mt-0.5 text-[12px] text-muted">{installer.meta}</p>
                    </div>
                    <span className="shrink-0 rounded-full border border-white/10 px-2 py-0.5 text-[10.5px] tabular-nums text-muted">
                      {installer.sizeMb.toFixed(1)} MB
                    </span>
                  </div>
                  <p className="mt-2 truncate text-[11px] text-muted">{installer.fileName}</p>

                  {pct !== undefined ? (
                    <div className="mt-3" aria-live="polite">
                      <div className="h-1 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-foreground transition-[width] duration-150"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="mt-1.5 text-[11px] tabular-nums text-muted">
                        Downloading… {Math.round(pct)}%
                      </p>
                    </div>
                  ) : done ? (
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-aqua">
                        <Check className="size-4" aria-hidden="true" />
                        Downloaded
                      </span>
                      <button
                        type="button"
                        onClick={() => startInstaller(installer.id)}
                        className="text-[12px] text-muted underline underline-offset-2 transition hover:text-foreground"
                      >
                        Download again
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => startInstaller(installer.id)}
                      className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-full bg-foreground text-[12.5px] font-semibold text-background transition hover:bg-white"
                    >
                      <Download className="size-3.5" aria-hidden="true" />
                      Download for {platform}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>

          <p className="mt-4 px-1 text-[11.5px] leading-relaxed text-muted">
            Installer files are simulated for this demo.
          </p>
        </section>
      </div>
    </div>
  );
}
