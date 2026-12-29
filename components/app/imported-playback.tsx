"use client";

import { useEffect, useRef, useState } from "react";
import {
  CircleAlert,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  MonitorPlay,
  Music2,
  Settings2,
  Video,
} from "lucide-react";
import { CoverArt } from "@/components/landing/cover-art";
import { cn } from "@/lib/cn";
import type { ImportedTrack, TrackSource } from "@/lib/imported-tracks";
import type { SpotifySession } from "@/lib/spotify-session";

interface YouTubePlayer {
  playVideo(): void;
  pauseVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  getCurrentTime(): number;
  getDuration(): number;
  getPlayerState(): number;
  setVolume(volume: number): void;
  mute(): void;
  unMute(): void;
  destroy(): void;
}

interface YouTubeApi {
  Player: new (
    element: HTMLElement,
    options: {
      videoId?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: () => void;
        onStateChange?: (event: { data: number }) => void;
        onError?: (event: { data: number }) => void;
      };
    },
  ) => YouTubePlayer;
}

interface SpotifyPlayerState {
  paused: boolean;
  position: number;
  duration: number;
}

interface SpotifySdkPlayer {
  connect(): Promise<boolean>;
  disconnect(): void;
  getCurrentState(): Promise<SpotifyPlayerState | null>;
  pause(): Promise<void>;
  resume(): Promise<void>;
  seek(positionMs: number): Promise<void>;
  setVolume(volume: number): Promise<void>;
  addListener(event: "ready", callback: (state: { device_id: string }) => void): void;
  addListener(event: "not_ready", callback: (state: { device_id: string }) => void): void;
  addListener(
    event: "player_state_changed",
    callback: (state: SpotifyPlayerState | null) => void,
  ): void;
  addListener(
    event: "initialization_error" | "authentication_error" | "account_error" | "playback_error",
    callback: (error: { message: string }) => void,
  ): void;
}

interface SpotifySdk {
  Player: new (options: {
    name: string;
    getOAuthToken: (callback: (token: string) => void) => void;
    volume?: number;
  }) => SpotifySdkPlayer;
}

declare global {
  interface Window {
    YT?: YouTubeApi;
    onYouTubeIframeAPIReady?: () => void;
    Spotify?: SpotifySdk;
    onSpotifyWebPlaybackSDKReady?: () => void;
  }
}

export interface ImportedPlaybackProps {
  track: ImportedTrack;
  playing: boolean;
  volume: number;
  muted: boolean;
  spotify: SpotifySession;
  seekRequest: { token: number; seconds: number } | null;
  onPlayingChange: (playing: boolean) => void;
  onProgress: (position: number, duration: number) => void;
  onEnded: () => void;
  onOpenSettings: () => void;
}

type Notice = { tone: "info" | "warn"; message: string } | null;

const pillButton =
  "flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3.5 text-[12.5px] font-medium text-foreground transition hover:border-white/25 hover:bg-white/[0.08]";
const pillLink =
  "flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-3.5 text-[12.5px] font-medium text-foreground transition hover:border-white/30 hover:bg-white/[0.14]";
const chip =
  "inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-muted";

let youtubeApiPromise: Promise<YouTubeApi> | null = null;

function loadYouTubeApi(): Promise<YouTubeApi> {
  if (typeof window === "undefined") return Promise.reject(new Error("No window"));
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!youtubeApiPromise) {
    youtubeApiPromise = new Promise<YouTubeApi>((resolve, reject) => {
      const previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        previous?.();
        if (window.YT?.Player) resolve(window.YT);
        else reject(new Error("YouTube API missing"));
      };
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.onerror = () => {
        youtubeApiPromise = null;
        reject(new Error("YouTube API failed to load"));
      };
      document.head.appendChild(script);
    });
  }
  return youtubeApiPromise;
}

let spotifySdkPromise: Promise<SpotifySdk> | null = null;

function loadSpotifySdk(): Promise<SpotifySdk> {
  if (typeof window === "undefined") return Promise.reject(new Error("No window"));
  if (window.Spotify?.Player) return Promise.resolve(window.Spotify);
  if (!spotifySdkPromise) {
    spotifySdkPromise = new Promise<SpotifySdk>((resolve, reject) => {
      const previous = window.onSpotifyWebPlaybackSDKReady;
      window.onSpotifyWebPlaybackSDKReady = () => {
        previous?.();
        if (window.Spotify?.Player) resolve(window.Spotify);
        else reject(new Error("Spotify SDK missing"));
      };
      const script = document.createElement("script");
      script.src = "https://sdk.scdn.co/spotify-player.js";
      script.async = true;
      script.onerror = () => {
        spotifySdkPromise = null;
        reject(new Error("Spotify SDK failed to load"));
      };
      document.head.appendChild(script);
    });
  }
  return spotifySdkPromise;
}

function youtubeErrorMessage(code: number): string {
  if (code === 101 || code === 150) return "This video doesn't allow embedding. Open it on YouTube instead.";
  if (code === 100) return "That video is private or unavailable. Open it on YouTube instead.";
  if (code === 2) return "YouTube rejected that video ID. Open it on YouTube instead.";
  if (code === 5) return "This video can't play in the HTML5 player. Open it on YouTube instead.";
  return "YouTube couldn't play this video here. Open it on YouTube instead.";
}

function spotifyErrorFromStatus(status: number): string {
  if (status === 401) return "Spotify rejected the token — it may have expired. Paste a fresh one in Settings.";
  if (status === 403) return "Spotify Premium is required to stream through the Web Playback SDK.";
  if (status === 404) return "Spotify couldn't find an active device for this session. Try play again.";
  if (status === 429) return "Spotify is rate limiting requests — try again in a moment.";
  return `Spotify playback request failed (${status}).`;
}

async function startSpotifyPlayback(token: string, deviceId: string, source: TrackSource): Promise<void> {
  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
  const transfer = await fetch("https://api.spotify.com/v1/me/player", {
    method: "PUT",
    headers,
    body: JSON.stringify({ device_ids: [deviceId], play: false }),
  });
  if (!transfer.ok && transfer.status !== 204) throw new Error(spotifyErrorFromStatus(transfer.status));

  const body = source.kind === "track" ? { uris: [source.uri] } : { context_uri: source.uri };
  const play = await fetch(
    `https://api.spotify.com/v1/me/player/play?device_id=${encodeURIComponent(deviceId)}`,
    { method: "PUT", headers, body: JSON.stringify(body) },
  );
  if (!play.ok && play.status !== 204) throw new Error(spotifyErrorFromStatus(play.status));
}

export function ImportedPlayback(props: ImportedPlaybackProps) {
  if (props.track.source.provider === "youtube") return <YouTubePlayback {...props} />;
  return <SpotifyPlayback {...props} />;
}

function YouTubePlayback({
  track,
  playing,
  volume,
  muted,
  seekRequest,
  onPlayingChange,
  onProgress,
  onEnded,
}: ImportedPlaybackProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YouTubePlayer | null>(null);
  const propsRef = useRef({ playing, volume, muted, onPlayingChange, onProgress, onEnded });

  useEffect(() => {
    propsRef.current = { playing, volume, muted, onPlayingChange, onProgress, onEnded };
  });

  const [ready, setReady] = useState(false);
  const [showVideo, setShowVideo] = useState(true);
  const [blocked, setBlocked] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  const { kind: sourceKind, id: sourceId, url: sourceUrl } = track.source;
  const videoId = sourceKind === "video" ? sourceId : undefined;

  useEffect(() => {
    let cancelled = false;
    let player: YouTubePlayer | null = null;
    const mount = mountRef.current;
    if (!mount) return;

    const applyVolume = (target: YouTubePlayer) => {
      const { volume: nextVolume, muted: nextMuted } = propsRef.current;
      target.setVolume(Math.round((nextMuted ? 0 : nextVolume) * 100));
      if (nextMuted || nextVolume === 0) target.mute();
      else target.unMute();
    };

    loadYouTubeApi()
      .then((api) => {
        if (cancelled || !mount) return;
        const host = document.createElement("div");
        mount.replaceChildren(host);
        player = new api.Player(host, {
          // The IFrame API throws "Invalid video id" when videoId is present but
          // undefined, so only include it for single-video embeds.
          ...(videoId ? { videoId } : {}),
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            modestbranding: 1,
            rel: 0,
            playsinline: 1,
            iv_load_policy: 3,
            ...(sourceKind === "playlist" ? { listType: "playlist", list: sourceId } : {}),
          },
          events: {
            onReady: () => {
              if (cancelled || !player) return;
              const current = player;
              setReady(true);
              setBlocked(false);
              applyVolume(current);
              const initialDuration = current.getDuration();
              propsRef.current.onProgress(
                current.getCurrentTime(),
                Number.isFinite(initialDuration) ? initialDuration : 0,
              );
              if (propsRef.current.playing) {
                current.playVideo();
                // Autoplay guards can silently drop playVideo without a fresh gesture;
                // flip the transport back to "paused" when that happens.
                window.setTimeout(() => {
                  if (cancelled) return;
                  try {
                    const state = current.getPlayerState();
                    if (state !== 1 && state !== 3) propsRef.current.onPlayingChange(false);
                  } catch {
                    // Player was destroyed while waiting.
                  }
                }, 1600);
              }
            },
            onStateChange: (event) => {
              if (cancelled) return;
              if (event.data === 1) {
                setNotice(null);
                propsRef.current.onPlayingChange(true);
              } else if (event.data === 2) {
                propsRef.current.onPlayingChange(false);
              } else if (event.data === 0) {
                propsRef.current.onPlayingChange(false);
                propsRef.current.onEnded();
              }
            },
            onError: (event) => {
              if (cancelled) return;
              setBlocked(true);
              setNotice({ tone: "warn", message: youtubeErrorMessage(event.data) });
              propsRef.current.onPlayingChange(false);
            },
          },
        });
        playerRef.current = player;
      })
      .catch(() => {
        if (cancelled) return;
        setBlocked(true);
        setNotice({ tone: "warn", message: "YouTube's player couldn't load. Open the video on YouTube instead." });
        propsRef.current.onPlayingChange(false);
      });

    return () => {
      cancelled = true;
      playerRef.current = null;
      try {
        player?.destroy();
      } catch {
        // The iframe may already be gone.
      }
      mount.replaceChildren();
    };
  }, [sourceKind, sourceId, videoId]);

  useEffect(() => {
    const player = playerRef.current;
    if (!ready || !player || blocked) return;
    try {
      const state = player.getPlayerState();
      if (playing) {
        if (state !== 1 && state !== 3) {
          if (state === 0) player.seekTo(0, true);
          player.playVideo();
        }
      } else if (state === 1 || state === 3) {
        player.pauseVideo();
      }
    } catch {
      // Player was torn down between renders.
    }
  }, [playing, ready, blocked]);

  useEffect(() => {
    const player = playerRef.current;
    if (!ready || !player || !seekRequest) return;
    try {
      player.seekTo(seekRequest.seconds, true);
    } catch {
      // Ignore seeks during teardown.
    }
  }, [seekRequest, ready]);

  useEffect(() => {
    const player = playerRef.current;
    if (!ready || !player) return;
    try {
      player.setVolume(Math.round((muted ? 0 : volume) * 100));
      if (muted || volume === 0) player.mute();
      else player.unMute();
    } catch {
      // Ignore volume changes during teardown.
    }
  }, [volume, muted, ready]);

  useEffect(() => {
    if (!ready || blocked) return;
    let frame = 0;
    let lastPush = 0;
    const tick = (now: number) => {
      const player = playerRef.current;
      if (player && (propsRef.current.playing || now - lastPush > 600) && now - lastPush >= 100) {
        lastPush = now;
        try {
          const duration = player.getDuration();
          propsRef.current.onProgress(player.getCurrentTime(), Number.isFinite(duration) ? duration : 0);
        } catch {
          // Player is being replaced.
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [ready, blocked]);

  const coverVisible = !showVideo || blocked || !ready;

  return (
    <section
      aria-label={`Playing from YouTube: ${track.title}`}
      className="relative z-20 shrink-0 border-t border-white/[0.07] bg-surface/85 backdrop-blur-2xl"
    >
      <div className="mx-auto flex max-w-[1600px] items-center gap-3 px-4 py-3 sm:gap-4 sm:px-6">
        <div className="relative size-16 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-black sm:size-20">
          {!blocked && <div ref={mountRef} className="absolute inset-0 [&>iframe]:size-full" />}
          {coverVisible && (
            <div className="absolute inset-0">
              <CoverArt
                variant={track.cover}
                accent={track.accent}
                accent2={track.accent2}
                src={track.thumbnail}
                className="size-full"
              />
            </div>
          )}
          {!ready && !blocked && (
            <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-white/85">
              <Loader2 className="size-5 animate-spin" aria-hidden="true" />
            </span>
          )}
          {ready && !blocked && !showVideo && (
            <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-white/90">
              <Video className="size-4" aria-hidden="true" />
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <span className={chip}>
            <Video className="size-3" aria-hidden="true" />
            YouTube{sourceKind === "playlist" ? " playlist" : ""}
          </span>
          {notice ? (
            <p
              role="status"
              className="mt-1 flex items-start gap-1.5 text-[12.5px] font-medium leading-relaxed text-foreground"
            >
              <CircleAlert className="mt-0.5 size-3.5 shrink-0 text-flare" aria-hidden="true" />
              {notice.message}
            </p>
          ) : (
            <p role="status" className="mt-1 hidden text-[12.5px] leading-relaxed text-muted sm:block">
              {blocked
                ? "Embedded playback is unavailable for this video."
                : !ready
                  ? "Warming up the YouTube player…"
                  : showVideo
                    ? "Mini video preview on — Sonora's transport bar drives playback."
                    : "Cover preview on — the video is hidden but keeps playing."}
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
          {!blocked && (
            <button
              type="button"
              onClick={() => setShowVideo((prev) => !prev)}
              aria-pressed={showVideo}
              aria-label={showVideo ? "Show cover instead of video" : "Show mini video preview"}
              className={pillButton}
            >
              {showVideo ? (
                <ImageIcon className="size-3.5" aria-hidden="true" />
              ) : (
                <MonitorPlay className="size-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{showVideo ? "Cover" : "Video"}</span>
            </button>
          )}
          <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className={pillLink}>
            Open on YouTube
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

function SpotifyPlayback({
  track,
  playing,
  volume,
  muted,
  spotify,
  seekRequest,
  onPlayingChange,
  onProgress,
  onEnded,
  onOpenSettings,
}: ImportedPlaybackProps) {
  const { source } = track;
  const token = spotify.token.trim();
  const sdkRequested = spotify.enabled && token.length > 0;

  const propsRef = useRef({ playing, volume, muted, onPlayingChange, onProgress, onEnded });

  useEffect(() => {
    propsRef.current = { playing, volume, muted, onPlayingChange, onProgress, onEnded };
  });

  // Keyed by token so a fresh token automatically gets another SDK attempt.
  const [sdkReport, setSdkReport] = useState<{ token: string; status: "ready" | "error" } | null>(null);
  const sdkStatus: "connecting" | "ready" | "error" =
    sdkReport && sdkReport.token === token ? sdkReport.status : "connecting";
  const mode: "embed" | "sdk" = sdkRequested && sdkStatus !== "error" ? "sdk" : "embed";
  const [notice, setNotice] = useState<Notice>(null);
  const [showEmbed, setShowEmbed] = useState(true);

  const playerRef = useRef<SpotifySdkPlayer | null>(null);
  const deviceIdRef = useRef<string | null>(null);
  const startedRef = useRef<string | null>(null);
  const lastPositionRef = useRef(0);

  useEffect(() => {
    if (!sdkRequested) return;
    let cancelled = false;
    let player: SpotifySdkPlayer | null = null;

    const fallback = (message: string) => {
      if (cancelled) return;
      setNotice({ tone: "warn", message });
      setSdkReport({ token, status: "error" });
      setShowEmbed(true);
      propsRef.current.onPlayingChange(false);
    };

    loadSpotifySdk()
      .then((sdk) => {
        if (cancelled) return;
        player = new sdk.Player({
          name: "Sonora Web Player",
          getOAuthToken: (callback) => callback(token),
          volume: propsRef.current.muted ? 0 : propsRef.current.volume,
        });
        playerRef.current = player;
        player.addListener("ready", ({ device_id }) => {
          if (cancelled) return;
          deviceIdRef.current = device_id;
          setSdkReport({ token, status: "ready" });
          setNotice(null);
          void player?.setVolume(propsRef.current.muted ? 0 : propsRef.current.volume).catch(() => {});
        });
        player.addListener("not_ready", () => {
          deviceIdRef.current = null;
        });
        player.addListener("player_state_changed", (state) => {
          if (cancelled) return;
          if (!state) {
            if (startedRef.current && lastPositionRef.current > 0) {
              startedRef.current = null;
              propsRef.current.onPlayingChange(false);
              propsRef.current.onEnded();
            }
            return;
          }
          const { position, duration, paused } = state;
          propsRef.current.onProgress(position / 1000, duration / 1000);
          if (paused) {
            const finished =
              position < 1000 && duration > 0 && lastPositionRef.current >= duration - 2500;
            propsRef.current.onPlayingChange(false);
            if (finished && startedRef.current) {
              startedRef.current = null;
              propsRef.current.onEnded();
            }
          } else {
            propsRef.current.onPlayingChange(true);
          }
          lastPositionRef.current = position;
        });
        player.addListener("initialization_error", ({ message }) =>
          fallback(`Spotify's player couldn't start: ${message}`),
        );
        player.addListener("authentication_error", () =>
          fallback("Spotify rejected the token — it may have expired. Paste a fresh one in Settings."),
        );
        player.addListener("account_error", () =>
          fallback("Spotify Premium is required for the Web Playback SDK."),
        );
        player.addListener("playback_error", ({ message }) =>
          setNotice({ tone: "warn", message: `Spotify playback error: ${message}` }),
        );
        void player.connect();
      })
      .catch(() => fallback("Spotify's Web Playback SDK couldn't load. Using the embed instead."));

    return () => {
      cancelled = true;
      deviceIdRef.current = null;
      startedRef.current = null;
      lastPositionRef.current = 0;
      playerRef.current = null;
      try {
        player?.disconnect();
      } catch {
        // Disconnect can throw when the SDK never finished connecting.
      }
    };
  }, [sdkRequested, token]);

  useEffect(() => {
    if (mode !== "sdk" || sdkStatus !== "ready") return;
    const player = playerRef.current;
    const deviceId = deviceIdRef.current;
    if (!player || !deviceId) return;

    const uri = source.uri;
    if (playing) {
      if (startedRef.current !== uri) {
        startedRef.current = uri;
        lastPositionRef.current = 0;
        setNotice({ tone: "info", message: "Handing playback to the Spotify Web Playback SDK…" });
        void startSpotifyPlayback(token, deviceId, source).then(
          () => {
            if (startedRef.current === uri) setNotice(null);
          },
          (error: unknown) => {
            if (startedRef.current === uri) startedRef.current = null;
            setNotice({
              tone: "warn",
              message: error instanceof Error ? error.message : "Spotify playback failed.",
            });
            setSdkReport({ token, status: "error" });
            setShowEmbed(true);
            propsRef.current.onPlayingChange(false);
          },
        );
      } else {
        void player.resume().catch(() => {});
      }
    } else if (startedRef.current === uri) {
      void player.pause().catch(() => {});
    }
  }, [playing, mode, sdkStatus, source, token]);

  useEffect(() => {
    if (mode === "embed" && playing) onPlayingChange(false);
  }, [mode, playing, onPlayingChange]);

  useEffect(() => {
    if (!seekRequest || mode !== "sdk" || sdkStatus !== "ready") return;
    void playerRef.current?.seek(seekRequest.seconds * 1000).catch(() => {});
  }, [seekRequest, mode, sdkStatus]);

  useEffect(() => {
    if (mode !== "sdk" || sdkStatus !== "ready") return;
    void playerRef.current?.setVolume(muted ? 0 : volume).catch(() => {});
  }, [volume, muted, mode, sdkStatus]);

  const statusLine =
    mode === "sdk"
      ? sdkStatus === "ready"
        ? "Spotify Premium connected — Sonora's transport bar controls playback."
        : "Connecting to Spotify's Web Playback SDK…"
      : "Spotify's official embed is active — press play inside it. Connect Spotify Premium to use Sonora's transport controls.";

  return (
    <section
      aria-label={`Playing from Spotify: ${track.title}`}
      className="relative z-20 shrink-0 border-t border-white/[0.07] bg-surface/85 backdrop-blur-2xl"
    >
      <div className="mx-auto flex max-w-[1600px] flex-col gap-3 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <div className="relative size-16 shrink-0 overflow-hidden rounded-xl border border-white/10 sm:size-20">
            <CoverArt
              variant={track.cover}
              accent={track.accent}
              accent2={track.accent2}
              src={track.thumbnail}
              className="size-full"
            />
            <span
              aria-hidden="true"
              className="absolute bottom-1 right-1 flex size-5 items-center justify-center rounded-full bg-black/70 text-white"
            >
              <Music2 className="size-3" />
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className={chip}>
                <Music2 className="size-3" aria-hidden="true" />
                Spotify{source.kind !== "track" ? ` ${source.kind}` : ""}
              </span>
              {mode === "sdk" && sdkStatus === "ready" && (
                <span
                  className={cn(
                    chip,
                    "border-aqua/30 bg-aqua/10 text-aqua",
                  )}
                >
                  Premium SDK
                </span>
              )}
            </div>
            {notice ? (
              <p
                role="status"
                className="mt-1 flex items-start gap-1.5 text-[12.5px] font-medium leading-relaxed text-foreground"
              >
                <CircleAlert className="mt-0.5 size-3.5 shrink-0 text-flare" aria-hidden="true" />
                {notice.message}
              </p>
            ) : (
              <p role="status" className="mt-1 text-[12.5px] leading-relaxed text-muted">
                {statusLine}
              </p>
            )}
          </div>

          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
            {mode === "embed" && (
              <button
                type="button"
                onClick={() => setShowEmbed((prev) => !prev)}
                aria-expanded={showEmbed}
                className={pillButton}
              >
                {showEmbed ? (
                  <ImageIcon className="size-3.5" aria-hidden="true" />
                ) : (
                  <MonitorPlay className="size-3.5" aria-hidden="true" />
                )}
                {showEmbed ? "Hide embed" : "Show embed"}
              </button>
            )}
            {mode === "embed" && (
              <button type="button" onClick={onOpenSettings} className={pillButton}>
                <Settings2 className="size-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Connect Spotify Premium (SDK)</span>
                <span className="sm:hidden">Connect Premium</span>
              </button>
            )}
            <a href={source.url} target="_blank" rel="noopener noreferrer" className={pillLink}>
              Open on Spotify
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {mode === "embed" && showEmbed && (
          <iframe
            key={source.id}
            title={`Spotify embed: ${track.title}`}
            src={source.embedUrl}
            loading="lazy"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            className="h-[152px] w-full max-w-[640px] rounded-xl border border-white/10"
          />
        )}
      </div>
    </section>
  );
}
