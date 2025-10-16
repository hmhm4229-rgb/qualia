import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🧹 テスト用問題のクリーンアップ\n');

  // Show what will be deleted
  console.log('削除対象の問題:');

  const wkCount = await prisma.question.count({
    where: {
      examSlug: 'otsu4',
      slug: { startsWith: 'wk-' },
    },
  });
  console.log(`   wk-xxx (弱点テスト用): ${wkCount}問`);

  const lawCount = await prisma.question.count({
    where: {
      examSlug: 'otsu4',
      slug: { startsWith: 'law-' },
    },
  });
  console.log(`   law-xxx: ${lawCount}問`);

  const physCount = await prisma.question.count({
    where: {
      examSlug: 'otsu4',
      slug: { startsWith: 'phys-' },
    },
  });
  console.log(`   phys-xxx: ${physCount}問`);

  const propCount = await prisma.question.count({
    where: {
      examSlug: 'otsu4',
      slug: { startsWith: 'prop-' },
    },
  });
  console.log(`   prop-xxx: ${propCount}問`);

  const nullDataset = await prisma.question.count({
    where: {
      examSlug: 'otsu4',
      dataset: null,
    },
  });
  console.log(`   dataset=null: ${nullDataset}問`);

  const totalToDelete = wkCount + lawCount + physCount + propCount;
  console.log(`\n合計削除予定: ${totalToDelete}問`);

  console.log('\n残る問題:');
  const keepCount = await prisma.question.count({
    where: {
      examSlug: 'otsu4',
      slug: { startsWith: 'O4-' },
    },
  });
  console.log(`   O4-xxx (インポートした問題): ${keepCount}問`);

  console.log('\n削除を実行しますか？ (続行するには次のコマンドを実行してください)');
  console.log('   npx tsx scripts/cleanup-test-questions.ts --confirm');

  if (process.argv.includes('--confirm')) {
    console.log('\n🗑️  削除を実行中...');

    // Get IDs of test questions
    const testQuestions = await prisma.question.findMany({
      where: {
        examSlug: 'otsu4',
        OR: [
          { slug: { startsWith: 'wk-' } },
          { slug: { startsWith: 'law-' } },
          { slug: { startsWith: 'phys-' } },
          { slug: { startsWith: 'prop-' } },
        ],
      },
      select: { id: true },
    });

    const testQuestionIds = testQuestions.map(q => q.id);
    console.log(`削除対象の問題ID: ${testQuestionIds.length}件`);

    // Delete related data first
    console.log('関連データを削除中...');

    const deletedChoices = await prisma.choice.deleteMany({
      where: { questionId: { in: testQuestionIds } },
    });
    console.log(`  - Choices: ${deletedChoices.count}件`);

    const deletedAnswers = await prisma.drillAnswer.deleteMany({
      where: { questionId: { in: testQuestionIds } },
    });
    console.log(`  - DrillAnswers: ${deletedAnswers.count}件`);

    const deletedSrs = await prisma.srsState.deleteMany({
      where: { questionId: { in: testQuestionIds } },
    });
    console.log(`  - SrsStates: ${deletedSrs.count}件`);

    const deletedDrafts = await prisma.explanationDraft.deleteMany({
      where: { questionId: { in: testQuestionIds } },
    });
    console.log(`  - ExplanationDrafts: ${deletedDrafts.count}件`);

    // Now delete questions
    console.log('問題を削除中...');
    const deleted = await prisma.question.deleteMany({
      where: { id: { in: testQuestionIds } },
    });

    console.log(`✅ ${deleted.count}問を削除しました`);

    // Verify
    const remaining = await prisma.question.count({
      where: { examSlug: 'otsu4' },
    });

    console.log(`\n📊 残った問題: ${remaining}問`);

    const bySubject = await prisma.question.groupBy({
      by: ['subjectCode'],
      where: { examSlug: 'otsu4' },
      _count: { _all: true },
    });

    console.log('科目別:');
    for (const group of bySubject) {
      console.log(`   ${group.subjectCode || '(null)'}: ${group._count._all}問`);
    }
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
