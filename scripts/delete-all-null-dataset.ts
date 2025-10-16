import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🗑️  dataset=nullの問題を全て削除します\n');

  // Get IDs
  const nullDataset = await prisma.question.findMany({
    where: {
      examSlug: 'otsu4',
      dataset: null,
    },
    select: { id: true },
  });

  const ids = nullDataset.map(q => q.id);
  console.log(`削除対象: ${ids.length}問`);

  if (!process.argv.includes('--confirm')) {
    console.log('\n確認するには: npx tsx scripts/delete-all-null-dataset.ts --confirm');
    return;
  }

  console.log('\n関連データを削除中...');

  const deletedChoices = await prisma.choice.deleteMany({
    where: { questionId: { in: ids } },
  });
  console.log(`  - Choices: ${deletedChoices.count}件`);

  const deletedAnswers = await prisma.drillAnswer.deleteMany({
    where: { questionId: { in: ids } },
  });
  console.log(`  - DrillAnswers: ${deletedAnswers.count}件`);

  const deletedSrs = await prisma.srsState.deleteMany({
    where: { questionId: { in: ids } },
  });
  console.log(`  - SrsStates: ${deletedSrs.count}件`);

  const deletedDrafts = await prisma.explanationDraft.deleteMany({
    where: { questionId: { in: ids } },
  });
  console.log(`  - ExplanationDrafts: ${deletedDrafts.count}件`);

  console.log('\n問題を削除中...');
  const deleted = await prisma.question.deleteMany({
    where: { id: { in: ids } },
  });
  console.log(`✅ ${deleted.count}問を削除しました`);

  // Verify
  const remaining = await prisma.question.count({
    where: { examSlug: 'otsu4' },
  });

  console.log(`\n📊 残った問題: ${remaining}問（インポートしたO4-xxxのみ）`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
