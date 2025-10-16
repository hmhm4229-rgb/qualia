import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Checking license/examSlug field status\n');

  // Check examSlug distribution
  const byExamSlug = await prisma.question.groupBy({
    by: ['examSlug'],
    _count: { _all: true },
  });

  console.log('📊 Distribution by examSlug:');
  for (const group of byExamSlug) {
    console.log(`   ${group.examSlug}: ${group._count._all} questions`);
  }

  // Check if questions have null examSlug
  const nullExamSlug = await prisma.question.count({
    where: { examSlug: null },
  });
  console.log(`\n⚠️  Questions with null examSlug: ${nullExamSlug}`);

  // Sample query that drill API would use
  console.log('\n🧪 Testing drill API query pattern:');
  const testQuery = await prisma.question.findMany({
    where: {
      examSlug: 'otsu4',
      subjectCode: 'law',
      isActive: true,
    },
    take: 3,
    select: {
      slug: true,
      examSlug: true,
      subjectCode: true,
    },
  });

  console.log(`   Query: examSlug='otsu4', subjectCode='law', isActive=true`);
  console.log(`   Result: ${testQuery.length} questions`);
  if (testQuery.length > 0) {
    console.log(`   Sample: ${testQuery[0].slug}`);
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
