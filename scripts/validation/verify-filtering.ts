import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Verifying question filtering with new code-based system\n');

  // Test 1: Count all otsu4 questions
  const totalOtsu4 = await prisma.question.count({
    where: { examSlug: 'otsu4' },
  });
  console.log(`📊 Total Otsu4 questions (examSlug='otsu4'): ${totalOtsu4}`);

  // Test 2: Count by subject
  const subjects = ['law', 'physchem', 'property_fire'];
  for (const subject of subjects) {
    const count = await prisma.question.count({
      where: {
        examSlug: 'otsu4',
        subjectCode: subject,
      },
    });
    console.log(`   - ${subject}: ${count} questions`);
  }

  // Test 3: Count active questions
  const activeCount = await prisma.question.count({
    where: {
      examSlug: 'otsu4',
      isActive: true,
    },
  });
  console.log(`\n✅ Active questions (isActive=true): ${activeCount}`);

  // Test 4: Sample query (what drill API would do)
  const drillSample = await prisma.question.findMany({
    where: {
      examSlug: 'otsu4',
      subjectCode: 'law',
      isActive: true,
    },
    take: 5,
    select: {
      slug: true,
      subjectCode: true,
      examSlug: true,
      isActive: true,
    },
  });

  console.log(`\n📝 Sample drill query (examSlug='otsu4', subjectCode='law', isActive=true):`);
  console.log(`   Found ${drillSample.length} questions`);
  if (drillSample.length > 0) {
    console.log(`   First question: ${drillSample[0].slug}`);
    console.log(`   ✅ All fields present: examSlug, subjectCode, isActive`);
  } else {
    console.log(`   ⚠️  No questions found! This is the problem.`);
  }

  // Test 5: Check if there are questions with null subjectCode
  const nullSubjectCount = await prisma.question.count({
    where: {
      examSlug: 'otsu4',
      subjectCode: null,
    },
  });
  if (nullSubjectCount > 0) {
    console.log(`\n⚠️  Warning: ${nullSubjectCount} questions have null subjectCode`);
  }

  // Test 6: Compare old vs new query
  console.log(`\n🔄 Comparison check:`);
  const oldStyleCount = await prisma.question.count({
    where: {
      qualificationCode: 'otsu4',
    },
  });
  const newStyleCount = await prisma.question.count({
    where: {
      examSlug: 'otsu4',
      isActive: true,
    },
  });
  console.log(`   Old style (qualificationCode): ${oldStyleCount}`);
  console.log(`   New style (examSlug + isActive): ${newStyleCount}`);
  console.log(`   Match: ${oldStyleCount === newStyleCount ? '✅' : '⚠️'}`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
