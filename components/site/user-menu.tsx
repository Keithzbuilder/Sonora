"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Download, LogOut, Music, Palette, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/cn";
import { firstName, getInitials, type SonoraUser } from "@/lib/session";

export interface UserMenuItem {
  key: string;
  label: string;
  icon: ReactNode;
  onSelect: () => void;
  tone?: "danger";
}

export function accountMenuItems(handlers: {
  music: () => void;
  settings: () => void;
  themes: () => void;
  downloads: () => void;
  logout: () => void;
}): UserMenuItem[] {
  return [
    { key: "music", label: "Music", icon: <Music className="size-4" />, onSelect: handlers.music },
    { key: "settings", label: "Settings", icon: <SlidersHorizontal className="size-4" />, onSelect: handlers.settings },
    { key: "themes", label: "Themes", icon: <Palette className="size-4" />, onSelect: handlers.themes },
    { key: "downloads", label: "Downloads", icon: <Download className="size-4" />, onSelect: handlers.downloads },
    { key: "logout", label: "Log Out", icon: <LogOut className="size-4" />, onSelect: handlers.logout, tone: "danger" },
  ];
}

export function UserMenu({
  user,
  items,
  align = "right",
  className,
}: {
  user: SonoraUser;
  items: UserMenuItem[];
  align?: "left" | "right";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu for ${user.name}`}
        className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1 pl-1 pr-2.5 text-foreground transition hover:border-white/20 hover:bg-white/[0.09]"
      >
        <span className="flex size-7 items-center justify-center rounded-full bg-gradient-to-br from-brand to-aqua text-[11px] font-semibold text-white">
          {getInitials(user.name)}
        </span>
        <span className="hidden max-w-[110px] truncate text-[13px] font-medium sm:inline">
          {firstName(user.name)}
        </span>
        <ChevronDown
          className={cn("size-3.5 text-muted transition-transform duration-200", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "absolute top-[calc(100%+8px)] z-50 w-60 origin-top overflow-hidden rounded-2xl border border-white/10 bg-elevated/95 p-1.5 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.9)] backdrop-blur-2xl",
              align === "right" ? "right-0 origin-top-right" : "left-0 origin-top-left",
            )}
          >
            <div className="px-3 pb-2 pt-2">
              <p className="truncate text-[13px] font-semibold text-foreground">{user.name}</p>
              <p className="truncate text-[11.5px] text-muted">{user.email}</p>
            </div>
            <div className="mx-1.5 mb-1.5 h-px bg-white/[0.07]" aria-hidden="true" />
            <ul role="menu" aria-label="Account">
              {items.map((item) => (
                <li key={item.key} role="none">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpen(false);
                      item.onSelect();
                    }}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium transition",
                      item.tone === "danger"
                        ? "text-crimson hover:bg-crimson/10"
                        : "text-foreground hover:bg-white/[0.07]",
                    )}
                  >
                    <span
                      className={cn("shrink-0", item.tone === "danger" ? "text-crimson" : "text-muted")}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
