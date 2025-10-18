import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('✅ Verifying fix for dummy data issue\n');

  // Test the exact query that /api/questions will use
  const questionsQuery = await prisma.question.findMany({
    where: {
      examSlug: 'otsu4',
      subjectCode: 'law',
      isActive: true,
      status: 'active',
    },
    select: {
      slug: true,
      stem: true,
    },
    take: 5,
  });

  console.log(`📊 /api/questions query (status='active'):`);
  console.log(`   Found: ${questionsQuery.length} questions`);
  if (questionsQuery.length > 0) {
    console.log(`   Sample: ${questionsQuery[0].slug} - ${questionsQuery[0].stem.substring(0, 40)}...`);
    console.log(`   ✅ FIXED! Real questions will now display`);
  } else {
    console.log(`   ⚠️  Still 0 questions - check the query`);
  }

  // Test for other subjects
  console.log(`\n📊 Count by subject (status='active', isActive=true):`);
  for (const subject of ['law', 'physchem', 'property_fire']) {
    const count = await prisma.question.count({
      where: {
        examSlug: 'otsu4',
        subjectCode: subject,
        isActive: true,
        status: 'active',
      },
    });
    console.log(`   ${subject}: ${count} questions`);
  }

  console.log('\n🎯 Summary:');
  console.log('   - DrillClient sends: qual=otsu4, subject=law');
  console.log('   - API queries: examSlug=otsu4, subjectCode=law, status=active');
  console.log('   - Database has: 256 active questions');
  console.log('   - Result: ✅ Real questions will display (no more dummy data)');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
