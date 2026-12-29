"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { layoutNames, playerLooks } from "./data";
import { PlayerMockup } from "./player-mockup";
import { SectionHeading, SnapSection } from "./section-shell";

export function LooksSection() {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const look = playerLooks[index];
  const total = playerLooks.length;

  const goTo = (next: number) => {
    setIndex(((next % total) + total) % total);
  };

  return (
    <SnapSection id="looks" label="30 player looks">
      <SectionHeading
        index="05"
        eyebrow="Looks"
        title="30 player looks"
        lede="Recolour, rearrange, re-light. Thirty hand-tuned looks — ten colour themes across three layouts — for the same 7 MB engine."
      />

      <div className="relative mt-4 h-[clamp(300px,50vh,470px)] w-full overflow-hidden rounded-[22px] border border-white/10 bg-[#07070b] shadow-[0_40px_120px_-40px_rgba(0,0,0,1)]">
        <AnimatePresence initial={false} mode="sync">
          <motion.div
            key={look.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0.01 : 0.45, ease: "easeOut" }}
            className="absolute inset-0"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[74%] w-[64%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70 blur-[100px]"
              style={{ backgroundColor: look.theme.glow }}
            />
            <div className="absolute inset-0 flex items-center justify-center p-3 sm:p-6">
              <PlayerMockup
                theme={look.theme}
                layout={look.layout}
                activeIndex={look.index % 3}
                playing={false}
                progress={0.36 + (look.index % 5) * 0.08}
                compact
                className="h-full w-full max-w-[940px]"
              />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            aria-label="Previous player look"
            className="flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-foreground/80 transition hover:border-white/25 hover:bg-white/10"
          >
            <ChevronLeft className="size-4" strokeWidth={2} />
          </button>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            aria-label="Next player look"
            className="flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-foreground/80 transition hover:border-white/25 hover:bg-white/10"
          >
            <ChevronRight className="size-4" strokeWidth={2} />
          </button>
        </div>

        <p className="min-w-0 flex-1 truncate text-center text-[12px] font-medium uppercase tracking-[0.18em] text-muted sm:text-[12.5px]">
          <span className="text-foreground">
            {String(index + 1).padStart(2, "0")}
          </span>{" "}
          / {total}
          <span className="mx-2 text-white/20">—</span>
          <span className="text-foreground/85">
            {look.theme.name} · {layoutNames[look.layout]}
          </span>
        </p>

        <div className="flex items-center gap-2" aria-hidden="true">
          <span
            className="size-3 rounded-full border border-white/20"
            style={{ backgroundColor: look.theme.accent }}
          />
          <span
            className="size-3 rounded-full border border-white/20"
            style={{ backgroundColor: look.theme.accent2 }}
          />
        </div>
      </div>

      <div
        className="mt-3 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-2"
        role="group"
        aria-label="Player look slides"
      >
        {playerLooks.map((item, i) => {
          const active = i === index;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Show look ${i + 1}: ${item.label}`}
              aria-current={active ? "true" : undefined}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                active ? "w-5 bg-foreground" : "w-1.5 bg-white/20 hover:bg-white/45",
              )}
            />
          );
        })}
      </div>
    </SnapSection>
  );
}
