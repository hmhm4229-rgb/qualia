import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { ensureAdminByUserId } from '@/lib/rbac';
import { parse } from 'csv-parse/sync';

export const runtime = 'nodejs';

type Row = {
  slug:string; subjectKey:'law'|'physchem'|'property_fire';
  stem:string; explanation?:string; difficulty?:string|number; tags?:string;
  choiceA:string; choiceB:string; choiceC:string; choiceD:string; correct:'A'|'B'|'C'|'D';
};
const SUBJECTS = new Set(['law','physchem','property_fire']);
const LABELS = ['A','B','C','D'] as const;

async function readCsvText(req: Request): Promise<string> {
  const ct = (req.headers.get('content-type') || '').toLowerCase();
  if (ct.includes('text/csv')) {
    return await req.text();
  }
  if (ct.includes('multipart/form-data')) {
    const fd = await req.formData();
    const f = fd.get('file') as File | null;
    if (!f) throw new Error('file_required');
    const buf = Buffer.from(await f.arrayBuffer());
    return buf.toString('utf8');
  }
  // フォールバック：生textとして読む
  return await req.text();
}

function parseCsv(csv: string): Row[] {
  if (!csv?.trim()) return [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recs = parse(csv, { columns: true, skip_empty_lines: true, trim: true }) as any[];
  // 列名サンプル: slug,subjectKey,stem,explanation,difficulty,tags,choiceA,choiceB,choiceC,choiceD,correct
  return recs.map((r) => ({
    slug: String(r.slug || '').trim(),
    subjectKey: String(r.subjectKey || '').trim(),
    stem: String(r.stem || '').trim(),
    explanation: (r.explanation ?? '').toString(),
    difficulty: r.difficulty ?? '',
    tags: (r.tags ?? '').toString(),
    choiceA: (r.choiceA ?? '').toString(),
    choiceB: (r.choiceB ?? '').toString(),
    choiceC: (r.choiceC ?? '').toString(),
    choiceD: (r.choiceD ?? '').toString(),
    correct: String(r.correct || '').toUpperCase(),
  })) as Row[];
}

function validate(rows: Row[]) {
  const errors: { row: number; slug?: string; message: string }[] = [];
  const seen = new Set<string>();
  rows.forEach((r, i) => {
    const rowNo = i + 2; // ヘッダ行が1
    if (!r.slug) errors.push({ row: rowNo, message: 'slug 必須' });
    if (r.slug && seen.has(r.slug)) errors.push({ row: rowNo, slug: r.slug, message: 'CSV内でslug重複' });
    if (r.slug) seen.add(r.slug);
    if (!SUBJECTS.has(r.subjectKey)) errors.push({ row: rowNo, slug: r.slug, message: 'subjectKey は law|physchem|property_fire' });
    if (!r.stem) errors.push({ row: rowNo, slug: r.slug, message: 'stem 必須' });
    if (!r.choiceA || !r.choiceB || !r.choiceC || !r.choiceD) errors.push({ row: rowNo, slug: r.slug, message: 'choiceA〜D は必須' });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (!LABELS.includes(r.correct as any)) errors.push({ row: rowNo, slug: r.slug, message: 'correct は A|B|C|D' });
    const d = Number(r.difficulty ?? 2);
    if (String(r.difficulty ?? '').trim() && (!Number.isFinite(d) || d < 1 || d > 5)) {
      errors.push({ row: rowNo, slug: r.slug, message: 'difficulty は 1〜5 の数値' });
    }
  });
  return errors;
}

async function doImport(rows: Row[], upsert: boolean) {
  const results: { created: string[]; updated: string[]; skipped: string[] } = { created: [], updated: [], skipped: [] };
  for (const r of rows) {
    const tags = (r.tags || '')
      .split(/[,|]/).map(s => s.trim()).filter(Boolean).join(',');

    const difficulty = Math.max(1, Math.min(5, Math.round(Number(r.difficulty || 2))));

    const correctLabel = r.correct as 'A'|'B'|'C'|'D';
    const choiceMap: Record<'A'|'B'|'C'|'D', string> = {
      A: r.choiceA, B: r.choiceB, C: r.choiceC, D: r.choiceD
    };

    // Get subject
    const subj = await prisma.subject.findFirst({
      where: { key: r.subjectKey }
    });
    if (!subj) continue;

    const exist = await prisma.question.findUnique({ where: { slug: r.slug }, select: { id: true } });

    if (exist) {
      if (!upsert) { results.skipped.push(r.slug); continue; }
      await prisma.$transaction([
        prisma.choice.deleteMany({ where: { questionId: exist.id } }),
        prisma.question.update({
          where: { id: exist.id },
          data: {
            subjectId: subj.id,
            stem: r.stem,
            explanation: r.explanation || '',
            difficulty,
            tags,
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            choices: { create: (LABELS as any).map((L: 'A'|'B'|'C'|'D') => ({ label: L, text: choiceMap[L], isCorrect: L === correctLabel })) }
          }
        })
      ]);
      results.updated.push(r.slug);
    } else {
      // Get qual
      const qual = await prisma.qualification.findUnique({ where: { code: 'otsu4' } });
      if (!qual) continue;

      await prisma.question.create({
        data: {
          slug: r.slug,
          qualificationId: qual.id,
          subjectId: subj.id,
          stem: r.stem,
          explanation: r.explanation || '',
          difficulty,
          tags,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          choices: { create: (LABELS as any).map((L: 'A'|'B'|'C'|'D') => ({ label: L, text: choiceMap[L], isCorrect: L === correctLabel })) }
        }
      });
      results.created.push(r.slug);
    }
  }
  return results;
}

export async function POST(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });
  await ensureAdminByUserId(u.id);

  const url = new URL(req.url);
  const dryRun = url.searchParams.get('mode') !== 'import'; // 既定は検証
  const upsert = url.searchParams.get('upsert') === '1';

  let csv = '';
  try { csv = await readCsvText(req); } catch { return NextResponse.json({ error:'file_required' }, { status:400 }); }

  const rows = parseCsv(csv);
  if (!rows.length) return NextResponse.json({ error:'empty_csv' }, { status:400 });

  const errors = validate(rows);
  if (errors.length) return NextResponse.json({ ok:false, errors }, { status:200 });

  if (dryRun) {
    return NextResponse.json({ ok:true, mode:'validate', rows: rows.length });
  }

  const res = await doImport(rows, upsert);
  return NextResponse.json({ ok:true, mode:'import', ...res, rows: rows.length });
}
