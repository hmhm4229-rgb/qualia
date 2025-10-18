import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import { SUBJECT_NAME_TO_CODE } from '../src/constants/exams';

const prisma = new PrismaClient();

type In = {
  dataset: string;
  updated_at?: string;
  subjects: string[];
  difficulties: string[];
  questions: Array<{
    id: string;
    subject: string;         // 例: "法令"
    difficulty: string;      // 例: "初級" | "中級" | "上級"
    question: string;
    choices: Record<'A'|'B'|'C'|'D', string>;
    answer: 'A'|'B'|'C'|'D';
    explanation: string;
  }>
}

const DIFF_MAP: Record<string, number> = {
  '初級': 1,
  '中級': 2,
  '上級': 3
};

// 試験キーのマッピング（資格コード → examKey）
const EXAM_KEY_MAP: Record<string, string> = {
  'otsu4': 'hazmat_o4',
  'rea': 'rea',
  'fp2': 'fp2'
};

async function main() {
  const file = process.argv[2] ?? 'data/questions.otsu4.v1.json';
  const qualificationCode = (process.argv[3] ?? 'otsu4').toString(); // ← 他資格ならここを差し替え

  if (!fs.existsSync(file)) {
    throw new Error(`File not found: ${file}`);
  }

  const raw = fs.readFileSync(path.resolve(file), 'utf-8');
  const inJson: In = JSON.parse(raw);

  const examKey = EXAM_KEY_MAP[qualificationCode] ?? qualificationCode;

  console.log(`📖 Loading ${inJson.questions.length} questions from ${file}`);
  console.log(`   Dataset: ${inJson.dataset}`);
  console.log(`   Qualification: ${qualificationCode}`);
  console.log(`   ExamKey: ${examKey}`);

  // ---- 軽い検証 ----
  const ids = new Set<string>();
  const qText = new Set<string>();
  const answerCount: Record<'A'|'B'|'C'|'D', number> = {A:0,B:0,C:0,D:0};

  for (const q of inJson.questions) {
    if (ids.has(q.id)) throw new Error(`id重複: ${q.id}`);
    ids.add(q.id);

    if (qText.has(q.question)) throw new Error(`問題文が重複: ${q.id}`);
    qText.add(q.question);

    // choicesキー完全性
    const keys = Object.keys(q.choices).sort().join(',');
    if (keys !== 'A,B,C,D') throw new Error(`choicesキー不正: ${q.id} -> ${keys}`);

    // 解答カウント
    answerCount[q.answer]++;
  }

  console.log(`✅ Validation passed`);
  console.log(`   Answer distribution: A=${answerCount.A}, B=${answerCount.B}, C=${answerCount.C}, D=${answerCount.D}`);

  // ---- Qualification と Subject の upsert ----
  // Qualification を取得または作成
  let qualification = await prisma.qualification.findUnique({
    where: { code: qualificationCode }
  });

  if (!qualification) {
    // 新規作成（名前は config から取得すべきだが、ここでは簡易的に）
    qualification = await prisma.qualification.create({
      data: {
        code: qualificationCode,
        name: qualificationCode === 'otsu4' ? '危険物 乙4' : qualificationCode,
      }
    });
    console.log(`✨ Created qualification: ${qualification.name} (${qualification.code})`);
  }

  // Subject を upsert
  const subjectMap = new Map<string, string>(); // subjectName -> subjectId
  for (const subjectName of inJson.subjects) {
    let subject = await prisma.subject.findUnique({
      where: {
        qualificationId_key: {
          qualificationId: qualification.id,
          key: subjectName
        }
      }
    });

    if (!subject) {
      subject = await prisma.subject.create({
        data: {
          qualificationId: qualification.id,
          key: subjectName,
          name: subjectName,
        }
      });
      console.log(`   Created subject: ${subject.name}`);
    }

    subjectMap.set(subjectName, subject.id);
  }

  // ---- Upsert Questions ----
  let imported = 0;
  let updated = 0;

  for (const q of inJson.questions) {
    const subjectId = subjectMap.get(q.subject);
    if (!subjectId) {
      console.warn(`⚠️  Subject not found for question ${q.id}: ${q.subject}`);
      continue;
    }

    const difficulty = DIFF_MAP[q.difficulty] ?? 1;
    const subjectCode = SUBJECT_NAME_TO_CODE[q.subject];

    if (!subjectCode) {
      console.warn(`⚠️  No subject code mapping for: ${q.subject} (question ${q.id})`);
    }

    // slug を id として使用（既存スキーマでは slug が unique）
    const existing = await prisma.question.findUnique({
      where: { slug: q.id }
    });

    if (existing) {
      // Update
      await prisma.question.update({
        where: { slug: q.id },
        data: {
          qualificationCode,
          dataset: inJson.dataset,
          stem: q.question,
          explanation: q.explanation,
          difficulty,
          examKey,
          lang: 'ja',
          isActive: true,
          examSlug: qualificationCode,
          subjectCode: subjectCode ?? null,
          updatedAt: new Date(),
        }
      });

      // Update choices
      await prisma.choice.deleteMany({
        where: { questionId: existing.id }
      });

      for (const [label, text] of Object.entries(q.choices)) {
        await prisma.choice.create({
          data: {
            questionId: existing.id,
            label,
            text,
            isCorrect: label === q.answer,
          }
        });
      }

      updated++;
    } else {
      // Create
      const newQ = await prisma.question.create({
        data: {
          qualificationId: qualification.id,
          subjectId,
          slug: q.id,
          stem: q.question,
          explanation: q.explanation,
          difficulty,
          status: 'active',
          qualificationCode,
          dataset: inJson.dataset,
          examKey,
          lang: 'ja',
          isActive: true,
          examSlug: qualificationCode,
          subjectCode: subjectCode ?? null,
        }
      });

      for (const [label, text] of Object.entries(q.choices)) {
        await prisma.choice.create({
          data: {
            questionId: newQ.id,
            label,
            text,
            isCorrect: label === q.answer,
          }
        });
      }

      imported++;
    }
  }

  console.log(`\n🎉 Import complete!`);
  console.log(`   Imported: ${imported} new questions`);
  console.log(`   Updated: ${updated} existing questions`);
  console.log(`   Total: ${imported + updated} questions for ${qualificationCode} (${inJson.dataset})`);
}

main().catch(e => {
  console.error('❌ Import failed:', e);
  process.exit(1);
}).finally(() => prisma.$disconnect());
