export type AuthMode = "login" | "signup";

export interface SonoraUser {
  name: string;
  email: string;
}

export const audioQualityOptions = [
  { value: "data-saver", label: "Data saver", note: "96 kbps — uses the least data" },
  { value: "balanced", label: "Balanced", note: "160 kbps — the Sonora default" },
  { value: "lossless", label: "Lossless", note: "FLAC 16-bit / 44.1 kHz" },
  { value: "hires", label: "Hi-Res", note: "24-bit / 192 kHz — largest files" },
] as const;

export type AudioQuality = (typeof audioQualityOptions)[number]["value"];
export type LyricsSize = "sm" | "md" | "lg";
export type RenderMode = "hardware" | "low-ram";

export interface SonoraSettings {
  audioQuality: AudioQuality;
  renderMode: RenderMode;
  dynamicCoverColors: boolean;
  ambientTheme: string;
  cinemaMode: string;
  lyricsSize: LyricsSize;
  notifications: boolean;
}

export const DEFAULT_SETTINGS: SonoraSettings = {
  audioQuality: "balanced",
  renderMode: "low-ram",
  dynamicCoverColors: true,
  ambientTheme: "Ultraviolet",
  cinemaMode: "halation",
  lyricsSize: "md",
  notifications: true,
};

export const DEMO_USER: SonoraUser = {
  name: "Demo Listener",
  email: "demo@sonora.app",
};

const SESSION_KEY = "sonora.session.v1";
const SETTINGS_KEY = "sonora.settings.v1";
const ACCOUNTS_KEY = "sonora.accounts.v1";

function canStore(): boolean {
  return typeof window !== "undefined";
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "S";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}

export function cleanName(name: string): string {
  return name.trim().replace(/\s+/g, " ").slice(0, 60);
}

export function nameFromEmail(email: string): string {
  const local = email.split("@")[0] ?? "";
  const words = local
    .split(/[._\-+]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1));
  return words.join(" ").slice(0, 60) || "Sonora Listener";
}

export function loadSession(): SonoraUser | null {
  if (!canStore()) return null;
  try {
    const raw = JSON.parse(window.localStorage.getItem(SESSION_KEY) ?? "null") as Partial<SonoraUser> | null;
    if (!raw || typeof raw.name !== "string" || typeof raw.email !== "string") return null;
    if (!raw.name.trim() || !raw.email.trim()) return null;
    return { name: cleanName(raw.name), email: raw.email.trim().toLowerCase() };
  } catch {
    return null;
  }
}

export function saveSession(user: SonoraUser): void {
  if (!canStore()) return;
  try {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } catch {
    // Storage can be unavailable in private browsing; the session still lives in memory.
  }
}

export function clearSession(): void {
  if (!canStore()) return;
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // Nothing to clear.
  }
}

function loadAccounts(): Record<string, string> {
  if (!canStore()) return {};
  try {
    const raw = JSON.parse(window.localStorage.getItem(ACCOUNTS_KEY) ?? "null") as unknown;
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
    const entries = Object.entries(raw as Record<string, unknown>).filter(
      (entry): entry is [string, string] => typeof entry[1] === "string",
    );
    return Object.fromEntries(entries);
  } catch {
    return {};
  }
}

export function findAccountName(email: string): string | null {
  return loadAccounts()[email.toLowerCase()] ?? null;
}

export function saveAccount(user: SonoraUser): void {
  if (!canStore()) return;
  try {
    const accounts = loadAccounts();
    accounts[user.email.toLowerCase()] = user.name;
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Accounts are a convenience for mock sign-in; skip when storage is blocked.
  }
}

export function renameAccount(previousEmail: string, nextEmail: string): void {
  if (!canStore()) return;
  const from = previousEmail.trim().toLowerCase();
  const to = nextEmail.trim().toLowerCase();
  if (!to || from === to) return;
  const accounts = loadAccounts();
  const name = accounts[from];
  if (name === undefined) return;
  try {
    delete accounts[from];
    accounts[to] = name;
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // The account name falls back to the email-derived name when storage is blocked.
  }
}

function isLyricsSize(value: unknown): value is LyricsSize {
  return value === "sm" || value === "md" || value === "lg";
}

function isRenderMode(value: unknown): value is RenderMode {
  return value === "hardware" || value === "low-ram";
}

function isAudioQuality(value: unknown): value is AudioQuality {
  return audioQualityOptions.some((option) => option.value === value);
}

export function loadSettings(): SonoraSettings {
  if (!canStore()) return DEFAULT_SETTINGS;
  try {
    const raw = JSON.parse(window.localStorage.getItem(SETTINGS_KEY) ?? "null") as Record<string, unknown> | null;
    if (!raw || typeof raw !== "object") return DEFAULT_SETTINGS;
    return {
      audioQuality: isAudioQuality(raw.audioQuality) ? raw.audioQuality : DEFAULT_SETTINGS.audioQuality,
      renderMode: isRenderMode(raw.renderMode) ? raw.renderMode : DEFAULT_SETTINGS.renderMode,
      dynamicCoverColors:
        typeof raw.dynamicCoverColors === "boolean" ? raw.dynamicCoverColors : DEFAULT_SETTINGS.dynamicCoverColors,
      ambientTheme: typeof raw.ambientTheme === "string" ? raw.ambientTheme : DEFAULT_SETTINGS.ambientTheme,
      cinemaMode: typeof raw.cinemaMode === "string" ? raw.cinemaMode : DEFAULT_SETTINGS.cinemaMode,
      lyricsSize: isLyricsSize(raw.lyricsSize) ? raw.lyricsSize : DEFAULT_SETTINGS.lyricsSize,
      notifications: typeof raw.notifications === "boolean" ? raw.notifications : DEFAULT_SETTINGS.notifications,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: SonoraSettings): void {
  if (!canStore()) return;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Settings stay in memory when storage is blocked.
  }
}

export interface AuthFieldErrors {
  name?: string;
  email?: string;
  password?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateCredentials(
  mode: AuthMode,
  values: { name: string; email: string; password: string },
): AuthFieldErrors {
  const errors: AuthFieldErrors = {};
  const email = values.email.trim();

  if (mode === "signup" && cleanName(values.name).length < 2) {
    errors.name = "Enter your name (at least 2 characters).";
  }
  if (!email) {
    errors.email = "Enter your email address.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "That doesn't look like a valid email address.";
  }
  if (!values.password) {
    errors.password = "Enter a password.";
  } else if (mode === "signup" && values.password.length < 8) {
    errors.password = "Use at least 8 characters.";
  } else if (mode === "login" && values.password.length < 6) {
    errors.password = "Passwords are at least 6 characters.";
  }

  return errors;
}
