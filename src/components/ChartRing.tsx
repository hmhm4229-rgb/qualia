"use client";
import { PieChart, Pie, Cell } from 'recharts';

export default function ChartRing({ value, total, size = 120, qa = 'ring' }: { value: number; total: number; size?: number; qa?: string }) {
  const v = Math.max(0, Math.min(total, value));
  const data = [{ name: 'done', v }, { name: 'rest', v: Math.max(0, total - v) }];
  const cx = size / 2, cy = size / 2;
  const inner = (size * 0.6) / 2, outer = size / 2;
  return (
    <div data-qa={qa} className="inline-flex items-center justify-center">
      <PieChart width={size} height={size}>
        <Pie data={data} dataKey="v" cx={cx} cy={cy} innerRadius={inner} outerRadius={outer} stroke="none">
          <Cell />
          <Cell />
        </Pie>
      </PieChart>
      <div className="absolute text-center">
        <div className="text-xl font-semibold tabular-nums">{v}/{total}</div>
      </div>
    </div>
  );
}

