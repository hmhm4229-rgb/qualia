import { PrismaClient } from '@prisma/client';
import { SUBJECT_NAME_TO_CODE } from '../src/constants/exams';

const prisma = new PrismaClient();

async function main() {
  console.log('🔧 Mapping existing subjects to code-based subjectCode...\n');

  // Get all existing subjects
  const subjects = await prisma.subject.findMany({
    select: { id: true, key: true, name: true },
  });

  console.log(`📊 Found ${subjects.length} subjects in database:`);
  for (const subject of subjects) {
    console.log(`   - ${subject.name} (key: ${subject.key})`);
  }

  // Get all questions with their subject names
  const questions = await prisma.question.findMany({
    where: { qualificationCode: 'otsu4' },
    include: { subject: true },
  });

  console.log(`\n📖 Found ${questions.length} Otsu4 questions to map\n`);

  let mapped = 0;
  let skipped = 0;

  for (const q of questions) {
    const subjectName = q.subject.name;
    const subjectCode = SUBJECT_NAME_TO_CODE[subjectName];

    if (!subjectCode) {
      console.log(`⚠️  No mapping for subject: "${subjectName}" (question ${q.slug})`);
      skipped++;
      continue;
    }

    // Update question with examSlug and subjectCode
    await prisma.question.update({
      where: { id: q.id },
      data: {
        examSlug: 'otsu4',
        subjectCode: subjectCode,
      },
    });

    mapped++;
  }

  console.log(`\n✅ Mapping complete!`);
  console.log(`   Mapped: ${mapped} questions`);
  console.log(`   Skipped: ${skipped} questions`);

  // Verify the mapping
  const verification = await prisma.question.groupBy({
    by: ['examSlug', 'subjectCode'],
    where: { qualificationCode: 'otsu4' },
    _count: true,
  });

  console.log(`\n📈 Current state after mapping:`);
  for (const stat of verification) {
    console.log(
      `   examSlug: ${stat.examSlug}, subjectCode: ${stat.subjectCode ?? '(null)'} → ${stat._count} questions`
    );
  }
}

main()
  .catch((e) => {
    console.error('❌ Mapping failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
