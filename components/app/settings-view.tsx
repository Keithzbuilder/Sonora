"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  audioQualityOptions,
  cleanName,
  type AudioQuality,
  type LyricsSize,
  type RenderMode,
  type SonoraSettings,
  type SonoraUser,
} from "@/lib/session";
import type { SpotifySession } from "@/lib/spotify-session";

function Toggle({
  id,
  checked,
  onChange,
  label,
}: {
  id: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      id={id}
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200",
        checked ? "bg-foreground" : "bg-white/[0.14]",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-0.5 size-5 rounded-full shadow transition-all duration-200",
          checked ? "left-[22px] bg-background" : "left-0.5 bg-foreground/80",
        )}
      />
    </button>
  );
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex rounded-full border border-white/10 bg-white/[0.03] p-1"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "rounded-full px-3 py-1.5 text-[12.5px] font-medium transition",
            value === option.value
              ? "bg-white/[0.12] text-foreground"
              : "text-muted hover:text-foreground",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function SettingRow({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border-b border-white/[0.06] py-4 first:pt-1 last:border-0 last:pb-1 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="min-w-0">
        <p className="text-[13.5px] font-medium text-foreground">{label}</p>
        {hint && <p className="mt-0.5 text-[12px] leading-relaxed text-muted">{hint}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-2.5">{children}</div>
    </div>
  );
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const inputClass =
  "h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 text-[14px] text-foreground outline-none transition placeholder:text-muted/60 focus:border-white/30 focus:bg-white/[0.07]";

function SpotifyPremiumSection({
  session,
  onChange,
}: {
  session: SpotifySession;
  onChange: (next: SpotifySession) => void;
}) {
  const [token, setToken] = useState(session.token);
  const [enabled, setEnabled] = useState(session.enabled);
  const [error, setError] = useState<string | null>(null);

  const connected = session.enabled && session.token.length > 0;

  const handleToggle = (next: boolean) => {
    setError(null);
    setEnabled(next);
    if (!next) onChange({ enabled: false, token: session.token });
  };

  const handleSaveToken = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = token.trim();
    if (cleaned.length < 20) {
      setError("Paste a full Spotify OAuth access token.");
      return;
    }
    setError(null);
    setEnabled(true);
    onChange({ enabled: true, token: cleaned });
  };

  const handleDisconnect = () => {
    setError(null);
    setEnabled(false);
    onChange({ enabled: false, token: "" });
  };

  return (
    <section
      aria-labelledby="settings-spotify"
      className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6"
    >
      <h3 id="settings-spotify" className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
        Spotify Premium (SDK)
      </h3>
      <p className="mt-1 max-w-[62ch] text-[12.5px] leading-relaxed text-muted">
        Spotify tracks use Spotify&apos;s official embed out of the box. Connect your own Premium account with
        an OAuth access token to route playback through the Web Playback SDK so Sonora&apos;s transport bar
        controls play, pause, seek, and volume.
      </p>
      <div className="mt-3">
        <SettingRow
          label="Connect Spotify Premium (SDK)"
          hint={
            connected
              ? "Token saved on this device — Spotify tracks will try the SDK first and fall back to the embed."
              : "Off — Spotify tracks play through the official embed."
          }
        >
          <Toggle
            id="toggle-spotify-sdk"
            checked={enabled}
            onChange={handleToggle}
            label="Connect Spotify Premium (SDK)"
          />
        </SettingRow>
      </div>

      {enabled && (
        <div className="mt-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
          {connected ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-[12.5px] font-medium text-aqua" role="status">
                <Check className="size-4" aria-hidden="true" />
                Connected — token stored in this browser only.
              </p>
              <button
                type="button"
                onClick={handleDisconnect}
                className="flex h-9 items-center rounded-full border border-white/12 bg-white/[0.04] px-4 text-[12.5px] font-medium text-foreground transition hover:border-crimson/50 hover:text-crimson"
              >
                Disconnect
              </button>
            </div>
          ) : (
            <form noValidate onSubmit={handleSaveToken}>
              <label
                htmlFor="spotify-token"
                className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.16em] text-muted"
              >
                OAuth access token
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id="spotify-token"
                  name="spotify-token"
                  type="password"
                  autoComplete="off"
                  spellCheck={false}
                  value={token}
                  onChange={(event) => {
                    setToken(event.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="BQ…"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "spotify-token-error" : "spotify-token-hint"}
                  className={cn(
                    inputClass,
                    "scroll-mb-28",
                    error && "border-crimson/70 focus:border-crimson",
                  )}
                />
                <button
                  type="submit"
                  className="flex h-11 shrink-0 items-center justify-center rounded-full bg-foreground px-5 text-[13px] font-semibold text-background transition hover:bg-white"
                >
                  Save token
                </button>
              </div>
              {error && (
                <p id="spotify-token-error" role="alert" className="mt-1.5 text-[12px] font-medium text-crimson">
                  {error}
                </p>
              )}
              <p id="spotify-token-hint" className="mt-2 text-[12px] leading-relaxed text-muted">
                Needs the <span className="text-foreground/80">streaming</span>,{" "}
                <span className="text-foreground/80">user-read-email</span>,{" "}
                <span className="text-foreground/80">user-read-private</span>, and{" "}
                <span className="text-foreground/80">user-modify-playback-state</span> scopes plus a Premium
                account. Tokens expire hourly. It stays in this browser and is never sent to Sonora&apos;s
                servers; playback requests go straight to Spotify.
              </p>
            </form>
          )}
        </div>
      )}
    </section>
  );
}

export function SettingsView({
  user,
  settings,
  onSaveSettings,
  onSaveProfile,
  spotifySession,
  onSpotifySessionChange,
}: {
  user: SonoraUser;
  settings: SonoraSettings;
  onSaveSettings: (next: SonoraSettings) => void;
  onSaveProfile: (next: SonoraUser) => void;
  spotifySession: SpotifySession;
  onSpotifySessionChange: (next: SpotifySession) => void;
}) {
  const [draft, setDraft] = useState<SonoraSettings>(settings);
  const [profile, setProfile] = useState({ name: user.name, email: user.email });
  const [profileError, setProfileError] = useState<string | null>(null);
  const [toast, setToast] = useState(false);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const settingsDirty = (Object.keys(draft) as (keyof SonoraSettings)[]).some(
    (key) => draft[key] !== settings[key],
  );
  const profileDirty =
    cleanName(profile.name) !== user.name || profile.email.trim().toLowerCase() !== user.email;
  const dirty = settingsDirty || profileDirty;

  const qualityNote =
    audioQualityOptions.find((option) => option.value === draft.audioQuality)?.note ?? "";
  const ramIdle = draft.renderMode === "low-ram" ? "7.0 MB" : "14.2 MB";

  const handleSave = () => {
    const name = cleanName(profile.name);
    const email = profile.email.trim().toLowerCase();
    if (name.length < 2) {
      setProfileError("Name needs at least 2 characters.");
      return;
    }
    if (!EMAIL_PATTERN.test(email)) {
      setProfileError("Enter a valid email address.");
      return;
    }
    setProfileError(null);
    onSaveSettings(draft);
    if (name !== user.name || email !== user.email) onSaveProfile({ name, email });

    setToast(true);
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(false), 2600);
  };

  const handleDiscard = () => {
    setDraft(settings);
    setProfile({ name: user.name, email: user.email });
    setProfileError(null);
  };

  return (
    <div>
      <header>
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-muted">Preferences</p>
        <h2 className="mt-2.5 font-serif text-[clamp(2rem,4.4vw,3.2rem)] leading-[1.02] text-foreground">
          Settings
        </h2>
        <p className="mt-2.5 max-w-[62ch] text-[14px] leading-relaxed text-muted text-pretty">
          Tune playback, memory, and how lyrics look. Saved on this device so your Sonora opens the same
          way next time.
        </p>
      </header>

      <div className="mt-7 flex max-w-[820px] flex-col gap-5">
        <section
          aria-labelledby="settings-profile"
          className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6"
        >
          <h3 id="settings-profile" className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
            Profile
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="settings-name"
                className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.16em] text-muted"
              >
                Name
              </label>
              <input
                id="settings-name"
                type="text"
                autoComplete="name"
                value={profile.name}
                onChange={(event) => setProfile((prev) => ({ ...prev, name: event.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label
                htmlFor="settings-email"
                className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.16em] text-muted"
              >
                Email
              </label>
              <input
                id="settings-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={profile.email}
                onChange={(event) => setProfile((prev) => ({ ...prev, email: event.target.value }))}
                aria-invalid={Boolean(profileError)}
                aria-describedby={profileError ? "settings-profile-error" : undefined}
                className={inputClass}
              />
            </div>
          </div>
          {profileError && (
            <p id="settings-profile-error" role="alert" className="mt-3 text-[12.5px] font-medium text-crimson">
              {profileError}
            </p>
          )}
          <p className="mt-3 text-[12px] leading-relaxed text-muted">
            This demo account lives only in this browser. Nothing is sent anywhere.
          </p>
        </section>

        <section
          aria-labelledby="settings-playback"
          className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6"
        >
          <h3 id="settings-playback" className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
            Playback &amp; performance
          </h3>
          <div className="mt-3">
            <SettingRow label="Audio quality" hint={qualityNote}>
              <label htmlFor="audio-quality" className="sr-only">
                Audio quality
              </label>
              <select
                id="audio-quality"
                value={draft.audioQuality}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, audioQuality: event.target.value as AudioQuality }))
                }
                className="h-10 rounded-xl border border-white/10 bg-elevated px-3 text-[13px] text-foreground outline-none transition focus:border-white/30"
              >
                {audioQualityOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </SettingRow>

            <SettingRow
              label="Renderer"
              hint={
                draft.renderMode === "low-ram"
                  ? `Low-RAM mode — glow and lyrics render on the CPU. Idle memory: ${ramIdle}.`
                  : `Hardware acceleration — the GPU draws the glow. Idle memory: ${ramIdle}.`
              }
            >
              <Segmented<RenderMode>
                label="Renderer mode"
                value={draft.renderMode}
                onChange={(value) => setDraft((prev) => ({ ...prev, renderMode: value }))}
                options={[
                  { value: "hardware", label: "Hardware acceleration" },
                  { value: "low-ram", label: "Low-RAM mode" },
                ]}
              />
            </SettingRow>

            <SettingRow
              label="Dynamic cover colors"
              hint={
                draft.dynamicCoverColors
                  ? "The room glow matches the current cover."
                  : `Glow is pinned to ${draft.ambientTheme}. Change it in Cinema & Themes.`
              }
            >
              <Toggle
                id="toggle-dynamic-colors"
                checked={draft.dynamicCoverColors}
                onChange={(value) => setDraft((prev) => ({ ...prev, dynamicCoverColors: value }))}
                label="Dynamic cover colors"
              />
            </SettingRow>
          </div>
        </section>

        <section
          aria-labelledby="settings-lyrics"
          className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6"
        >
          <h3 id="settings-lyrics" className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
            Lyrics &amp; notifications
          </h3>
          <div className="mt-3">
            <SettingRow label="Lyrics font size" hint="Scales the active lyric line in Now Playing.">
              <Segmented<LyricsSize>
                label="Lyrics font size"
                value={draft.lyricsSize}
                onChange={(value) => setDraft((prev) => ({ ...prev, lyricsSize: value }))}
                options={[
                  { value: "sm", label: "Small" },
                  { value: "md", label: "Medium" },
                  { value: "lg", label: "Large" },
                ]}
              />
            </SettingRow>

            <SettingRow
              label="Notifications"
              hint="New releases from artists you follow, and when a download finishes."
            >
              <Toggle
                id="toggle-notifications"
                checked={draft.notifications}
                onChange={(value) => setDraft((prev) => ({ ...prev, notifications: value }))}
                label="Notifications"
              />
            </SettingRow>
          </div>
        </section>

        <SpotifyPremiumSection
          key={`${spotifySession.enabled}:${spotifySession.token}`}
          session={spotifySession}
          onChange={onSpotifySessionChange}
        />

        <div className="sticky bottom-0 z-10 -mx-5 mt-1 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] bg-background/85 px-5 py-3 backdrop-blur-xl sm:-mx-8 sm:px-8">
          <p className="text-[12px] text-muted" role="status">
            {dirty ? "You have unsaved changes." : "All changes saved."}
          </p>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleDiscard}
              disabled={!dirty}
              className="rounded-full px-4 py-2 text-[13px] font-medium text-muted transition hover:bg-white/[0.06] hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
            >
              Discard
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={!dirty}
              className="rounded-full bg-foreground px-5 py-2 text-[13px] font-semibold text-background transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Save changes
            </button>
          </div>
        </div>
      </div>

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
            Settings saved
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
