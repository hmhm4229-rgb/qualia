export function simpleDiff(oldText: string, newText: string) {
  // 行単位の最小限差分（追加行を +、削除行を -、共通は ' '）
  const a = (oldText || '').split(/\r?\n/);
  const b = (newText || '').split(/\r?\n/);
  const max = Math.max(a.length, b.length);
  const rows: Array<{t:' '|'+'|'-', text:string}> = [];
  for (let i=0;i<max;i++){
    const L=a[i], R=b[i];
    if (L===R) rows.push({t:' ', text:R ?? ''});
    else {
      if (L!=null) rows.push({t:'-', text:L});
      if (R!=null) rows.push({t:'+', text:R});
    }
  }
  return rows;
}
