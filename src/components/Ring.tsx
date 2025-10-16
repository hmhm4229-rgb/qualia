export default function Ring({ value, size=96, stroke=12, label }:{ value:number; size?:number; stroke?:number; label?:string }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  const bg = `conic-gradient(#2563EB ${v*3.6}deg, #E5E7EB ${v*3.6}deg)`;
  return (
    <div className="inline-flex flex-col items-center" style={{ width:size }}>
      <div className="relative" style={{ width:size, height:size }}>
        <div className="rounded-full" style={{ width:size, height:size, background:bg }} />
        <div className="absolute rounded-full bg-white dark:bg-gray-950" style={{ inset: `${stroke}px` }} />
        <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold tabular-nums">{v}%</div>
      </div>
      {label && <div className="mt-1 text-xs text-gray-600">{label}</div>}
    </div>
  );
}
