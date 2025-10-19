'use client';
type Cell = { acc:number; total:number; weakness:number };
export default function HeatmapGrid({ subjects, tags, matrix }:{
  subjects: string[]; tags: string[]; matrix: Cell[][];
}) {
  const color = (w: number) => {
    const h = Math.max(0, Math.min(120, 120 - (w*1.2)));
    const s = 80; const l = 50;
    return `hsl(${h} ${s}% ${l}%)`;
  };
  return (
    <div data-qa="heatmap" className="w-full overflow-auto">
      <table className="min-w-[600px] border-separate border-spacing-1">
        <thead>
          <tr>
            <th className="text-left text-sm px-2 py-1">タグ＼科目</th>
            {subjects.map(s=>(
              <th key={s} className="text-xs text-muted-foreground px-2 py-1">{s}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tags.map((t,ri)=>(
            <tr key={t}>
              <th className="text-xs px-2 py-1 whitespace-nowrap">{t}</th>
              {subjects.map((s,ci)=>{
                const cell = matrix[ri]?.[ci] || {acc:0,total:0,weakness:0};
                return (
                  <td key={s}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        const u = new URL(`/drill?subject=${encodeURIComponent(s)}&tag=${encodeURIComponent(t)}`, location.origin);
                        location.href = u.toString();
                      }}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { const u = new URL(`/drill?subject=${encodeURIComponent(s)}&tag=${encodeURIComponent(t)}`, location.origin); location.href = u.toString(); } }}
                      data-qa="heat-cell"
                      data-subject={s}
                      data-tag={t}
                      data-acc={cell.acc}
                      data-total={cell.total}
                      className="rounded text-center align-middle cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2"
                      style={{ backgroundColor: color(cell.weakness), color: '#fff', width: 96, height: 64 }}>
                    <div className="text-sm font-semibold tabular-nums">{cell.acc}%</div>
                    <div className="text-[11px] opacity-90 tabular-nums">n={cell.total}</div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-2 text-xs text-muted-foreground">色は「弱点度(=100-正答率)」に比例（赤いほど弱い）。</div>
    </div>
  );
}
