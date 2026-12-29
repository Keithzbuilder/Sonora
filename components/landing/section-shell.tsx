import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Reveal } from "./reveal";

export function SnapSection({
  id,
  label,
  children,
  className,
  innerClassName,
}: {
  id: string;
  label: string;
  children: ReactNode;
  className?: string;
  innerClassName?: string;
}) {
  return (
    <section
      id={id}
      data-snap
      aria-label={label}
      className={cn(
        "relative flex min-h-svh w-full flex-col justify-center overflow-hidden px-5 pb-8 pt-20 sm:px-8 md:px-12 lg:px-16 lg:pr-20 xl:px-20",
        className,
      )}
    >
      <div
        className={cn(
          "relative mx-auto flex w-full max-w-[1280px] flex-1 flex-col justify-center",
          innerClassName,
        )}
      >
        {children}
      </div>
    </section>
  );
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  lede,
  aside,
}: {
  index: string;
  eyebrow: string;
  title: ReactNode;
  lede?: string;
  aside?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        <Reveal>
          <p className="flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.28em] text-muted">
            <span className="text-foreground/45">{index}</span>
            <span className="h-px w-6 bg-white/20" aria-hidden="true" />
            {eyebrow}
          </p>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className="mt-2 text-balance text-[clamp(1.9rem,4vw,3.25rem)] font-medium leading-[0.98] tracking-[-0.04em] text-foreground">
            {title}
          </h2>
        </Reveal>
        {lede && (
          <Reveal delay={0.12}>
            <p className="mt-2.5 max-w-xl text-pretty text-[14.5px] leading-relaxed text-muted">
              {lede}
            </p>
          </Reveal>
        )}
      </div>
      {aside && (
        <Reveal delay={0.18} className="shrink-0">
          {aside}
        </Reveal>
      )}
    </div>
  );
}
