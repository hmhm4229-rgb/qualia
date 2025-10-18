import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 問題の整合性チェック開始\n');

  const questions = await prisma.question.findMany({
    where: { examKey: 'hazmat_o4' },
    orderBy: { slug: 'asc' }
  });

  console.log(`📊 総問題数: ${questions.length}問\n`);

  const stats = {
    subjects: {} as Record<string, number>,
    difficulties: {} as Record<string, number>,
    answers: { A: 0, B: 0, C: 0, D: 0 } as Record<string, number>,
    issues: {
      missingQ: [] as string[],
      badChoices: [] as string[],
      badAnswer: [] as string[],
      missingExp: [] as string[]
    }
  };

  for (const q of questions) {
    if (!q.question || !q.question.trim()) {
      stats.issues.missingQ.push(q.slug);
    }

    const choices = q.choices as any;
    if (!choices || Object.keys(choices).sort().join(',') !== 'A,B,C,D') {
      stats.issues.badChoices.push(q.slug);
    }

    if (!['A', 'B', 'C', 'D'].includes(q.correctAnswer)) {
      stats.issues.badAnswer.push(q.slug);
    } else {
      stats.answers[q.correctAnswer]++;
    }

    if (!q.explanation || !q.explanation.trim()) {
      stats.issues.missingExp.push(q.slug);
    }

    const subj = q.subjectCode || 'null';
    stats.subjects[subj] = (stats.subjects[subj] || 0) + 1;

    const diff = q.difficulty || 'null';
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

  const totalIssues = stats.issues.missingQ.length + stats.issues.badChoices.length + 
                      stats.issues.badAnswer.length + stats.issues.missingExp.length;

  if (totalIssues === 0) {
    console.log('\n✅ 整合性チェック完了: 問題なし');
  } else {
    console.log(`\n⚠️ ${totalIssues}件の問題を検出:`);
    if (stats.issues.missingQ.length) console.log(`  - 問題文が空: ${stats.issues.missingQ.length}問`);
    if (stats.issues.badChoices.length) console.log(`  - 選択肢異常: ${stats.issues.badChoices.length}問`);
    if (stats.issues.badAnswer.length) console.log(`  - 正解異常: ${stats.issues.badAnswer.length}問`);
    if (stats.issues.missingExp.length) console.log(`  - 解説が空: ${stats.issues.missingExp.length}問`);
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
