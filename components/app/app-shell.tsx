"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Clock,
  Download,
  FolderOpen,
  Heart,
  Home,
  Library,
  LogOut,
  Menu as MenuIcon,
  Palette,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/landing/brand-mark";
import { cinemaStyles, looksThemes, type Track } from "@/components/landing/data";
import { accountMenuItems, UserMenu } from "@/components/site/user-menu";
import { CinemaView } from "@/components/app/cinema-view";
import { DownloadsView } from "@/components/app/downloads-view";
import { NowPlaying } from "@/components/app/now-playing";
import { PlayerBar, type RepeatMode } from "@/components/app/player-bar";
import {
  HomeView,
  LibraryView,
  LikedView,
  LocalView,
  RecentsView,
  SearchView,
  type TrackInteraction,
} from "@/components/app/music-views";
import { SettingsView } from "@/components/app/settings-view";
import { catalog, trackById, viewTitles, type AppView } from "@/components/app/app-data";
import { cn } from "@/lib/cn";
import type { SonoraSettings, SonoraUser } from "@/lib/session";

interface SidebarItem {
  view: AppView;
  label: string;
  icon: ReactNode;
}

const musicNav: SidebarItem[] = [
  { view: "home", label: "Home", icon: <Home className="size-4" /> },
  { view: "library", label: "Library", icon: <Library className="size-4" /> },
  { view: "liked", label: "Liked Songs", icon: <Heart className="size-4" /> },
  { view: "recents", label: "Recents", icon: <Clock className="size-4" /> },
  { view: "local", label: "Local Files", icon: <FolderOpen className="size-4" /> },
];

const toolNav: SidebarItem[] = [
  { view: "search", label: "Search", icon: <Search className="size-4" /> },
  { view: "cinema", label: "Cinema & Themes", icon: <Palette className="size-4" /> },
  { view: "downloads", label: "Downloads", icon: <Download className="size-4" /> },
  { view: "settings", label: "Settings", icon: <SlidersHorizontal className="size-4" /> },
];

function SidebarButton({
  item,
  active,
  onClick,
}: {
  item: SidebarItem;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium transition",
          active
            ? "bg-white/[0.09] text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
            : "text-muted hover:bg-white/[0.05] hover:text-foreground",
        )}
      >
        <span className={cn("shrink-0", active ? "text-foreground" : "text-muted")} aria-hidden="true">
          {item.icon}
        </span>
        <span className="truncate">{item.label}</span>
        {active && <span className="ml-auto size-1.5 shrink-0 rounded-full bg-aqua" aria-hidden="true" />}
      </button>
    </li>
  );
}

function SidebarContent({
  view,
  settings,
  onNavigate,
  onBackToLanding,
  onLogout,
  onClose,
}: {
  view: AppView;
  settings: SonoraSettings;
  onNavigate: (view: AppView) => void;
  onBackToLanding: () => void;
  onLogout: () => void;
  onClose?: () => void;
}) {
  return (
    <aside className="flex h-full w-[264px] shrink-0 flex-col border-r border-white/[0.07] bg-surface/75 backdrop-blur-2xl">
      <div className="flex h-16 shrink-0 items-center justify-between px-4">
        <button
          type="button"
          onClick={() => onNavigate("home")}
          aria-label="Sonora — Music home"
          className="flex items-center gap-2.5 rounded-full py-1 pr-1 text-foreground"
        >
          <BrandMark className="size-6 text-foreground/85" />
          <span className="text-[15px] font-semibold tracking-[-0.02em]">Sonora</span>
          <span className="rounded-full border border-white/10 px-2 py-0.5 text-[9.5px] font-medium uppercase tracking-[0.16em] text-muted">
            Desktop
          </span>
        </button>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="flex size-8 items-center justify-center rounded-full border border-white/10 text-muted transition hover:text-foreground"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <nav aria-label="Sonora app" className="no-scrollbar flex-1 overflow-y-auto px-3 pb-3">
        <p className="px-3 pb-1.5 pt-3 text-[10px] font-medium uppercase tracking-[0.22em] text-muted">Music</p>
        <ul className="flex flex-col gap-0.5">
          {musicNav.map((item) => (
            <SidebarButton
              key={item.view}
              item={item}
              active={view === item.view}
              onClick={() => onNavigate(item.view)}
            />
          ))}
        </ul>

        <div className="my-3 h-px bg-white/[0.06]" aria-hidden="true" />

        <p className="px-3 pb-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-muted">
          Discover &amp; tune
        </p>
        <ul className="flex flex-col gap-0.5">
          {toolNav.map((item) => (
            <SidebarButton
              key={item.view}
              item={item}
              active={view === item.view}
              onClick={() => onNavigate(item.view)}
            />
          ))}
        </ul>

        <div className="my-3 h-px bg-white/[0.06]" aria-hidden="true" />

        <button
          type="button"
          onClick={onBackToLanding}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium text-muted transition hover:bg-white/[0.06] hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to landing page
        </button>
        <button
          type="button"
          onClick={onLogout}
          className="mt-0.5 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium text-muted transition hover:bg-crimson/10 hover:text-crimson"
        >
          <LogOut className="size-4" aria-hidden="true" />
          Log Out
        </button>
      </nav>

      <div className="shrink-0 border-t border-white/[0.06] p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] text-muted">
          <span className="inline-flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-aqua animate-soft-pulse" aria-hidden="true" />
            Engine
          </span>
          <span className="tabular-nums text-foreground/80">
            {settings.renderMode === "low-ram" ? "7.0 MB idle" : "14.2 MB idle"}
          </span>
        </div>
        <p className="mt-1.5 text-[11px] text-muted/80">
          {settings.renderMode === "low-ram" ? "Low-RAM renderer" : "GPU accelerated"} · v0.9.2
        </p>
      </div>
    </aside>
  );
}

export interface AppShellProps {
  user: SonoraUser;
  settings: SonoraSettings;
  view: AppView;
  onViewChange: (view: AppView) => void;
  onSettingsChange: (next: SonoraSettings) => void;
  onUserChange: (next: SonoraUser) => void;
  onLogout: () => void;
  onBackToLanding: () => void;
}

export function AppShell({
  user,
  settings,
  view,
  onViewChange,
  onSettingsChange,
  onUserChange,
  onLogout,
  onBackToLanding,
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [lyricsOpen, setLyricsOpen] = useState(false);

  const [currentId, setCurrentId] = useState(catalog[0].id);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>("off");
  const [likedIds, setLikedIds] = useState<string[]>(["midnight-static", "citrus-halo"]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [offlineIds, setOfflineIds] = useState<string[]>([]);

  const current = trackById(currentId) ?? catalog[0];
  const progressRef = useRef(0);
  const mainRef = useRef<HTMLElement>(null);
  const endRef = useRef<() => void>(() => {});

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [view]);

  const pushRecent = (id: string) =>
    setRecentIds((prev) => [id, ...prev.filter((item) => item !== id)].slice(0, 8));

  const selectTrack = (id: string, autoplay: boolean) => {
    progressRef.current = 0;
    setCurrentId(id);
    setProgress(0);
    setPlaying(autoplay);
    pushRecent(id);
  };

  const togglePlay = () => {
    if (!playing && progressRef.current >= current.duration - 0.05) {
      progressRef.current = 0;
      setProgress(0);
    }
    if (!playing) pushRecent(currentId);
    setPlaying((prev) => !prev);
  };

  const seek = (seconds: number) => {
    const clamped = Math.min(Math.max(0, seconds), current.duration);
    progressRef.current = clamped;
    setProgress(clamped);
  };

  useEffect(() => {
    endRef.current = () => {
      if (repeat === "one") return;
      if (shuffle) {
        const others = catalog.filter((track) => track.id !== currentId);
        const pick = others[Math.floor(Math.random() * others.length)];
        if (pick) selectTrack(pick.id, true);
        return;
      }
      const index = catalog.findIndex((track) => track.id === currentId);
      if (index === catalog.length - 1) {
        if (repeat === "all") selectTrack(catalog[0].id, true);
        else setPlaying(false);
        return;
      }
      selectTrack(catalog[index + 1].id, true);
    };
  });

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    const duration = current.duration;

    const tick = (now: number) => {
      const delta = (now - last) / 1000;
      last = now;
      const next = progressRef.current + delta;
      if (next >= duration) {
        progressRef.current = 0;
        setProgress(0);
        endRef.current();
      } else {
        progressRef.current = next;
        setProgress(next);
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, current.duration]);

  const goNext = () => {
    if (shuffle) {
      const others = catalog.filter((track) => track.id !== currentId);
      const pick = others[Math.floor(Math.random() * others.length)];
      if (pick) selectTrack(pick.id, playing);
      return;
    }
    const index = catalog.findIndex((track) => track.id === currentId);
    selectTrack(catalog[(index + 1) % catalog.length].id, playing);
  };

  const goPrev = () => {
    if (progressRef.current > 3) {
      seek(0);
      return;
    }
    const index = catalog.findIndex((track) => track.id === currentId);
    selectTrack(catalog[(index - 1 + catalog.length) % catalog.length].id, playing);
  };

  const handleActivate = (track: Track) => {
    if (track.id === currentId) togglePlay();
    else selectTrack(track.id, true);
  };

  const handleToggleLike = (track: Track) => {
    setLikedIds((prev) =>
      prev.includes(track.id) ? prev.filter((id) => id !== track.id) : [...prev, track.id],
    );
  };

  const handleToggleOffline = (trackId: string) => {
    setOfflineIds((prev) =>
      prev.includes(trackId) ? prev.filter((id) => id !== trackId) : [...prev, trackId],
    );
  };

  const navigateTo = (next: AppView) => {
    onViewChange(next);
    setLyricsOpen(false);
    setSidebarOpen(false);
  };

  const theme = looksThemes.find((item) => item.name === settings.ambientTheme) ?? looksThemes[0];
  const glowPrimary = settings.dynamicCoverColors ? current.accent : theme.accent;
  const glowSecondary = settings.dynamicCoverColors ? current.accent2 : theme.accent2;

  const activeStyle = cinemaStyles.find((style) => style.id === settings.cinemaMode) ?? cinemaStyles[0];
  const ratio = current.duration > 0 ? progress / current.duration : 0;

  const interaction: TrackInteraction = {
    currentId,
    playing,
    likedIds,
    onActivate: handleActivate,
    onToggleLike: handleToggleLike,
  };

  const sidebar = (onClose?: () => void) => (
    <SidebarContent
      view={view}
      settings={settings}
      onNavigate={navigateTo}
      onBackToLanding={onBackToLanding}
      onLogout={onLogout}
      onClose={onClose}
    />
  );

  let content: ReactNode = null;
  switch (view) {
    case "home":
      content = <HomeView user={user} recentIds={recentIds} interaction={interaction} />;
      break;
    case "library":
      content = <LibraryView interaction={interaction} />;
      break;
    case "liked":
      content = <LikedView interaction={interaction} />;
      break;
    case "recents":
      content = <RecentsView recentIds={recentIds} interaction={interaction} />;
      break;
    case "local":
      content = <LocalView interaction={interaction} />;
      break;
    case "search":
      content = <SearchView interaction={interaction} />;
      break;
    case "cinema":
      content = (
        <CinemaView settings={settings} onSettingsChange={onSettingsChange} track={current} ratio={ratio} />
      );
      break;
    case "downloads":
      content = (
        <DownloadsView
          offlineIds={offlineIds}
          onToggleOffline={handleToggleOffline}
          interaction={interaction}
        />
      );
      break;
    case "settings":
      content = (
        <SettingsView
          user={user}
          settings={settings}
          onSaveSettings={onSettingsChange}
          onSaveProfile={onUserChange}
        />
      );
      break;
  }

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-background text-foreground">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-[32%] left-[8%] h-[66vh] w-[60vw] rounded-full opacity-30 blur-[140px] transition-colors duration-1000"
          style={{ backgroundColor: glowPrimary }}
        />
        <div
          className="absolute -bottom-[34%] right-[2%] h-[58vh] w-[46vw] rounded-full opacity-25 blur-[140px] transition-colors duration-1000"
          style={{ backgroundColor: glowSecondary }}
        />
      </div>

      <div className="relative z-10 flex min-h-0 flex-1">
        <div className="hidden h-full lg:block">{sidebar()}</div>

        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              key="sidebar-drawer"
              className="fixed inset-0 z-50 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div
                aria-hidden="true"
                onClick={() => setSidebarOpen(false)}
                className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              />
              <motion.div
                initial={{ x: -28, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -28, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-y-0 left-0 h-full shadow-[24px_0_80px_rgba(0,0,0,0.7)]"
              >
                {sidebar(() => setSidebarOpen(false))}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
          <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-white/[0.06] px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
                className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/10 text-foreground transition hover:border-white/25 lg:hidden"
              >
                <MenuIcon className="size-4" aria-hidden="true" />
              </button>
              <div className="min-w-0">
                <p className="truncate text-[10px] font-medium uppercase tracking-[0.22em] text-muted">
                  Sonora Desktop
                </p>
                <p className="truncate text-[13.5px] font-semibold tracking-[-0.01em] text-foreground">
                  {viewTitles[view]}
                </p>
              </div>
            </div>

            <UserMenu
              user={user}
              items={accountMenuItems({
                music: () => navigateTo("home"),
                settings: () => navigateTo("settings"),
                themes: () => navigateTo("cinema"),
                downloads: () => navigateTo("downloads"),
                logout: onLogout,
              })}
            />
          </header>

          <div className="relative min-h-0 flex-1">
            <main
              ref={mainRef}
              className="h-full overflow-y-auto overscroll-contain px-5 pt-6 sm:px-8"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={view}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="mx-auto w-full max-w-[1180px]"
                >
                  {content}
                </motion.div>
              </AnimatePresence>
            </main>

            <AnimatePresence>
              {lyricsOpen && (
                <NowPlaying
                  key="now-playing"
                  track={current}
                  progress={progress}
                  ratio={ratio}
                  mode={activeStyle}
                  lyricsSize={settings.lyricsSize}
                  onClose={() => setLyricsOpen(false)}
                />
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <PlayerBar
        track={current}
        playing={playing}
        progress={progress}
        volume={volume}
        muted={muted}
        shuffle={shuffle}
        repeat={repeat}
        liked={likedIds.includes(currentId)}
        lyricsOpen={lyricsOpen}
        onTogglePlay={togglePlay}
        onSeek={seek}
        onVolume={(value) => {
          setVolume(value);
          setMuted(value === 0);
        }}
        onToggleMute={() => setMuted((prev) => !prev)}
        onToggleShuffle={() => setShuffle((prev) => !prev)}
        onCycleRepeat={() =>
          setRepeat((prev) => (prev === "off" ? "all" : prev === "all" ? "one" : "off"))
        }
        onPrev={goPrev}
        onNext={goNext}
        onToggleLike={() => handleToggleLike(current)}
        onToggleLyrics={() => setLyricsOpen((prev) => !prev)}
      />
    </div>
  );
}
