'use client';
export default function ProgressRing({ value, max, size=120, stroke=12 }:{
  value:number; max:number; size?:number; stroke?:number;
}){
  const pct = Math.max(0, Math.min(100, Math.round((value / Math.max(1,max)) * 100)));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = (c * pct) / 100;
  return (
    <div className="inline-flex items-center justify-center" data-qa="ring">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size/2} cy={size/2} r={r} strokeWidth={stroke} stroke="#E5E7EB" fill="none" />
        <circle cx={size/2} cy={size/2} r={r} strokeWidth={stroke} stroke="currentColor"
          fill="none" strokeDasharray={`${dash} ${c-dash}`} strokeLinecap="round"
          transform={`rotate(-90 ${size/2} ${size/2})`} />
        <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" className="fill-current"
          fontSize={20} data-qa="ring-pct">{pct}%</text>
      </svg>
    </div>
  );
}
