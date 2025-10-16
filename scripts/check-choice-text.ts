import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Choice.textフィールドの確認...\n');

  const sampleQuestions = await prisma.question.findMany({
    where: { examKey: 'hazmat_o4' },
    include: { choices: true },
    take: 5,
    orderBy: { slug: 'asc' }
  });

  for (const q of sampleQuestions) {
    console.log(`【${q.slug}】`);
    console.log(`問題: ${q.stem.substring(0, 40)}...`);
    console.log('選択肢:');
    for (const choice of q.choices.sort((a, b) => a.label.localeCompare(b.label))) {
      const textPreview = choice.text ? choice.text.substring(0, 50) : 'NULL';
      console.log(`  ${choice.label}: ${textPreview}${choice.text && choice.text.length > 50 ? '...' : ''} ${choice.isCorrect ? '✓' : ''}`);
    }
    console.log('');
  }

  // NULL チェック
  const nullCount = await prisma.choice.count({
    where: {
      OR: [
        { text: null },
        { text: '' }
      ]
    }
  });

  console.log(`\n📊 text が NULL または空: ${nullCount}個の選択肢`);

  if (nullCount === 0) {
    console.log('✅ すべての選択肢にtextが設定されています');
  } else {
    console.log('⚠️  一部の選択肢にtextが設定されていません');
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
