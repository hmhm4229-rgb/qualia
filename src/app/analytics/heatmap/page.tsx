'use client';
import { useEffect, useState } from 'react';
import HeatmapGrid from '@/components/HeatmapGrid';

type Cell = { acc:number; total:number; weakness:number };
type Res = { subjects:string[]; tags:string[]; matrix: Cell[][] };

export default function HeatmapPage() {
  const [data, setData] = useState<Res|null>(null);
  useEffect(() => {
    fetch('/api/analytics/heatmap?top=8').then(r=>r.json()).then(setData).catch(()=>setData({subjects:[],tags:[],matrix:[]} as Res));
  }, []);
  return (
    <main data-page="analytics-heatmap" className="mx-auto max-w-screen-xl p-6 space-y-4">
      <h1 className="text-xl font-semibold">弱点タグのヒートマップ</h1>
      {!data || data.tags.length===0 ? (
        <div className="text-sm text-muted-foreground">まだデータがありません。ドリルに回答すると表示されます。</div>
      ) : (
        <HeatmapGrid subjects={data.subjects} tags={data.tags} matrix={data.matrix} />
      )}
    </main>
  );
}

