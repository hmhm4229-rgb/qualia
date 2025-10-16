import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { getImmutableCacheHeaders } from '@/lib/cacheHeaders';

type SubjectKey = 'law'|'physchem'|'property_fire';

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });

  const url = new URL(req.url);
  const subject = (url.searchParams.get('subject') || 'law') as SubjectKey;

  // Universe: その科目の approved 質問からタグ一覧を収集
  const qs = await prisma.question.findMany({
    where: { status:'approved', subject: { key: subject } },
    select: { tags: true },
    take: 50_000
  });
  const uni = new Set<string>();
  for (const q of qs) {
    const tags = typeof q.tags === 'string' ? (q.tags ? JSON.parse(q.tags) : []) : (q.tags || []);
    for (const t of tags) if (t) uni.add(t);
  }

  // ユーザー辞書
  const dict = await prisma.tagDictionary.findMany({
    where: { userId: u.id, subjectKey: subject }
  });
  const byKey = new Map(dict.map(d => [d.canonicalTag, d]));

  // マージ：辞書に無いタグは自動補完（displayName = canonicalTag, sortIndex=1000+α）
  let i = 0;
  const rows = Array.from(uni).map(tag => {
    const d = byKey.get(tag);
    return {
      canonicalTag: tag,
      displayName: d?.displayName ?? tag,
      sortIndex: d?.sortIndex ?? (1000 + i++),
      hidden: !!d?.hidden
    };
  });

  // 既存辞書にあるがタグが現状Universeに無いものも返す（末尾）
  for (const d of dict) {
    if (!uni.has(d.canonicalTag)) {
      rows.push({ canonicalTag: d.canonicalTag, displayName: d.displayName, sortIndex: d.sortIndex, hidden: d.hidden });
    }
  }

  rows.sort((a,b)=> a.sortIndex - b.sortIndex || a.displayName.localeCompare(b.displayName, 'ja'));

  return NextResponse.json(
    { subject, items: rows },
    { headers: getImmutableCacheHeaders() }
  );
}

export async function POST(req: Request) {
  // 部分更新（displayName/hidden/sortIndex を upsert）
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });
  const b = await req.json().catch(()=> ({}));
  const subject = String(b?.subject || '');
  const items = Array.isArray(b?.items) ? b.items : [];
  if (!subject || !items.length) return NextResponse.json({ error:'bad_request' }, { status:400 });

  await prisma.$transaction(items.map((it: { canonicalTag: string; displayName?: string; hidden?: boolean; sortIndex?: number })=> prisma.tagDictionary.upsert({
    where: { userId_subjectKey_canonicalTag: { userId: u.id, subjectKey: subject, canonicalTag: String(it.canonicalTag) } },
    update: { displayName: String(it.displayName ?? it.canonicalTag), hidden: !!it.hidden, sortIndex: Number(it.sortIndex ?? 1000) },
    create: { userId: u.id, subjectKey: subject, canonicalTag: String(it.canonicalTag), displayName: String(it.displayName ?? it.canonicalTag), hidden: !!it.hidden, sortIndex: Number(it.sortIndex ?? 1000) }
  })));

  return NextResponse.json({ ok:true });
}
