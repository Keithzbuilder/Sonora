"use client";

import { BrandMark } from "@/components/landing/brand-mark";
import { sectionMeta } from "@/components/landing/data";
import { accountMenuItems, UserMenu } from "@/components/site/user-menu";
import type { AppView } from "@/components/app/app-data";
import type { SonoraUser } from "@/lib/session";

const headerSections = sectionMeta.filter((section) => section.id !== "download");

export function SiteHeader({
  user,
  onLogin,
  onSignUp,
  onOpenApp,
  onLogout,
}: {
  user: SonoraUser | null;
  onLogin: () => void;
  onSignUp: () => void;
  onOpenApp: (view: AppView) => void;
  onLogout: () => void;
}) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/[0.06] bg-background/55 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <a
          href="#ram"
          className="flex shrink-0 items-center gap-2.5 rounded-full py-1 pr-1 text-foreground"
          aria-label="Sonora — back to top"
        >
          <BrandMark className="size-6 text-foreground/85" />
          <span className="text-[15px] font-semibold tracking-[-0.02em]">Sonora</span>
          <span className="hidden rounded-full border border-white/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.18em] text-muted sm:inline">
            v0.9
          </span>
        </a>

        <nav aria-label="Landing sections" className="hidden items-center gap-0.5 lg:flex">
          {headerSections.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="rounded-full px-3 py-1.5 text-[13px] text-muted transition hover:bg-white/[0.06] hover:text-foreground"
            >
              {section.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {user ? (
            <UserMenu
              user={user}
              items={accountMenuItems({
                music: () => onOpenApp("home"),
                settings: () => onOpenApp("settings"),
                themes: () => onOpenApp("cinema"),
                downloads: () => onOpenApp("downloads"),
                logout: onLogout,
              })}
            />
          ) : (
            <>
              <button
                type="button"
                onClick={onLogin}
                className="rounded-full px-3 py-2 text-[13px] font-medium text-foreground/85 transition hover:bg-white/[0.07] hover:text-foreground sm:px-3.5"
              >
                Log In
              </button>
              <button
                type="button"
                onClick={onSignUp}
                className="rounded-full bg-foreground px-3.5 py-2 text-[13px] font-semibold text-background transition hover:bg-white sm:px-4"
              >
                Sign Up
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
