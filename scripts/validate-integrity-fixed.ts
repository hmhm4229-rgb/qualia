import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 問題の整合性チェック開始\n');

  const questions = await prisma.question.findMany({
    where: { examKey: 'hazmat_o4' },
    include: {
      choices: true
    },
    orderBy: { slug: 'asc' }
  });

  console.log(`📊 総問題数: ${questions.length}問\n`);

  const stats = {
    subjects: {} as Record<string, number>,
    difficulties: {} as Record<string, number>,
    answers: { A: 0, B: 0, C: 0, D: 0 } as Record<string, number>,
    issues: {
      missingStem: [] as string[],
      badChoiceCount: [] as string[],
      noCorrectAnswer: [] as string[],
      missingExp: [] as string[]
    }
  };

  for (const q of questions) {
    if (!q.stem || !q.stem.trim()) {
      stats.issues.missingStem.push(q.slug);
    }

    if (q.choices.length !== 4) {
      stats.issues.badChoiceCount.push(q.slug);
    }

    const correctChoice = q.choices.find(c => c.isCorrect);
    if (!correctChoice) {
      stats.issues.noCorrectAnswer.push(q.slug);
    } else {
      const label = correctChoice.label;
      if (['A', 'B', 'C', 'D'].includes(label)) {
        stats.answers[label]++;
      }
    }

    if (!q.explanation || !q.explanation.trim()) {
      stats.issues.missingExp.push(q.slug);
    }

    const subj = q.subjectCode || 'null';
    stats.subjects[subj] = (stats.subjects[subj] || 0) + 1;

    const diff = q.difficulty?.toString() || 'null';
    stats.difficulties[diff] = (stats.difficulties[diff] || 0) + 1;
  }

  console.log('【科目別分布】');
  for (const [subject, count] of Object.entries(stats.subjects).sort()) {
    console.log(`  ${subject}: ${count}問`);
  }

  console.log('\n【難易度別分布】');
  for (const [diff, count] of Object.entries(stats.difficulties).sort()) {
    console.log(`  ${diff}: ${count}問`);
  }

  console.log('\n【正解分布】');
  const pctA = (stats.answers.A / questions.length * 100).toFixed(1);
  const pctB = (stats.answers.B / questions.length * 100).toFixed(1);
  const pctC = (stats.answers.C / questions.length * 100).toFixed(1);
  const pctD = (stats.answers.D / questions.length * 100).toFixed(1);
  console.log(`  A: ${stats.answers.A}問 (${pctA}%)`);
  console.log(`  B: ${stats.answers.B}問 (${pctB}%)`);
  console.log(`  C: ${stats.answers.C}問 (${pctC}%)`);
  console.log(`  D: ${stats.answers.D}問 (${pctD}%)`);

  const totalIssues = stats.issues.missingStem.length + stats.issues.badChoiceCount.length + 
                      stats.issues.noCorrectAnswer.length + stats.issues.missingExp.length;

  if (totalIssues === 0) {
    console.log('\n✅ 整合性チェック完了: 問題なし');
  } else {
    console.log(`\n⚠️  ${totalIssues}件の問題を検出:`);
    if (stats.issues.missingStem.length) console.log(`  - 問題文が空: ${stats.issues.missingStem.length}問`);
    if (stats.issues.badChoiceCount.length) console.log(`  - 選択肢数異常: ${stats.issues.badChoiceCount.length}問`);
    if (stats.issues.noCorrectAnswer.length) console.log(`  - 正解なし: ${stats.issues.noCorrectAnswer.length}問`);
    if (stats.issues.missingExp.length) console.log(`  - 解説が空: ${stats.issues.missingExp.length}問`);
  }

  console.log('\n📝 サンプル問題(最初の3問):');
  for (const q of questions.slice(0, 3)) {
    console.log(`\n【${q.slug}】 科目:${q.subjectCode} 難易度:${q.difficulty}`);
    console.log(`問題: ${q.stem.substring(0, 60)}...`);
    const correctChoice = q.choices.find(c => c.isCorrect);
    const choiceText = correctChoice?.content ? correctChoice.content.substring(0, 20) : 'N/A';
    console.log(`正解: ${correctChoice?.label} "${choiceText}..."`);
    const expText = q.explanation ? q.explanation.substring(0, 40) : 'N/A';
    console.log(`解説: ${expText}...`);
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
