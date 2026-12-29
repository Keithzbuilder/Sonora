"use client";

import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { sectionMeta } from "./data";

export function SideNav() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const sections = sectionMeta
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => Boolean(el));

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const idx = sectionMeta.findIndex((s) => s.id === entry.target.id);
          if (idx >= 0) setActive(idx);
        }
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 },
    );

    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const isLast = active === sectionMeta.length - 1;
  const target = sectionMeta[isLast ? 0 : active + 1];

  const goNext = () => {
    const el = document.getElementById(target.id);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  return (
    <nav
      aria-label="Section navigation"
      className="fixed right-2.5 top-1/2 z-50 -translate-y-1/2 md:right-4"
    >
      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={goNext}
          aria-label={
            isLast ? "Back to top — Memory" : `Next section: ${target.label}`
          }
          className="group flex size-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-foreground/70 shadow-[0_10px_36px_rgba(0,0,0,0.6)] backdrop-blur-md transition duration-300 hover:border-white/25 hover:bg-white/10 hover:text-foreground active:scale-95"
        >
          {isLast ? (
            <ChevronUp className="size-4" strokeWidth={2} />
          ) : (
            <ChevronDown
              className="size-4 transition duration-300 group-hover:translate-y-0.5"
              strokeWidth={2}
            />
          )}
        </button>
        <span
          aria-hidden="true"
          className="hidden text-[10px] font-medium tabular-nums tracking-[0.18em] text-muted/80 sm:inline"
        >
          {`0${active + 1}/0${sectionMeta.length}`}
        </span>
      </div>
    </nav>
  );
}
