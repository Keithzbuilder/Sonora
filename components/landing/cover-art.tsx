import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import type { CoverVariant } from "./data";

function coverBackground(variant: CoverVariant, accent: string, accent2: string) {
  switch (variant) {
    case "halo":
      return [
        `radial-gradient(circle at 50% 52%, transparent 0 27%, rgba(255,255,255,0.88) 27.5% 30%, transparent 30.5%)`,
        `radial-gradient(circle at 50% 52%, ${accent2}66 0%, transparent 48%)`,
        `radial-gradient(circle at 50% 118%, ${accent} 0%, transparent 62%)`,
        `linear-gradient(165deg, #0d0a24 0%, #171043 48%, #0a0718 100%)`,
      ].join(", ");
    case "sunburst":
      return [
        `radial-gradient(circle at 50% 74%, #ffe8bd 0 6%, ${accent} 6.5% 22%, transparent 22.5%)`,
        `repeating-linear-gradient(90deg, rgba(0,0,0,0.12) 0 1px, transparent 1px 9px)`,
        `linear-gradient(180deg, #2a0f36 0%, ${accent2} 44%, ${accent} 72%, #1d0a14 100%)`,
      ].join(", ");
    case "tide":
      return [
        `radial-gradient(120% 46% at 50% 102%, ${accent} 0 38%, transparent 38.5%)`,
        `radial-gradient(130% 46% at 12% 110%, ${accent2} 0 34%, transparent 34.5%)`,
        `repeating-linear-gradient(180deg, transparent 0 8%, rgba(255,255,255,0.06) 8% 8.6%)`,
        `linear-gradient(180deg, #06202b 0%, #0a3340 55%, #04141c 100%)`,
      ].join(", ");
    case "chrome":
      return [
        `linear-gradient(118deg, transparent 0 31%, rgba(255,255,255,0.52) 37%, rgba(255,255,255,0.06) 43% 54%, rgba(255,255,255,0.32) 61%, transparent 68%)`,
        `radial-gradient(circle at 26% 18%, ${accent2}cc 0%, transparent 52%)`,
        `linear-gradient(200deg, ${accent} 0%, #12081f 62%, #06030c 100%)`,
      ].join(", ");
    case "drift":
      return [
        `radial-gradient(circle at 74% 24%, #ffffff 0 4.5%, rgba(255,255,255,0.35) 5% 8%, transparent 8.5%)`,
        `repeating-linear-gradient(180deg, transparent 0 9%, rgba(255,255,255,0.08) 9% 9.6%)`,
        `linear-gradient(180deg, ${accent2} 0%, ${accent} 44%, #0a1024 72%, #050812 100%)`,
      ].join(", ");
    case "velvet":
      return [
        `repeating-radial-gradient(circle at 50% 50%, transparent 0 15%, rgba(255,255,255,0.17) 15% 16.6%, transparent 16.6% 25%)`,
        `linear-gradient(140deg, ${accent} 0%, ${accent2} 100%)`,
      ].join(", ");
  }
}

export function CoverArt({
  variant,
  accent,
  accent2,
  className,
  grain = true,
  style,
  src,
}: {
  variant: CoverVariant;
  accent: string;
  accent2: string;
  className?: string;
  grain?: boolean;
  style?: CSSProperties;
  src?: string;
}) {
  if (src) {
    return (
      <div
        aria-hidden="true"
        className={cn("relative isolate overflow-hidden bg-elevated", className)}
        style={style}
      >
        {/* Remote cover art comes from YouTube / Spotify CDNs, so it stays a plain img. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="size-full object-cover"
        />
        {grain && (
          <div className="grain absolute inset-0" style={{ "--grain-opacity": 0.14 } as CSSProperties} />
        )}
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={cn("relative isolate overflow-hidden", className)}
      style={{ background: coverBackground(variant, accent, accent2), ...style }}
    >
      {grain && (
        <div
          className="grain absolute inset-0"
          style={{ "--grain-opacity": 0.14 } as CSSProperties}
        />
      )}
    </div>
  );
}
