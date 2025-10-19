import { PrismaClient } from '@prisma/client';
import { readFileSync } from 'fs';

const prisma = new PrismaClient();

// Subject mapping from Japanese to code
const subjectMap: Record<string, string> = {
  '法令': 'law',
  '物理・化学': 'physchem',
  '性質・消火': 'property_fire',
};

// Difficulty mapping from Japanese to number
const difficultyMap: Record<string, number> = {
  '初級': 1,
  '中級': 2,
  '上級': 3,
};

type QuestionData = {
  id: string;
  subject: string;
  difficulty: string;
  question: string;
  choices: Record<string, string>;
  answer: string;
  explanation: string;
};

type ImportData = {
  dataset: string;
  updated_at: string;
  subjects: string[];
  difficulties: string[];
  questions: QuestionData[];
};

async function main() {
  const args = process.argv.slice(2);
  if (args.length < 2) {
    console.error('Usage: tsx scripts/import_questions.ts <json-file> <exam-slug>');
    console.error('Example: tsx scripts/import_questions.ts data/questions.otsu4.v1.json otsu4');
    process.exit(1);
  }

  const [jsonFile, examSlug] = args;

  console.log(`Loading questions from ${jsonFile}...`);
  const rawData = readFileSync(jsonFile, 'utf-8');
  const data: ImportData = JSON.parse(rawData);

  console.log(`Dataset: ${data.dataset}`);
  console.log(`Questions: ${data.questions.length}`);

  // Get or create qualification
  const qualification = await prisma.qualification.upsert({
    where: { code: examSlug },
    update: {},
    create: { code: examSlug, name: examSlug === 'otsu4' ? '危険物取扱者 乙4' : examSlug },
  });

  console.log(`Qualification: ${qualification.name} (${qualification.code})`);

  // Get or create subjects
  const subjects = await Promise.all([
    prisma.subject.upsert({
      where: { qualificationId_key: { qualificationId: qualification.id, key: 'law' } },
      update: {},
      create: { qualificationId: qualification.id, key: 'law', name: '法令', weight: 15 },
    }),
    prisma.subject.upsert({
      where: { qualificationId_key: { qualificationId: qualification.id, key: 'physchem' } },
      update: {},
      create: { qualificationId: qualification.id, key: 'physchem', name: '物理・化学', weight: 10 },
    }),
    prisma.subject.upsert({
      where: { qualificationId_key: { qualificationId: qualification.id, key: 'property_fire' } },
      update: {},
      create: { qualificationId: qualification.id, key: 'property_fire', name: '性質・消火', weight: 10 },
    }),
  ]);

  const subjectIdMap: Record<string, string> = {
    law: subjects[0].id,
    physchem: subjects[1].id,
    property_fire: subjects[2].id,
  };

  console.log(`Subjects created/verified: ${subjects.length}`);

  let imported = 0;
  let updated = 0;
  let errors = 0;

  for (const q of data.questions) {
    try {
      const subjectCode = subjectMap[q.subject];
      if (!subjectCode) {
        console.error(`Unknown subject: ${q.subject} for question ${q.id}`);
        errors++;
        continue;
      }

      const subjectId = subjectIdMap[subjectCode];
      const difficulty = difficultyMap[q.difficulty] || 1;

      // Create slug from id (lowercase)
      const slug = q.id.toLowerCase();

      // Check if question already exists
      const existing = await prisma.question.findUnique({
        where: { slug },
        include: { choices: true },
      });

      if (existing) {
        // Update existing question
        await prisma.question.update({
          where: { slug },
          data: {
            stem: q.question,
            explanation: q.explanation,
            difficulty,
            subjectId,
            qualificationId: qualification.id,
            examSlug,
            subjectCode,
            isActive: true,
            dataset: data.dataset,
          },
        });

        // Delete old choices
        await prisma.choice.deleteMany({
          where: { questionId: existing.id },
        });

        // Create new choices
        for (const [label, text] of Object.entries(q.choices)) {
          await prisma.choice.create({
            data: {
              questionId: existing.id,
              label,
              text,
              isCorrect: label === q.answer,
            },
          });
        }

        updated++;
      } else {
        // Create new question
        const newQuestion = await prisma.question.create({
          data: {
            slug,
            stem: q.question,
            explanation: q.explanation,
            difficulty,
            subjectId,
            qualificationId: qualification.id,
            examSlug,
            subjectCode,
            isActive: true,
            dataset: data.dataset,
          },
        });

        // Create choices
        for (const [label, text] of Object.entries(q.choices)) {
          await prisma.choice.create({
            data: {
              questionId: newQuestion.id,
              label,
              text,
              isCorrect: label === q.answer,
            },
          });
        }

        imported++;
      }

      if ((imported + updated) % 50 === 0) {
        console.log(`Progress: ${imported + updated} / ${data.questions.length}`);
      }
    } catch (error) {
      console.error(`Error importing question ${q.id}:`, error);
      errors++;
    }
  }

  console.log('\n=== Import Complete ===');
  console.log(`Imported: ${imported}`);
  console.log(`Updated: ${updated}`);
  console.log(`Errors: ${errors}`);
  console.log(`Total: ${data.questions.length}`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
