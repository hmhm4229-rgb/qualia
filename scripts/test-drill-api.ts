import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🧪 Testing drill API query with code-based subjects\n');

  // Test 1: Query with examSlug and subjectCode (what API will do)
  const testSubjects = ['law', 'physchem', 'property_fire'];

  for (const subjectCode of testSubjects) {
    const count = await prisma.question.count({
      where: {
        examSlug: 'otsu4',
        subjectCode: subjectCode,
        isActive: true,
      },
    });

    console.log(`✅ examSlug='otsu4', subjectCode='${subjectCode}', isActive=true`);
    console.log(`   → ${count} questions found`);

    if (count > 0) {
      // Get a sample question
      const sample = await prisma.question.findFirst({
        where: {
          examSlug: 'otsu4',
          subjectCode: subjectCode,
          isActive: true,
        },
        select: {
          slug: true,
          stem: true,
        },
      });
      console.log(`   Sample: ${sample?.slug} - ${sample?.stem.substring(0, 40)}...`);
    }
    console.log();
  }

  // Test 2: Verify drill next API query pattern
  console.log('🔍 Testing drill next API query pattern:\n');

  const drillQuery = await prisma.question.findMany({
    where: {
      examSlug: 'otsu4',
      subjectCode: 'law',
      isActive: true,
    },
    take: 5,
    select: {
      id: true,
      slug: true,
      stem: true,
      difficulty: true,
      choices: {
        select: {
          id: true,
          label: true,
          text: true,
          isCorrect: true,
        },
      },
    },
    orderBy: { updatedAt: 'desc' },
  });

  console.log(`✅ Drill API query returned ${drillQuery.length} questions`);
  if (drillQuery.length > 0) {
    console.log(`   First question: ${drillQuery[0].slug}`);
    console.log(`   Has ${drillQuery[0].choices.length} choices`);
    console.log(`   ✅ Ready for drill page!`);
  } else {
    console.log(`   ⚠️  No questions returned - something is wrong!`);
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
