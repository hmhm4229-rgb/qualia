import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Checking question status field\n');

  // Group by status
  const byStatus = await prisma.question.groupBy({
    by: ['status'],
    where: { examSlug: 'otsu4' },
    _count: { _all: true },
  });

  console.log('📊 Otsu4 questions by status:');
  for (const group of byStatus) {
    console.log(`   status: "${group.status}" → ${group._count._all} questions`);
  }

  // Check how many match the API query
  const apiQuery = await prisma.question.count({
    where: {
      examSlug: 'otsu4',
      subjectCode: 'law',
      isActive: true,
      status: 'approved',
    },
  });

  console.log(`\n🧪 API query result (examSlug='otsu4', subjectCode='law', isActive=true, status='approved'):`);
  console.log(`   → ${apiQuery} questions`);

  if (apiQuery === 0) {
    console.log('\n⚠️  PROBLEM: No questions match API query!');
    console.log('   Likely cause: status is not "approved"');

    // Check what status they have
    const lawQuestions = await prisma.question.findMany({
      where: {
        examSlug: 'otsu4',
        subjectCode: 'law',
        isActive: true,
      },
      select: {
        slug: true,
        status: true,
      },
      take: 5,
    });

    console.log('\n   Sample law questions (without status filter):');
    for (const q of lawQuestions) {
      console.log(`     ${q.slug}: status="${q.status}"`);
    }
  } else {
    console.log('\n✅ API query is working correctly!');
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
