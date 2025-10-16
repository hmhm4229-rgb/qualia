import { NextResponse } from 'next/server';
import { parse as parseCsv } from 'csv-parse/sync';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { ensureAdminByUserId } from '@/lib/rbac';
import { checksum } from '@/lib/similar';

type Row = {
  qualification_code?: string;
  subject_key: 'law'|'physchem'|'property_fire';
  stem: string;
  choiceA: string; choiceB: string; choiceC: string; choiceD: string;
  correct: 'A'|'B'|'C'|'D';
  explanation?: string;
  tags?: string;
  difficulty?: string;
  source?: string;
};

async function readCsv(req: Request): Promise<string> {
  const ct = req.headers.get('content-type') || '';
  if (ct.includes('text/csv')) return await req.text();
  const fd = await req.formData();
  const file = fd.get('file');
  if (!file || typeof file === 'string') throw new Error('file_missing');
  const buf = Buffer.from(await (file as Blob).arrayBuffer());
  return buf.toString('utf8');
}

export async function POST(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });
  await ensureAdminByUserId(u.id);

  const url = new URL(req.url);
  const mode = (url.searchParams.get('mode') || 'skip').toLowerCase();

  let csv = '';
  try { csv = await readCsv(req); } catch { return NextResponse.json({ error:'bad_request' }, { status:400 }); }
  if (!csv.trim()) return NextResponse.json({ error:'empty' }, { status:400 });

  let rows: Row[] = [];
  try {
    rows = parseCsv(csv, { columns: true, skip_empty_lines: true, trim: true }) as Row[];
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error:'csv_parse_failed', message }, { status:400 });
  }

  const subjects = await prisma.subject.findMany({
    where: { qualification: { code: 'otsu4' } },
    select: { id:true, key:true }
  });
  const subjByKey = new Map(subjects.map(s => [s.key as string, s.id]));

  let created=0, updated=0, skipped=0, duplicated=0;
  const errors: string[] = [];
  const dupSamples: Array<{stem:string; existId:string}> = [];

  for (let idx=0; idx<rows.length; idx++){
    const r = rows[idx];
    try {
      const stem = (r.stem || '').trim();
      const subjKey = (r.subject_key || '').trim() as Row['subject_key'];
      const subjectId = subjByKey.get(subjKey);
      if (!stem || !subjectId) { skipped++; continue; }

      const sig = checksum(stem);
      const exist = await prisma.question.findFirst({ where: { checksum: sig }, select:{ id:true } });

      const tags = (r.tags || '').split('|').map(s=>s.trim()).filter(Boolean);
      const difficulty = r.difficulty ? Number(r.difficulty) : 1;

      if (exist) {
        duplicated++;
        if (mode === 'upsert') {
          await prisma.$transaction(async (tx)=>{
            await tx.choice.deleteMany({ where: { questionId: exist.id } });
            await tx.question.update({
              where: { id: exist.id },
              data: {
                stem,
                explanation: r.explanation || null,
                tags: JSON.stringify(tags),
                difficulty,
                status: 'approved',
                choices: {
                  create: [
                    { label:'A', text:r.choiceA || '', isCorrect: r.correct === 'A' },
                    { label:'B', text:r.choiceB || '', isCorrect: r.correct === 'B' },
                    { label:'C', text:r.choiceC || '', isCorrect: r.correct === 'C' },
                    { label:'D', text:r.choiceD || '', isCorrect: r.correct === 'D' },
                  ]
                }
              }
            });
          });
          updated++;
        } else {
          if (dupSamples.length < 5) {
            dupSamples.push({ stem: stem.slice(0,40), existId: exist.id });
          }
          skipped++;
        }
        continue;
      }

      await prisma.question.create({
        data: {
          qualification: { connect: { code: 'otsu4' } },
          subject: { connect: { id: subjectId } },
          slug: `import-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          stem,
          explanation: r.explanation || null,
          tags: JSON.stringify(tags),
          difficulty,
          status: 'approved',
          checksum: sig,
          choices: {
            create: [
              { label:'A', text:r.choiceA || '', isCorrect: r.correct === 'A' },
              { label:'B', text:r.choiceB || '', isCorrect: r.correct === 'B' },
              { label:'C', text:r.choiceC || '', isCorrect: r.correct === 'C' },
              { label:'D', text:r.choiceD || '', isCorrect: r.correct === 'D' },
            ]
          }
        }
      });
      created++;
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      errors.push(`row ${idx+1}: ${message}`);
    }
  }

  return NextResponse.json({
    ok:true,
    summary: { total: rows.length, created, updated, skipped, duplicated, errors: errors.length },
    dupSamples,
    errors: errors.slice(0,5)
  });
}
