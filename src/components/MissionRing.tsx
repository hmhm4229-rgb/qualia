'use client';

type MissionRingProps = {
  label: string;
  value: number;
  target: number;
  qa: string;
};

export default function MissionRing({ label, value, target, qa }: MissionRingProps) {
  const ratio = target > 0 ? Math.max(0, Math.min(1, value / target)) : 0;
  const degrees = Math.round(ratio * 360);
  const done = ratio >= 1;

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className="h-28 w-28 rounded-full"
        style={{
          background: `conic-gradient(#2563EB ${degrees}deg, #E5E7EB 0deg)`,
          WebkitMask: 'radial-gradient(circle 18px, transparent 17px, #000 18px)',
          mask: 'radial-gradient(circle 18px, transparent 17px, #000 18px)',
        }}
        data-qa={qa}
        data-progress={ratio.toFixed(3)}
        data-done={done ? '1' : '0'}
        role="img"
        aria-label={`${label} ${Math.round(ratio * 100)}%`}
      />
      <div className="text-sm tabular-nums">
        {value}/{target}
      </div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}
