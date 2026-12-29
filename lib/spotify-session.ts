export interface SpotifySession {
  enabled: boolean;
  token: string;
}

export const DEFAULT_SPOTIFY_SESSION: SpotifySession = {
  enabled: false,
  token: "",
};

const SPOTIFY_SESSION_KEY = "sonora.spotify.v1";

export function loadSpotifySession(): SpotifySession {
  if (typeof window === "undefined") return DEFAULT_SPOTIFY_SESSION;
  try {
    const raw = JSON.parse(window.localStorage.getItem(SPOTIFY_SESSION_KEY) ?? "null") as
      | Partial<SpotifySession>
      | null;
    if (!raw || typeof raw !== "object") return DEFAULT_SPOTIFY_SESSION;
    return {
      enabled: raw.enabled === true,
      token: typeof raw.token === "string" ? raw.token.trim() : "",
    };
  } catch {
    return DEFAULT_SPOTIFY_SESSION;
  }
}

export function saveSpotifySession(session: SpotifySession): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      SPOTIFY_SESSION_KEY,
      JSON.stringify({ enabled: session.enabled, token: session.token.trim() }),
    );
  } catch {
    // Session stays in memory when storage is blocked.
  }
}
