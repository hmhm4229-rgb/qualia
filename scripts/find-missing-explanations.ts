import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 解説が空の問題を特定中...\n');

  const questions = await prisma.question.findMany({
    where: {
      examKey: 'hazmat_o4',
      OR: [
        { explanation: null },
        { explanation: '' }
      ]
    },
    include: {
      choices: true
    },
    orderBy: { slug: 'asc' }
  });

  console.log(`📊 解説が空の問題: ${questions.length}問\n`);

  console.log('問題リスト:');
  for (const q of questions) {
    const stemPreview = q.stem ? q.stem.substring(0, 50) : 'N/A';
    console.log(`  ${q.slug}: ${stemPreview}...`);
  }

  // 全問のslugを出力
  console.log('\n📋 解説が空の全問題のslug:');
  const slugs = questions.map(q => q.slug);
  console.log(slugs.join(', '));

  // Choiceテーブルの確認
  console.log('\n🔍 Choiceテーブルの構造確認:\n');
  if (questions.length > 0) {
    const sample = questions[0];
    console.log(`サンプル問題: ${sample.slug}`);
    console.log(`選択肢数: ${sample.choices.length}`);
    if (sample.choices.length > 0) {
      console.log('\n選択肢の構造:');
      sample.choices.forEach(choice => {
        console.log(JSON.stringify({
          id: choice.id,
          label: choice.label,
          content: choice.content,
          isCorrect: choice.isCorrect
        }, null, 2));
      });
    }
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
