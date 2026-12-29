const round = (n: number) => Math.round(n * 100) / 100;

export function BrandMark({ className }: { className?: string }) {
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const angle = (i / 12) * Math.PI * 2;
    const inner = i % 3 === 0 ? 5 : 7;
    const x1 = round(12 + Math.cos(angle) * inner);
    const y1 = round(12 + Math.sin(angle) * inner);
    const x2 = round(12 + Math.cos(angle) * 10.4);
    const y2 = round(12 + Math.sin(angle) * 10.4);
    const color = i === 0 ? "var(--aqua)" : i === 6 ? "var(--brand)" : "currentColor";
    return (
      <line
        key={i}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth={1.7}
        strokeLinecap="round"
      />
    );
  });

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      {ticks}
      <circle cx="12" cy="12" r="2.1" fill="currentColor" />
    </svg>
  );
}
