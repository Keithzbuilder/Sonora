"use client";

import { useState, type CSSProperties } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { CoverArt } from "./cover-art";
import { cinemaStyles, type CinemaStyle } from "./data";
import { SectionHeading, SnapSection } from "./section-shell";

const sizeMap: Record<CinemaStyle["size"], string> = {
  sm: "clamp(1rem, 1.8vw, 1.45rem)",
  md: "clamp(1.35rem, 2.8vw, 2.3rem)",
  lg: "clamp(1.8rem, 4vw, 3.3rem)",
  xl: "clamp(2.1rem, 5.2vw, 4.3rem)",
  xxl: "clamp(2.4rem, 6.8vw, 5.6rem)",
};

const typeMap: Record<CinemaStyle["type"], string> = {
  serif: "font-serif font-normal",
  "serif-italic": "font-serif italic font-normal",
  sans: "font-sans font-medium tracking-[-0.035em]",
  "sans-caps": "font-sans font-semibold uppercase tracking-[0.16em]",
};

function toneOverlay(style: CinemaStyle) {
  switch (style.tone) {
    case "ink":
      return "linear-gradient(180deg, rgba(2,2,7,0.22) 0%, rgba(2,2,7,0.76) 100%)";
    case "warm":
      return "linear-gradient(135deg, rgba(255,126,56,0.28) 0%, rgba(24,9,4,0.2) 52%, rgba(6,3,2,0.7) 100%)";
    case "cool":
      return "linear-gradient(180deg, rgba(6,12,38,0.22) 0%, rgba(2,5,16,0.76) 100%)";
    case "mono":
      return "linear-gradient(180deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.78) 100%)";
    case "duo":
      return `linear-gradient(135deg, ${style.accent}55 0%, transparent 46%, ${style.accent2}44 100%), linear-gradient(180deg, rgba(8,4,12,0.18) 0%, rgba(4,2,8,0.74) 100%)`;
    default:
      return "linear-gradient(180deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.56) 100%)";
  }
}

function CinemaFrame({ style }: { style: CinemaStyle }) {
  const textColor = style.cream ? "#efe7d6" : "#ffffff";
  const textStyle: CSSProperties = {
    color: textColor,
    fontSize: sizeMap[style.size],
    lineHeight: style.type === "sans-caps" ? 1.1 : 1.02,
    textShadow: style.vhs
      ? "4px 0 0 rgba(255,40,90,0.75), -4px 0 0 rgba(40,220,255,0.75)"
      : "0 14px 50px rgba(0,0,0,0.6)",
  };

  const positionClass =
    style.align === "center"
      ? "inset-0 items-center justify-center px-6 text-center sm:px-14"
      : style.align === "left-top"
        ? "inset-x-0 top-0 items-start justify-start px-6 pt-16 text-left sm:px-10 sm:pt-20"
        : style.align === "right-bottom"
          ? "inset-x-0 bottom-0 items-end justify-end px-6 text-right sm:px-10"
          : "inset-x-0 bottom-0 items-end justify-start px-6 text-left sm:px-10";

  const bottomPad: CSSProperties | undefined =
    style.align === "left-bottom" || style.align === "right-bottom"
      ? { paddingBottom: style.bars ? "calc(9% + 22px)" : "28px" }
      : undefined;

  return (
    <div
      className={cn(
        "relative isolate h-full w-full overflow-hidden",
        style.vhs && "scanlines",
        style.grain ? "grain" : undefined,
        style.vignette && "vignette",
      )}
      style={{ "--grain-opacity": style.grain ?? 0.16 } as CSSProperties}
    >
      <div
        aria-hidden="true"
        className="absolute -inset-10"
        style={{
          filter:
            style.tone === "mono"
              ? "blur(38px) grayscale(1) contrast(1.2) brightness(0.95)"
              : "blur(38px) saturate(1.7) brightness(0.95)",
        }}
      >
        <CoverArt
          variant={style.cover}
          accent={style.accent}
          accent2={style.accent2}
          className="h-full w-full"
          grain={false}
        />
      </div>

      {style.tone !== "mono" && (
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background: `radial-gradient(85% 75% at 15% 5%, ${style.accent}59, transparent 62%), radial-gradient(85% 80% at 95% 100%, ${style.accent2}4d, transparent 62%)`,
          }}
        />
      )}

      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: toneOverlay(style) }}
      />

      {style.id === "halation" && (
        <div
          aria-hidden="true"
          className="absolute -left-10 top-1/3 h-[60%] w-[70%] rounded-full blur-[80px]"
          style={{
            background: `radial-gradient(circle, ${style.accent}99, transparent 65%)`,
          }}
        />
      )}

      {style.bars && (
        <>
          <div aria-hidden="true" className="absolute inset-x-0 top-0 z-10 h-[9%] bg-black" />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 z-10 h-[9%] bg-black"
          />
        </>
      )}

      {style.credits ? (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 px-6 text-center">
          <p className="text-[10px] font-medium uppercase tracking-[0.42em] text-white/55">
            Sonora Pictures presents
          </p>
          <p
            className="font-serif leading-none"
            style={{ color: textColor, fontSize: sizeMap.xl }}
          >
            {style.line}
          </p>
          <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-white/70">
            Iona Marsh · Afterglow
          </p>
          <span aria-hidden="true" className="my-1 h-px w-14 bg-white/30" />
          <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-white/45">
            Rendered in 7 MB of RAM
          </p>
        </div>
      ) : style.subtitle ? (
        <div className="absolute inset-x-0 z-20 flex justify-center px-6" style={{ bottom: "13%" }}>
          <p
            className="max-w-xl rounded-[2px] bg-black/80 px-4 py-1.5 text-center font-serif italic text-white shadow-2xl"
            style={{ fontSize: sizeMap.sm }}
          >
            {style.line}
          </p>
        </div>
      ) : style.split ? (
        <div className="absolute inset-0 z-20 grid grid-cols-1 items-center gap-6 p-6 sm:grid-cols-2 sm:p-10">
          <div className="relative mx-auto hidden aspect-[4/3] w-full max-w-[300px] overflow-hidden rounded-lg border border-white/15 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] sm:block">
            <CoverArt
              variant={style.cover}
              accent={style.accent}
              accent2={style.accent2}
              className="h-full w-full"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/20"
            />
          </div>
          <div className="text-center sm:text-left">
            <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.3em] text-white/60">
              {style.note}
            </p>
            <p className={cn(typeMap[style.type], "text-balance")} style={textStyle}>
              {style.line}
            </p>
          </div>
        </div>
      ) : (
        <div
          className={cn("absolute z-20 flex flex-col", positionClass)}
          style={bottomPad}
        >
          {style.cream && (
            <>
              <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.3em] text-white/60">
                {style.note}
              </p>
              <span aria-hidden="true" className="mb-4 h-px w-12 bg-white/35" />
            </>
          )}
          {!style.cream && (style.size === "lg" || style.size === "xl") && style.type !== "sans-caps" && (
            <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.32em] text-white/55">
              {style.note}
            </p>
          )}
          <p
            className={cn(
              typeMap[style.type],
              "text-balance whitespace-pre-line",
              style.align === "center" ? "max-w-5xl" : "max-w-4xl",
            )}
            style={textStyle}
          >
            {style.line}
          </p>
        </div>
      )}

      {style.stamp && (
        <span
          className="absolute z-20 text-[10px] font-medium uppercase tracking-[0.28em] text-white/70"
          style={{
            left: "20px",
            top: style.bars ? "calc(9% + 14px)" : "16px",
          }}
        >
          {style.stamp}
        </span>
      )}
    </div>
  );
}

export function CinemaSection() {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const style = cinemaStyles[index];
  const total = cinemaStyles.length;

  const goTo = (next: number, dir: number) => {
    setDirection(dir);
    setIndex(((next % total) + total) % total);
  };

  const slide = reduceMotion
    ? { enter: { opacity: 0 }, center: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        enter: (d: number) => ({ opacity: 0, x: d * 44, scale: 1.015 }),
        center: { opacity: 1, x: 0, scale: 1 },
        exit: (d: number) => ({ opacity: 0, x: d * -44, scale: 1.015 }),
      };

  return (
    <SnapSection id="cinema" label="14 cinema styles">
      <SectionHeading
        index="04"
        eyebrow="Cinema"
        title="14 cinema styles"
        lede="Turn any song into a title sequence. Fourteen looks, from silent-era monochrome to VHS tracking errors — all sharing the same lyrics."
      />

      <div className="no-scrollbar -mx-1 mt-4 flex items-center gap-1.5 overflow-x-auto px-1 pb-1">
        {cinemaStyles.map((item, i) => {
          const active = i === index;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => goTo(i, i > index ? 1 : -1)}
              aria-pressed={active}
              className={cn(
                "h-8 shrink-0 rounded-full px-3.5 text-[12px] font-medium transition-colors duration-300",
                active
                  ? "bg-foreground text-background"
                  : "border border-line text-muted hover:border-white/20 hover:text-foreground",
              )}
            >
              {item.name}
            </button>
          );
        })}
      </div>

      <div className="relative mt-4 h-[clamp(250px,46vh,460px)] w-full overflow-hidden rounded-[22px] border border-white/10 bg-surface shadow-[0_40px_120px_-40px_rgba(0,0,0,1)]">
        <AnimatePresence initial={false} custom={direction} mode="sync">
          <motion.div
            key={style.id}
            custom={direction}
            variants={slide}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: reduceMotion ? 0.01 : 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <CinemaFrame style={style} />
          </motion.div>
        </AnimatePresence>

      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => goTo(index - 1, -1)}
            aria-label="Previous cinema style"
            className="flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-foreground/80 transition hover:border-white/25 hover:bg-white/10"
          >
            <ChevronLeft className="size-4" strokeWidth={2} />
          </button>
          <button
            type="button"
            onClick={() => goTo(index + 1, 1)}
            aria-label="Next cinema style"
            className="flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-foreground/80 transition hover:border-white/25 hover:bg-white/10"
          >
            <ChevronRight className="size-4" strokeWidth={2} />
          </button>
        </div>

        <div
          className="flex min-w-0 flex-1 flex-wrap items-center justify-center gap-x-1.5 gap-y-2"
          role="group"
          aria-label="Cinema style slides"
        >
          {cinemaStyles.map((item, i) => {
            const active = i === index;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => goTo(i, i > index ? 1 : -1)}
                aria-label={`Show ${item.name}`}
                aria-current={active ? "true" : undefined}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  active
                    ? "w-5 bg-foreground"
                    : "w-1.5 bg-white/20 hover:bg-white/45",
                )}
              />
            );
          })}
        </div>

        <p className="w-full shrink-0 text-center text-[11px] font-medium uppercase tracking-[0.22em] text-muted sm:w-auto sm:text-right">
          <span className="text-foreground">
            {String(index + 1).padStart(2, "0")}
          </span>{" "}
          / {total} · {style.note}
        </p>
      </div>
    </SnapSection>
  );
}
