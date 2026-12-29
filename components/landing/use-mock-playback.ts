"use client";

import { useEffect, useState } from "react";

/**
 * Advances a normalized 0..1 progress value in real time while `playing`,
 * looping at 1. Simulates playback without any audio.
 */
export function useMockPlayback(durationSeconds: number, playing: boolean) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const delta = (now - last) / 1000;
      last = now;
      setProgress((p) => (p + delta / durationSeconds) % 1);
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [durationSeconds, playing]);

  return [progress, setProgress] as const;
}

export function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}
