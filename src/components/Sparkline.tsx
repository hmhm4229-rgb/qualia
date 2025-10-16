'use client';

export default function Sparkline({ data, width = 280, height = 60 }: { data: number[]; width?: number; height?: number }) {
  const max = Math.max(1, ...data);
  const step = data.length > 1 ? (width / (data.length - 1)) : width;
  const pts = data.map((v, i) => {
    const x = i * step;
    const y = height - (v / max) * height;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} data-qa="sparkline">
      <polyline fill="none" stroke="currentColor" strokeWidth="2" points={pts} data-qa="sparkline-path" />
      {/* ベースライン */}
      <line x1="0" y1={height - 1} x2={width} y2={height - 1} stroke="#E5E7EB" strokeWidth="1" />
    </svg>
  );
}



