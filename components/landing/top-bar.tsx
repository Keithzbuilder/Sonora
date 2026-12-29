import { BrandMark } from "./brand-mark";

export function TopBar() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40">
      <div className="h-20 bg-gradient-to-b from-background via-background/70 to-transparent" aria-hidden="true" />
      <div className="absolute inset-x-0 top-0 flex h-16 items-center justify-between px-5 sm:px-8 md:px-12">
        <a
          href="#ram"
          className="pointer-events-auto flex items-center gap-2.5 rounded-full py-1 pr-2 text-foreground"
          aria-label="Sonora — back to top"
        >
          <BrandMark className="size-6 text-foreground/80" />
          <span className="text-[15px] font-semibold tracking-[-0.02em]">Sonora</span>
          <span className="hidden rounded-full border border-white/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.18em] text-muted sm:inline">
            v0.9
          </span>
        </a>
        <div className="pointer-events-auto flex items-center gap-4">
          <span className="hidden items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-muted sm:flex">
            <span className="size-1.5 rounded-full bg-aqua animate-soft-pulse" aria-hidden="true" />
            7 MB idle
          </span>
          <a
            href="#download"
            className="rounded-full border border-white/12 bg-white/[0.05] px-4 py-2 text-[13px] font-medium text-foreground backdrop-blur-md transition hover:border-white/25 hover:bg-white/10"
          >
            Download
          </a>
        </div>
      </div>
    </header>
  );
}
