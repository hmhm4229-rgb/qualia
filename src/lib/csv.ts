export type CsvRow = Record<string, string | number | boolean | null | undefined>;

export function toCsvRow(cells: (string|number|null|undefined)[]) {
  return cells.map((v)=>{
    const s = (v===null||v===undefined) ? '' : String(v);
    if (/[",\n]/.test(s)) return `"${s.replace(/"/g,'""')}"`;
    return s;
  }).join(',');
}

export function withBom(csv: string) {
  return '\ufeff' + csv; // UTF-8 BOM
}

export function toCsv(rows: Record<string, unknown>[], headers?: string[]): string {
  if (!rows?.length) return (headers?.join(',') || '') + '\n';
  const keys = headers?.length ? headers : Object.keys(rows[0]);
  const esc = (v: unknown) => {
    const s = v === null || v === undefined ? '' : String(v);
    const need = /[",\n]/.test(s);
    const body = s.replace(/"/g, '""');
    return need ? `"${body}"` : body;
  };
  const lines = [keys.join(',')];
  for (const r of rows) lines.push(keys.map(k => esc(r[k])).join(','));
  // Excel互換のBOMを付与
  return '\uFEFF' + lines.join('\n') + '\n';
}

export function parseCSV(input: string): CsvRow[] {
  // シンプルRFC4180: 改行は \r?\n、ダブルクォート内のカンマ・改行対応、"" を " にデコード
  const rows: string[][] = [];
  let i = 0, field = '', row: string[] = [], inQ = false;
  const s = input.replace(/\r\n/g, '\n'); // normalize

  while (i <= s.length) {
    const c = s[i] ?? '\n'; // sentinel newline at end
    if (inQ) {
      if (c === '"') {
        if (s[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQ = false;
        i++;
        continue;
      } else {
        field += c;
        i++;
        continue;
      }
    } else {
      if (c === '"') {
        inQ = true;
        i++;
        continue;
      }
      if (c === ',') {
        row.push(field);
        field = '';
        i++;
        continue;
      }
      if (c === '\n') {
        row.push(field);
        field = '';
        rows.push(row);
        row = [];
        i++;
        continue;
      }
      field += c;
      i++;
      continue;
    }
  }
  if (row.length || field) rows.push([...row, field]);

  if (!rows.length) return [];
  const header = rows[0].map(h => h.trim());
  const out: CsvRow[] = [];
  for (let r = 1; r < rows.length; r++) {
    const obj: CsvRow = {};
    const cols = rows[r];
    for (let c = 0; c < header.length; c++) obj[header[c]] = (cols[c] ?? '').trim();
    // スキップ条件：空行（slugもstemも無い）
    if (!obj.slug && !obj.stem) continue;
    out.push(obj);
  }
  return out;
}

export function parseRange(from?: string | null, to?: string | null) {
  const now = new Date();
  const toDate = to ? new Date(to) : now;
  const fromDate = from
    ? new Date(from)
    : new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  // 雑に入れ替え防止
  if (fromDate > toDate) return { from: toDate, to: fromDate };
  return { from: fromDate, to: toDate };
}
