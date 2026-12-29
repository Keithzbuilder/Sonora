"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  Clock,
  Download,
  FolderOpen,
  Heart,
  Home,
  Library,
  ListMusic,
  LogOut,
  Menu as MenuIcon,
  Palette,
  Plus,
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
import { PlaylistCover, PlaylistsView, PlaylistView } from "@/components/app/playlist-views";
import {
  AddToPlaylistDialog,
  AddTracksDialog,
  DeletePlaylistDialog,
  PlaylistFormDialog,
} from "@/components/app/playlist-dialogs";
import { AddSongDialog } from "@/components/app/add-song-dialog";
import { ImportedPlayback } from "@/components/app/imported-playback";
import { catalog, trackById, viewTitles, type AppView } from "@/components/app/app-data";
import { cn } from "@/lib/cn";
import {
  isImportedTrack,
  loadImportedTracks,
  moveImportedTracks,
  paletteFromImage,
  saveImportedTracks,
  setImportedTrackRegistry,
  type ImportedTrack,
} from "@/lib/imported-tracks";
import {
  loadPlaylists,
  movePlaylists,
  newPlaylist,
  playlistTracks,
  savePlaylists,
  type Playlist,
} from "@/lib/playlists";
import { renameAccount, type SonoraSettings, type SonoraUser } from "@/lib/session";
import {
  loadSpotifySession,
  saveSpotifySession,
  type SpotifySession,
} from "@/lib/spotify-session";

interface SidebarItem {
  view: AppView;
  label: string;
  icon: ReactNode;
}

function randomTrackId(tracks: Track[]): string | undefined {
  if (tracks.length === 0) return undefined;
  return tracks[Math.floor(Math.random() * tracks.length)]?.id;
}

const musicNav: SidebarItem[] = [
  { view: "home", label: "Home", icon: <Home className="size-4" /> },
  { view: "library", label: "Library", icon: <Library className="size-4" /> },
  { view: "playlists", label: "Playlists", icon: <ListMusic className="size-4" /> },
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
  playlists,
  activePlaylistId,
  onNavigate,
  onOpenPlaylist,
  onNewPlaylist,
  onBackToLanding,
  onLogout,
  onClose,
}: {
  view: AppView;
  settings: SonoraSettings;
  playlists: Playlist[];
  activePlaylistId: string | null;
  onNavigate: (view: AppView) => void;
  onOpenPlaylist: (id: string) => void;
  onNewPlaylist: () => void;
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

        <div className="my-3 flex items-center justify-between px-3">
          <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-muted">Your playlists</p>
          <button
            type="button"
            onClick={() => {
              onNewPlaylist();
              onClose?.();
            }}
            aria-label="New playlist"
            title="New playlist"
            className="flex size-6 items-center justify-center rounded-full border border-white/10 text-muted transition hover:border-white/25 hover:text-foreground"
          >
            <Plus className="size-3.5" aria-hidden="true" />
          </button>
        </div>
        {playlists.length > 0 ? (
          <ul className="flex flex-col gap-0.5">
            {playlists.map((playlist) => {
              const active = view === "playlist" && activePlaylistId === playlist.id;
              const count = playlist.trackIds.length;
              return (
                <li key={playlist.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenPlaylist(playlist.id);
                      onClose?.();
                    }}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-xl px-3 py-1.5 text-left text-[13px] font-medium transition",
                      active
                        ? "bg-white/[0.09] text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                        : "text-muted hover:bg-white/[0.05] hover:text-foreground",
                    )}
                  >
                    <PlaylistCover
                      playlist={playlist}
                      className="size-6 shrink-0 rounded-md border border-white/10"
                    />
                    <span className="min-w-0 flex-1 truncate">{playlist.name}</span>
                    <span className="shrink-0 text-[11px] tabular-nums text-muted/80">{count}</span>
                    {active && <span className="size-1.5 shrink-0 rounded-full bg-aqua" aria-hidden="true" />}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <button
            type="button"
            onClick={() => {
              onNewPlaylist();
              onClose?.();
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[12.5px] text-muted transition hover:bg-white/[0.05] hover:text-foreground"
          >
            <ListMusic className="size-4 shrink-0" aria-hidden="true" />
            No playlists yet — create one
          </button>
        )}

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

type PlaylistDialogState =
  | { type: "add-song" }
  | { type: "create" }
  | { type: "rename"; playlistId: string }
  | { type: "delete"; playlistId: string }
  | { type: "add-tracks"; playlistId: string }
  | { type: "add-to-playlist"; trackId: string }
  | null;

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
  // Imported tracks load first so playlists can resolve their IDs during sanitizing.
  const [customTracks, setCustomTracks] = useState<ImportedTrack[]>(() => {
    const loaded = loadImportedTracks(user.email);
    setImportedTrackRegistry(loaded);
    return loaded;
  });
  const [playlists, setPlaylists] = useState<Playlist[]>(() => loadPlaylists(user.email));
  const [spotifySession, setSpotifySession] = useState<SpotifySession>(() => loadSpotifySession());
  const [engineDuration, setEngineDuration] = useState(0);
  const [seekRequest, setSeekRequest] = useState<{ token: number; seconds: number } | null>(null);
  const [activePlaylistId, setActivePlaylistId] = useState<string | null>(null);
  const [queuePlaylistId, setQueuePlaylistId] = useState<string | null>(null);
  const [dialog, setDialog] = useState<PlaylistDialogState>(null);
  const [toast, setToast] = useState<string | null>(null);

  const current = trackById(currentId) ?? catalog[0];
  const currentImported = isImportedTrack(current);
  const currentDuration = currentImported
    ? engineDuration > 0
      ? engineDuration
      : current.duration
    : current.duration;
  const activePlaylist = activePlaylistId
    ? (playlists.find((playlist) => playlist.id === activePlaylistId) ?? null)
    : null;
  const queuePlaylist = queuePlaylistId
    ? (playlists.find((playlist) => playlist.id === queuePlaylistId) ?? null)
    : null;
  const queueTracks = useMemo(() => {
    if (!queuePlaylist) return catalog;
    const resolved = playlistTracks(queuePlaylist);
    return resolved.length > 0 ? resolved : catalog;
  }, [queuePlaylist]);

  const progressRef = useRef(0);
  const mainRef = useRef<HTMLElement>(null);
  const endRef = useRef<() => void>(() => {});
  const playlistOwnerRef = useRef(user.email);
  const libraryOwnerRef = useRef(user.email);
  const paletteAttemptsRef = useRef<Set<string>>(new Set());
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [view]);

  const updateCustomTracks = useCallback(
    (updater: (prev: ImportedTrack[]) => ImportedTrack[]) => {
      setCustomTracks((prev) => {
        const next = updater(prev);
        setImportedTrackRegistry(next);
        return next;
      });
    },
    [],
  );

  useEffect(() => {
    if (libraryOwnerRef.current !== user.email) return;
    saveImportedTracks(user.email, customTracks);
  }, [user.email, customTracks]);

  useEffect(() => {
    if (playlistOwnerRef.current !== user.email) return;
    savePlaylists(user.email, playlists);
  }, [user.email, playlists]);

  useEffect(() => {
    if (playlistOwnerRef.current === user.email && libraryOwnerRef.current === user.email) return;
    playlistOwnerRef.current = user.email;
    libraryOwnerRef.current = user.email;
    const nextTracks = loadImportedTracks(user.email);
    setImportedTrackRegistry(nextTracks);
    setCustomTracks(nextTracks);
    setPlaylists(loadPlaylists(user.email));
  }, [user.email]);

  useEffect(() => {
    if (!isImportedTrack(current)) return;
    const { id, thumbnail, paletteFromImage: paletteReady } = current;
    if (!thumbnail || paletteReady || paletteAttemptsRef.current.has(id)) return;
    paletteAttemptsRef.current.add(id);
    let cancelled = false;
    void paletteFromImage(thumbnail).then((palette) => {
      if (cancelled || !palette) return;
      updateCustomTracks((prev) =>
        prev.map((track) =>
          track.id === id
            ? { ...track, accent: palette.accent, accent2: palette.accent2, paletteFromImage: true }
            : track,
        ),
      );
    });
    return () => {
      cancelled = true;
    };
  }, [current, updateCustomTracks]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const announce = (message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2400);
  };

  const pushRecent = (id: string) =>
    setRecentIds((prev) => [id, ...prev.filter((item) => item !== id)].slice(0, 8));

  const selectTrack = (id: string, autoplay: boolean) => {
    progressRef.current = 0;
    setCurrentId(id);
    setProgress(0);
    setEngineDuration(0);
    setSeekRequest(null);
    setPlaying(autoplay);
    pushRecent(id);
  };

  const togglePlay = () => {
    if (!playing && currentDuration > 0 && progressRef.current >= currentDuration - 0.05) {
      progressRef.current = 0;
      setProgress(0);
      if (currentImported) {
        setSeekRequest((prev) => ({ token: (prev?.token ?? 0) + 1, seconds: 0 }));
      }
    }
    if (!playing) pushRecent(currentId);
    setPlaying((prev) => !prev);
  };

  const seek = (seconds: number) => {
    const max = currentDuration > 0 ? currentDuration : Math.max(0, seconds);
    const clamped = Math.min(Math.max(0, seconds), max);
    progressRef.current = clamped;
    setProgress(clamped);
    if (currentImported) {
      setSeekRequest((prev) => ({ token: (prev?.token ?? 0) + 1, seconds: clamped }));
    }
  };

  useEffect(() => {
    endRef.current = () => {
      if (repeat === "one") return;
      if (shuffle) {
        const others = queueTracks.filter((track) => track.id !== currentId);
        const pick = others[Math.floor(Math.random() * others.length)];
        if (pick) selectTrack(pick.id, true);
        else if (repeat === "all") selectTrack(currentId, true);
        else setPlaying(false);
        return;
      }
      const index = queueTracks.findIndex((track) => track.id === currentId);
      if (index === -1) {
        selectTrack(queueTracks[0].id, true);
        return;
      }
      if (index === queueTracks.length - 1) {
        if (repeat === "all") selectTrack(queueTracks[0].id, true);
        else setPlaying(false);
        return;
      }
      selectTrack(queueTracks[index + 1].id, true);
    };
  });

  useEffect(() => {
    if (!playing || currentImported) return;
    let frame = 0;
    let last = performance.now();
    const duration = current.duration;
    if (duration <= 0) return;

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
  }, [playing, current.duration, currentImported]);

  const goNext = () => {
    if (shuffle) {
      const others = queueTracks.filter((track) => track.id !== currentId);
      const pick = others[Math.floor(Math.random() * others.length)];
      if (pick) selectTrack(pick.id, playing);
      return;
    }
    const index = queueTracks.findIndex((track) => track.id === currentId);
    const next = index === -1 ? 0 : (index + 1) % queueTracks.length;
    selectTrack(queueTracks[next].id, playing);
  };

  const goPrev = () => {
    if (progressRef.current > 3) {
      seek(0);
      return;
    }
    const index = queueTracks.findIndex((track) => track.id === currentId);
    const prev = index <= 0 ? queueTracks.length - 1 : index - 1;
    selectTrack(queueTracks[prev].id, playing);
  };

  const handleActivate = (track: Track) => {
    if (track.id === currentId) {
      togglePlay();
      return;
    }
    setQueuePlaylistId(null);
    selectTrack(track.id, true);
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

  const handleEngineProgress = useCallback((position: number, duration: number) => {
    const safePosition = Number.isFinite(position) && position > 0 ? position : 0;
    progressRef.current = safePosition;
    setProgress(safePosition);
    if (Number.isFinite(duration) && duration > 0) setEngineDuration(duration);
  }, []);

  const handleEnginePlayingChange = useCallback((next: boolean) => {
    setPlaying(next);
  }, []);

  const handleEngineEnded = () => {
    if (repeat === "one") {
      progressRef.current = 0;
      setProgress(0);
      setSeekRequest((prev) => ({ token: (prev?.token ?? 0) + 1, seconds: 0 }));
      setPlaying(true);
      return;
    }
    endRef.current();
  };

  const handleSpotifySessionChange = (next: SpotifySession) => {
    setSpotifySession(next);
    saveSpotifySession(next);
  };

  const handleSaveProfile = (next: SonoraUser) => {
    const previousEmail = user.email;
    if (next.email !== previousEmail) {
      // Library and playlists are keyed by email, so carry them to the new address
      // instead of silently opening a fresh account.
      moveImportedTracks(previousEmail, next.email, customTracks);
      movePlaylists(previousEmail, next.email, playlists);
      renameAccount(previousEmail, next.email);
    }
    onUserChange(next);
  };

  const handleAddTrack = (track: ImportedTrack) => {
    updateCustomTracks((prev) => [...prev.filter((item) => item.id !== track.id), track]);
    setDialog(null);
    announce(`Added ${track.title}`);
  };

  const handleRemoveImportedTrack = (trackId: string) => {
    const target = customTracks.find((track) => track.id === trackId);
    updateCustomTracks((prev) => prev.filter((track) => track.id !== trackId));
    setPlaylists((prev) =>
      prev.map((playlist) =>
        playlist.trackIds.includes(trackId)
          ? {
              ...playlist,
              trackIds: playlist.trackIds.filter((id) => id !== trackId),
              updatedAt: Date.now(),
            }
          : playlist,
      ),
    );
    setLikedIds((prev) => prev.filter((id) => id !== trackId));
    setRecentIds((prev) => prev.filter((id) => id !== trackId));
    setOfflineIds((prev) => prev.filter((id) => id !== trackId));
    if (currentId === trackId) {
      setQueuePlaylistId(null);
      selectTrack(catalog[0].id, false);
    }
    announce(target ? `Removed ${target.title}` : "Removed from your library");
  };

  const setTrackInPlaylist = (playlistId: string, trackId: string, include: boolean) => {
    setPlaylists((prev) =>
      prev.map((playlist) => {
        if (playlist.id !== playlistId) return playlist;
        const has = playlist.trackIds.includes(trackId);
        if (has === include) return playlist;
        return {
          ...playlist,
          trackIds: include
            ? [...playlist.trackIds, trackId]
            : playlist.trackIds.filter((id) => id !== trackId),
          updatedAt: Date.now(),
        };
      }),
    );
  };

  const playFromPlaylist = (playlist: Playlist, startId?: string, shuffleFirst = false) => {
    const tracks = playlistTracks(playlist);
    if (tracks.length === 0) return;
    setQueuePlaylistId(playlist.id);
    if (shuffleFirst) setShuffle(true);
    const pick =
      startId && tracks.some((track) => track.id === startId)
        ? startId
        : shuffleFirst
          ? (randomTrackId(tracks) ?? tracks[0].id)
          : tracks[0].id;
    selectTrack(pick, true);
  };

  const handlePlayPlaylist = (playlist: Playlist, toggleIfActive: boolean) => {
    if (playlistTracks(playlist).length === 0) return;
    if (toggleIfActive && queuePlaylistId === playlist.id) {
      togglePlay();
      return;
    }
    playFromPlaylist(playlist);
  };

  const openPlaylist = (playlistId: string) => {
    setActivePlaylistId(playlistId);
    navigateTo("playlist");
  };

  const handleCreatePlaylist = (values: { name: string; description: string }) => {
    const playlist = newPlaylist(values.name, values.description);
    setPlaylists((prev) => [...prev, playlist]);
    setDialog(null);
    setActivePlaylistId(playlist.id);
    navigateTo("playlist");
    announce("Playlist created");
  };

  const handleUpdatePlaylist = (playlistId: string, values: { name: string; description: string }) => {
    setPlaylists((prev) =>
      prev.map((playlist) =>
        playlist.id === playlistId
          ? {
              ...playlist,
              name: values.name,
              description: values.description,
              updatedAt: Date.now(),
            }
          : playlist,
      ),
    );
    setDialog(null);
    announce("Playlist updated");
  };

  const handleDeletePlaylist = (playlistId: string) => {
    const target = playlists.find((playlist) => playlist.id === playlistId);
    setPlaylists((prev) => prev.filter((playlist) => playlist.id !== playlistId));
    setDialog(null);
    if (queuePlaylistId === playlistId) setQueuePlaylistId(null);
    if (activePlaylistId === playlistId) {
      setActivePlaylistId(null);
      if (view === "playlist") navigateTo("playlists");
    }
    announce(target ? `Deleted ${target.name}` : "Playlist deleted");
  };

  const handleToggleTrackInPlaylist = (playlistId: string, trackId: string) => {
    const playlist = playlists.find((item) => item.id === playlistId);
    if (!playlist) return;
    const has = playlist.trackIds.includes(trackId);
    setTrackInPlaylist(playlistId, trackId, !has);
    announce(has ? `Removed from ${playlist.name}` : `Added to ${playlist.name}`);
  };

  const handleRemoveTrack = (playlistId: string, trackId: string) => {
    const playlist = playlists.find((item) => item.id === playlistId);
    setTrackInPlaylist(playlistId, trackId, false);
    if (playlist) announce(`Removed from ${playlist.name}`);
  };

  const handleMoveTrack = (playlistId: string, trackId: string, direction: -1 | 1) => {
    setPlaylists((prev) =>
      prev.map((playlist) => {
        if (playlist.id !== playlistId) return playlist;
        const index = playlist.trackIds.indexOf(trackId);
        const target = index + direction;
        if (index < 0 || target < 0 || target >= playlist.trackIds.length) return playlist;
        const trackIds = [...playlist.trackIds];
        [trackIds[index], trackIds[target]] = [trackIds[target], trackIds[index]];
        return { ...playlist, trackIds, updatedAt: Date.now() };
      }),
    );
  };

  const handleCreatePlaylistForTrack = (track: Track, name: string) => {
    const playlist = newPlaylist(name, "", [track.id]);
    setPlaylists((prev) => [...prev, playlist]);
    announce(`Created ${playlist.name}`);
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
  const ratio = currentDuration > 0 ? progress / currentDuration : 0;

  const interaction: TrackInteraction = {
    currentId,
    playing,
    likedIds,
    onActivate: handleActivate,
    onToggleLike: handleToggleLike,
    onAddToPlaylist: (track) => setDialog({ type: "add-to-playlist", trackId: track.id }),
  };

  const sidebar = (onClose?: () => void) => (
    <SidebarContent
      view={view}
      settings={settings}
      playlists={playlists}
      activePlaylistId={activePlaylistId}
      onNavigate={navigateTo}
      onOpenPlaylist={openPlaylist}
      onNewPlaylist={() => setDialog({ type: "create" })}
      onBackToLanding={onBackToLanding}
      onLogout={onLogout}
      onClose={onClose}
    />
  );

  let content: ReactNode = null;
  switch (view) {
    case "home":
      content = (
        <HomeView
          user={user}
          recentIds={recentIds}
          interaction={interaction}
          onAddSong={() => setDialog({ type: "add-song" })}
        />
      );
      break;
    case "library":
      content = (
        <LibraryView
          interaction={interaction}
          importedTracks={customTracks}
          onAddSong={() => setDialog({ type: "add-song" })}
          onRemoveImported={handleRemoveImportedTrack}
        />
      );
      break;
    case "playlists":
      content = (
        <PlaylistsView
          playlists={playlists}
          queuePlaylistId={queuePlaylistId}
          onOpen={openPlaylist}
          onPlayPlaylist={(playlistId) => {
            const playlist = playlists.find((item) => item.id === playlistId);
            if (playlist) handlePlayPlaylist(playlist, false);
          }}
          onCreate={() => setDialog({ type: "create" })}
        />
      );
      break;
    case "playlist":
      content = activePlaylist ? (
        <PlaylistView
          playlist={activePlaylist}
          interaction={{
            currentId,
            playing,
            likedIds,
            onActivate: (track) => {
              if (track.id === currentId && queuePlaylistId === activePlaylist.id) togglePlay();
              else playFromPlaylist(activePlaylist, track.id);
            },
            onToggleLike: handleToggleLike,
            onAddToPlaylist: (track) => setDialog({ type: "add-to-playlist", trackId: track.id }),
          }}
          queueActive={queuePlaylistId === activePlaylist.id}
          playing={playing}
          onBack={() => navigateTo("playlists")}
          onPlay={() => handlePlayPlaylist(activePlaylist, true)}
          onShuffle={() => playFromPlaylist(activePlaylist, undefined, true)}
          onAddTracks={() => setDialog({ type: "add-tracks", playlistId: activePlaylist.id })}
          onRename={() => setDialog({ type: "rename", playlistId: activePlaylist.id })}
          onDelete={() => setDialog({ type: "delete", playlistId: activePlaylist.id })}
          onRemoveTrack={(trackId) => handleRemoveTrack(activePlaylist.id, trackId)}
          onMoveTrack={(trackId, direction) => handleMoveTrack(activePlaylist.id, trackId, direction)}
        />
      ) : (
        <PlaylistsView
          playlists={playlists}
          queuePlaylistId={queuePlaylistId}
          onOpen={openPlaylist}
          onPlayPlaylist={(playlistId) => {
            const playlist = playlists.find((item) => item.id === playlistId);
            if (playlist) handlePlayPlaylist(playlist, false);
          }}
          onCreate={() => setDialog({ type: "create" })}
        />
      );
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
      content = (
        <SearchView
          interaction={interaction}
          importedTracks={customTracks}
          onAddSong={() => setDialog({ type: "add-song" })}
        />
      );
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
          onSaveProfile={handleSaveProfile}
          spotifySession={spotifySession}
          onSpotifySessionChange={handleSpotifySessionChange}
        />
      );
      break;
  }

  let dialogNode: ReactNode = null;
  if (dialog?.type === "add-song") {
    dialogNode = (
      <AddSongDialog
        key="add-song"
        existingIds={customTracks.map((track) => track.id)}
        onAdd={handleAddTrack}
        onClose={() => setDialog(null)}
      />
    );
  } else if (dialog?.type === "create") {
    dialogNode = (
      <PlaylistFormDialog
        key="playlist-create"
        mode="create"
        existingNames={playlists.map((playlist) => playlist.name)}
        onSubmit={handleCreatePlaylist}
        onClose={() => setDialog(null)}
      />
    );
  } else if (dialog?.type === "rename") {
    const target = playlists.find((playlist) => playlist.id === dialog.playlistId);
    if (target) {
      dialogNode = (
        <PlaylistFormDialog
          key="playlist-rename"
          mode="rename"
          initialName={target.name}
          initialDescription={target.description}
          existingNames={playlists
            .filter((playlist) => playlist.id !== target.id)
            .map((playlist) => playlist.name)}
          onSubmit={(values) => handleUpdatePlaylist(target.id, values)}
          onClose={() => setDialog(null)}
        />
      );
    }
  } else if (dialog?.type === "delete") {
    const target = playlists.find((playlist) => playlist.id === dialog.playlistId);
    if (target) {
      dialogNode = (
        <DeletePlaylistDialog
          key="playlist-delete"
          playlist={target}
          onConfirm={() => handleDeletePlaylist(target.id)}
          onClose={() => setDialog(null)}
        />
      );
    }
  } else if (dialog?.type === "add-tracks") {
    const target = playlists.find((playlist) => playlist.id === dialog.playlistId);
    if (target) {
      dialogNode = (
        <AddTracksDialog
          key="playlist-add-tracks"
          playlist={target}
          onAdd={(trackId) => setTrackInPlaylist(target.id, trackId, true)}
          onRemove={(trackId) => setTrackInPlaylist(target.id, trackId, false)}
          onClose={() => setDialog(null)}
        />
      );
    }
  } else if (dialog?.type === "add-to-playlist") {
    const track = trackById(dialog.trackId);
    if (track) {
      dialogNode = (
        <AddToPlaylistDialog
          key="playlist-add-to"
          track={track}
          playlists={playlists}
          onToggle={(playlistId) => handleToggleTrackInPlaylist(playlistId, track.id)}
          onCreateAndAdd={(name) => handleCreatePlaylistForTrack(track, name)}
          onClose={() => setDialog(null)}
        />
      );
    }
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
                  {view === "playlist" && activePlaylist ? activePlaylist.name : viewTitles[view]}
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
                  key={view === "playlist" ? `playlist-${activePlaylistId ?? "none"}` : view}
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
                  duration={currentDuration}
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

      {currentImported && (
        <ImportedPlayback
          key={current.id}
          track={current}
          playing={playing}
          volume={volume}
          muted={muted}
          spotify={spotifySession}
          seekRequest={seekRequest}
          onPlayingChange={handleEnginePlayingChange}
          onProgress={handleEngineProgress}
          onEnded={handleEngineEnded}
          onOpenSettings={() => navigateTo("settings")}
        />
      )}

      <PlayerBar
        track={current}
        duration={currentDuration}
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

      <AnimatePresence>{dialogNode}</AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-24 right-5 z-40 flex items-center gap-2 rounded-full border border-white/15 bg-elevated/95 px-4 py-2.5 text-[13px] font-medium text-foreground shadow-[0_20px_50px_-12px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:right-8"
          >
            <Check className="size-4 text-aqua" aria-hidden="true" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
