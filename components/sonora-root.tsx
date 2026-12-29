"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AuthModal } from "@/components/auth/auth-modal";
import { AppShell } from "@/components/app/app-shell";
import type { AppView } from "@/components/app/app-data";
import { CinemaSection } from "@/components/landing/cinema-section";
import { ColorsSection } from "@/components/landing/colors-section";
import { DensitySection } from "@/components/landing/density-section";
import { DownloadSection } from "@/components/landing/download-section";
import { LooksSection } from "@/components/landing/looks-section";
import { LyricsSection } from "@/components/landing/lyrics-section";
import { RamSection } from "@/components/landing/ram-section";
import { SideNav } from "@/components/landing/side-nav";
import { SiteHeader } from "@/components/site/site-header";
import {
  clearSession,
  DEFAULT_SETTINGS,
  loadSession,
  loadSettings,
  saveSession,
  saveSettings,
  type AuthMode,
  type SonoraSettings,
  type SonoraUser,
} from "@/lib/session";

type Surface = "landing" | "app";

export function SonoraRoot() {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<SonoraUser | null>(null);
  const [surface, setSurface] = useState<Surface>("landing");
  const [authMode, setAuthMode] = useState<AuthMode | null>(null);
  const [appView, setAppView] = useState<AppView>("home");
  const [settings, setSettings] = useState<SonoraSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    let cancelled = false;
    // Restore the saved session after paint so the server-rendered landing
    // markup stays identical during hydration.
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      const session = loadSession();
      setSettings(loadSettings());
      if (session) {
        setUser(session);
        setSurface("app");
      }
      setReady(true);
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.view = surface;
    return () => {
      delete root.dataset.view;
    };
  }, [surface]);

  const handleAuthenticated = useCallback((next: SonoraUser) => {
    saveSession(next);
    setUser(next);
    setAuthMode(null);
    setAppView("home");
    setSurface("app");
  }, []);

  const handleLogout = useCallback(() => {
    clearSession();
    setUser(null);
    setAuthMode(null);
    setAppView("home");
    setSurface("landing");
    window.scrollTo({ top: 0 });
  }, []);

  const handleOpenApp = useCallback((view: AppView) => {
    setAppView(view);
    setSurface("app");
  }, []);

  const handleBackToLanding = useCallback(() => {
    setSurface("landing");
    window.scrollTo({ top: 0 });
  }, []);

  const handleSettingsChange = useCallback((next: SonoraSettings) => {
    setSettings(next);
    saveSettings(next);
  }, []);

  const handleUserChange = useCallback((next: SonoraUser) => {
    setUser(next);
    saveSession(next);
  }, []);

  const showApp = surface === "app" && user !== null;

  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        {showApp ? (
          <motion.div
            key="app"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="h-svh"
          >
            <AppShell
              user={user}
              settings={settings}
              view={appView}
              onViewChange={setAppView}
              onSettingsChange={handleSettingsChange}
              onUserChange={handleUserChange}
              onLogout={handleLogout}
              onBackToLanding={handleBackToLanding}
            />
          </motion.div>
        ) : (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
          >
            <h1 className="sr-only">Sonora — All your music. 7 MB of RAM.</h1>
            <SiteHeader
              user={user}
              onLogin={() => setAuthMode("login")}
              onSignUp={() => setAuthMode("signup")}
              onOpenApp={handleOpenApp}
              onLogout={handleLogout}
            />
            <SideNav />
            <main>
              <RamSection />
              <ColorsSection />
              <LyricsSection />
              <CinemaSection />
              <LooksSection />
              <DensitySection />
              <DownloadSection />
            </main>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {authMode && (
          <AuthModal
            key="auth-modal"
            mode={authMode}
            onClose={() => setAuthMode(null)}
            onModeChange={setAuthMode}
            onAuthenticated={handleAuthenticated}
          />
        )}
      </AnimatePresence>

      {!ready && <div className="fixed inset-0 z-[100] bg-background" aria-hidden="true" />}
    </>
  );
}
