import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 実際の問題数を確認\n');

  // Total count
  const total = await prisma.question.count({
    where: { examSlug: 'otsu4' },
  });

  console.log(`📊 全体: ${total}問`);

  // By dataset
  console.log('\n📦 データセット別:');
  const byDataset = await prisma.question.groupBy({
    by: ['dataset'],
    where: { examSlug: 'otsu4' },
    _count: { _all: true },
  });

  for (const group of byDataset) {
    console.log(`   ${group.dataset || '(null)'}: ${group._count._all}問`);
  }

  // By slug pattern (to identify imported vs generated)
  console.log('\n🏷️  スラッグのパターン別:');

  const o4Questions = await prisma.question.count({
    where: {
      examSlug: 'otsu4',
      slug: { startsWith: 'O4-' },
    },
  });
  console.log(`   O4-xxx (インポートした問題): ${o4Questions}問`);

  const lawQuestions = await prisma.question.count({
    where: {
      examSlug: 'otsu4',
      slug: { startsWith: 'law-' },
    },
  });
  console.log(`   law-xxx: ${lawQuestions}問`);

  const physQuestions = await prisma.question.count({
    where: {
      examSlug: 'otsu4',
      slug: { startsWith: 'phys-' },
    },
  });
  console.log(`   phys-xxx: ${physQuestions}問`);

  const propQuestions = await prisma.question.count({
    where: {
      examSlug: 'otsu4',
      slug: { startsWith: 'prop-' },
    },
  });
  console.log(`   prop-xxx: ${propQuestions}問`);

  const wkQuestions = await prisma.question.count({
    where: {
      examSlug: 'otsu4',
      slug: { startsWith: 'wk-' },
    },
  });
  console.log(`   wk-xxx (弱点/テスト用): ${wkQuestions}問`);

  // Check for your imported questions
  console.log('\n✅ あなたがインポートした問題:');
  const imported = await prisma.question.findMany({
    where: {
      examSlug: 'otsu4',
      slug: { startsWith: 'O4-' },
    },
    select: { slug: true, subjectCode: true },
    orderBy: { slug: 'asc' },
  });

  if (imported.length > 0) {
    console.log(`   合計: ${imported.length}問`);
    console.log(`   範囲: ${imported[0].slug} 〜 ${imported[imported.length - 1].slug}`);

    const bySubject = imported.reduce((acc, q) => {
      const subject = q.subjectCode || 'unknown';
      acc[subject] = (acc[subject] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    console.log(`   科目別:`);
    for (const [subject, count] of Object.entries(bySubject)) {
      console.log(`     ${subject}: ${count}問`);
    }
  } else {
    console.log('   ⚠️  O4-xxxの問題が見つかりません');
  }

  console.log('\n💡 その他の問題は開発/テスト用に自動生成されたものと思われます');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
