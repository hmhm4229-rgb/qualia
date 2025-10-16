type Props = { values: number[]; className?: string };
export function Sparkline({ values, className }: Props) {
  const w = 260, h = 60, p = 6;
  const max = Math.max(1, ...values);
  const step = values.length > 1 ? (w - 2 * p) / (values.length - 1) : 0;
  const pts = values.map((v, i) => [p + i * step, h - p - (h - 2 * p) * (v / max)] as const);
  const d = pts.map(([x, y], i) => (i === 0 ? `M ${x},${y}` : `L ${x},${y}`)).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} role="img" aria-label="学習推移">
      <path d={d} fill="none" strokeWidth={2} stroke="currentColor" />
    </svg>
  );
}
