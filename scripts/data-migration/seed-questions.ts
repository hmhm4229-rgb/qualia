/* eslint-disable no-console */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

type Row = {
  slug: string;
  subjectKey: 'law' | 'physchem' | 'property_fire';
  stem: string;
  explanation?: string;
  difficulty?: number;
  tags?: string[];        // CSVはカンマ区切りを配列化
  choices?: { label: 'A'|'B'|'C'|'D', text: string, isCorrect?: boolean }[];
  correct?: 'A'|'B'|'C'|'D';
};

// --- tiny CSV parser（"..." とカンマ対応、BOM除去）
function parseCsv(text: string): Record<string,string>[] {
  const src = text.replace(/^\uFEFF/, '');
  const lines = src.split(/\r?\n/).filter(l => l.trim().length);
  if (lines.length === 0) return [];
  const parseLine = (line: string) => {
    const out: string[] = [];
    let cur = ''; let inQ = false;
    for (let i=0;i<line.length;i++){
      const ch = line[i];
      if (inQ){
        if (ch === '"' && line[i+1] === '"'){ cur += '"'; i++; continue; }
        if (ch === '"'){ inQ = false; continue; }
        cur += ch;
      } else {
        if (ch === '"'){ inQ = true; continue; }
        if (ch === ','){ out.push(cur); cur=''; continue; }
        cur += ch;
      }
    }
    out.push(cur);
    return out;
  };
  const headers = parseLine(lines[0]).map(h => h.trim());
  const rows: Record<string,string>[] = [];
  for (let i=1;i<lines.length;i++){
    const cols = parseLine(lines[i]);
    const row: Record<string,string> = {};
    headers.forEach((h,idx)=> { row[h] = (cols[idx] ?? '').trim(); });
    rows.push(row);
  }
  return rows;
}

function reqArg(name: string, def?: string) {
  const idx = process.argv.findIndex(a => a === `--${name}`);
  if (idx >= 0) return process.argv[idx+1];
  return def;
}

async function ensureQualification(code: string) {
  const q = await prisma.qualification.upsert({
    where: { code },
    update: {},
    create: { code, name: code.toUpperCase() }
  });
  return q.id;
}

async function ensureSubject(qualificationId: string, key: string) {
  const s = await prisma.subject.upsert({
    where: { qualificationId_key: { qualificationId, key } },
    update: {},
    create: { qualificationId, key, name: key, weight: 1 }
  });
  return s.id;
}

function toArray(x?: string): string[] {
  if (!x) return [];
  return x.split(/[,|]/).map(s => s.trim()).filter(Boolean);
}

function rowFromCsv(r: Record<string,string>): Row {
  const tags = toArray(r.tags);
  const correct = (r.correct?.toUpperCase() as any) || undefined;
  const choices = (['A','B','C','D'] as const).map(label => ({
    label,
    text: (r[`choice${label}`] || '').trim(),
  }));
  return {
    slug: r.slug,
    subjectKey: r.subjectKey as any,
    stem: r.stem,
    explanation: r.explanation,
    difficulty: r.difficulty ? Number(r.difficulty) : undefined,
    tags,
    choices,
    correct
  };
}

async function main() {
  const file = reqArg('file');
  const format = (reqArg('format','csv') || 'csv').toLowerCase();
  const qualification = reqArg('qualification','otsu4')!;
  const dry = !!process.argv.find(a => a === '--dry');

  if (!file) {
    console.error('Usage: tsx scripts/seed-questions.ts --file <path> --format csv|ndjson --qualification otsu4 [--dry]');
    process.exit(1);
  }
  const text = fs.readFileSync(path.resolve(file), 'utf8');

  let rows: Row[] = [];
  if (format === 'csv') {
    const raw = parseCsv(text);
    rows = raw.map(rowFromCsv);
  } else if (format === 'ndjson') {
    rows = text.split(/\r?\n/).filter(Boolean).map(l => JSON.parse(l));
  } else {
    console.error('format must be csv or ndjson');
    process.exit(1);
  }

  // validate rows
  const errors: string[] = [];
  rows.forEach((r, i) => {
    if (!r.slug) errors.push(`row#${i+1}: slug required`);
    if (!r.subjectKey) errors.push(`row#${i+1}: subjectKey required`);
    if (!r.stem) errors.push(`row#${i+1}: stem required`);
    if (!r.choices?.length) errors.push(`row#${i+1}: choices required`);
    if (format === 'csv' && !r.correct) errors.push(`row#${i+1}: correct required (A|B|C|D)`);
  });
  if (errors.length) {
    errors.forEach(e => console.error('ERR', e));
    process.exit(2);
  }

  console.log(`Read ${rows.length} rows from ${file}. dry=${dry ? 'yes' : 'no'}`);

  const qualificationId = await ensureQualification(qualification);

  let created = 0, updated = 0;
  for (const r of rows) {
    const subjectId = await ensureSubject(qualificationId, r.subjectKey);

    // Upsert question by (qualificationId, slug)
    const qExisting = await prisma.question.findFirst({
      where: { qualificationId, slug: r.slug },
      select: { id: true }
    });

    if (dry) { continue; }

    const q = await prisma.question.upsert({
      where: qExisting ? { id: qExisting.id } : { id: '___nonexist___' },
      update: {
        subjectId,
        stem: r.stem,
        explanation: r.explanation || '',
        difficulty: r.difficulty ?? 2,
        tags: JSON.stringify(r.tags ?? [])
      },
      create: {
        qualificationId,
        subjectId,
        slug: r.slug,
        stem: r.stem,
        explanation: r.explanation || '',
        difficulty: r.difficulty ?? 2,
        tags: JSON.stringify(r.tags ?? []),
        status: 'active'
      }
    });

    // choices（A-D固定前提、存在しないテキストはスキップ）
    if (r.choices?.length) {
      // 既存削除→再作成の方がシンプル（最小実装）
      await prisma.choice.deleteMany({ where: { questionId: q.id } });
      for (const c of r.choices) {
        if (!c.text) continue;
        const isCorrect = r.correct ? (c.label === r.correct) : !!c.isCorrect;
        await prisma.choice.create({
          data: { questionId: q.id, label: c.label, text: c.text, isCorrect }
        });
      }
    }

    if (qExisting) updated++; else created++;
  }

  console.log(`Done. created=${created}, updated=${updated}`);
}

main().catch(e => { console.error(e); process.exit(1); }).finally(async ()=> { await prisma.$disconnect(); });
