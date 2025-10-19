// scripts/import_all_questions.ts
import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

interface Choice {
  label: string;
  text: string;
  isCorrect: boolean;
}

interface Question {
  slug: string;
  subject: string;
  question: string;
  choices: Choice[];
  explanation: string;
  difficulty?: number;
}

interface QuestionFile {
  dataset: string;
  exam: string;
  questions: Question[];
}

const subjectMap: Record<string, string> = {
  '法令': 'law',
  '物理・化学': 'physchem',
  '性質・消火': 'property_fire',
};

async function importFile(filePath: string, examSlug: string) {
  const data: QuestionFile = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  const qualification = await prisma.qualification.findUnique({
    where: { code: examSlug },
  });

  if (!qualification) {
    throw new Error(`Qualification ${examSlug} not found`);
  }

  let imported = 0;
  let skipped = 0;

  for (const q of data.questions) {
    const subjectCode = subjectMap[q.subject];
    if (!subjectCode) {
      console.warn(`Unknown subject: ${q.subject}, skipping ${q.slug}`);
      skipped++;
      continue;
    }

    const subject = await prisma.subject.findFirst({
      where: {
        qualificationId: qualification.id,
        code: subjectCode,
      },
    });

    if (!subject) {
      console.warn(`Subject ${subjectCode} not found for ${examSlug}, skipping ${q.slug}`);
      skipped++;
      continue;
    }

    // Check if question already exists
    const existing = await prisma.question.findFirst({
      where: {
        slug: q.slug,
        examSlug,
      },
    });

    if (existing) {
      console.log(`  ${q.slug} already exists, skipping`);
      skipped++;
      continue;
    }

    const difficulty = q.difficulty ?? 3;

    const newQuestion = await prisma.question.create({
      data: {
        slug: q.slug,
        stem: q.question,
        explanation: q.explanation,
        difficulty,
        subjectId: subject.id,
        qualificationId: qualification.id,
        examSlug,
        subjectCode,
        isActive: true,
        dataset: data.dataset || 'qualia-otsu4.v1',
        choices: {
          create: q.choices.map((c) => ({
            label: c.label,
            text: c.text,
            isCorrect: c.isCorrect,
          })),
        },
      },
    });

    imported++;
  }

  return { imported, skipped, total: data.questions.length };
}

async function main() {
  const dataDir = path.join(process.cwd(), 'data');
  const files = fs
    .readdirSync(dataDir)
    .filter((f) => f.startsWith('questions.otsu4') && f.endsWith('.json'))
    .sort();

  console.log(`Found ${files.length} question files`);
  console.log('');

  let totalImported = 0;
  let totalSkipped = 0;
  let totalQuestions = 0;

  for (const file of files) {
    const filePath = path.join(dataDir, file);
    console.log(`Importing ${file}...`);

    try {
      const result = await importFile(filePath, 'otsu4');
      totalImported += result.imported;
      totalSkipped += result.skipped;
      totalQuestions += result.total;
      console.log(`  ✓ Imported ${result.imported}, skipped ${result.skipped} (${result.total} total)`);
    } catch (error) {
      console.error(`  ✗ Error: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  console.log('');
  console.log('='.repeat(60));
  console.log(`Total: ${totalImported} imported, ${totalSkipped} skipped, ${totalQuestions} questions`);

  const dbCount = await prisma.question.count({ where: { isActive: true } });
  console.log(`Database now contains: ${dbCount} active questions`);

  await prisma.$disconnect();
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
