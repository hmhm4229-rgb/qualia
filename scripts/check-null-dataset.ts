import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const nullDataset = await prisma.question.findMany({
    where: {
      examSlug: 'otsu4',
      dataset: null,
    },
    select: {
      slug: true,
      subjectCode: true,
      status: true,
    },
    orderBy: { slug: 'asc' },
    take: 20,
  });

  console.log('📋 dataset=nullの問題（最初の20件）:\n');
  for (const q of nullDataset) {
    console.log(`   ${q.slug} | ${q.subjectCode} | ${q.status}`);
  }

  console.log(`\n... 合計 173問`);

  // Group by slug pattern
  const allNull = await prisma.question.findMany({
    where: {
      examSlug: 'otsu4',
      dataset: null,
    },
    select: { slug: true },
  });

  const patterns: Record<string, number> = {};
  for (const q of allNull) {
    const prefix = q.slug.split('-')[0];
    patterns[prefix] = (patterns[prefix] || 0) + 1;
  }

  console.log('\n📊 スラッグの先頭パターン:');
  for (const [prefix, count] of Object.entries(patterns)) {
    console.log(`   ${prefix}-xxx: ${count}問`);
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
