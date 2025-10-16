import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const DATASET = 'qualia-otsu4.v1';
  const EXAM_KEY = 'hazmat_o4';
  const LANG = 'ja';

  console.log(`🔧 Patching Otsu4 questions with examKey, lang, isActive...`);
  console.log(`   Dataset: ${DATASET}`);
  console.log(`   ExamKey: ${EXAM_KEY}`);
  console.log(`   Language: ${LANG}`);

  // まず現在の状態を確認
  const beforeCount = await prisma.question.count({
    where: {
      dataset: DATASET,
      OR: [{ examKey: null }, { examKey: '' }],
    },
  });

  console.log(`\n📊 Found ${beforeCount} questions without examKey`);

  // Patch実行
  const updated = await prisma.question.updateMany({
    where: {
      OR: [{ examKey: null }, { examKey: '' }],
      dataset: DATASET,
    },
    data: {
      examKey: EXAM_KEY,
      lang: LANG,
      isActive: true,
    },
  });

  console.log(`\n✅ Patch complete!`);
  console.log(`   Updated: ${updated.count} questions`);

  // Patch後の確認
  const afterStats = await prisma.question.groupBy({
    by: ['examKey', 'lang', 'isActive'],
    where: { dataset: DATASET },
    _count: true,
  });

  console.log(`\n📈 Current state after patch:`);
  for (const stat of afterStats) {
    console.log(
      `   examKey: ${stat.examKey || '(null)'}, lang: ${stat.lang}, isActive: ${stat.isActive} → ${stat._count} questions`
    );
  }
}

main()
  .catch((e) => {
    console.error('❌ Patch failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
