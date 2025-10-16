import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function validateAllQuestions() {
  console.log('🔍 全問題の整合性チェック開始\n');

  const questions = await prisma.question.findMany({
    where: {
      examKey: 'hazmat_o4'
    },
    orderBy: {
      slug: 'asc'
    }
  });

  console.log(`📊 総問題数: ${questions.length}問\n`);

  const issues: string[] = [];
  const stats = {
    subjects: {} as Record<string, number>,
    difficulties: {} as Record<string, number>,
    answers: { A: 0, B: 0, C: 0, D: 0 } as Record<string, number>,
    missingFields: [] as string[],
    invalidChoices: [] as string[],
    invalidAnswers: [] as string[],
    missingExplanations: [] as string[]
  };

  for (const q of questions) {
    // 1. 必須フィールドチェック
    if (!q.question || q.question.trim() === '') {
      issues.push(`${q.slug}: 問題文が空`);
      stats.missingFields.push(q.slug);
    }

    // 2. 選択肢チェック
    const choices = q.choices as Record<string, string>;
    if (!choices) {
      issues.push(`${q.slug}: 選択肢がnull`);
      stats.invalidChoices.push(q.slug);
    } else {
      const keys = Object.keys(choices).sort();
      if (JSON.stringify(keys) !== '["A","B","C","D"]') {
        issues.push(`${q.slug}: 選択肢キー異常 ${keys.join(',')}`);
        stats.invalidChoices.push(q.slug);
      }
      // 空の選択肢チェック
      for (const [key, value] of Object.entries(choices)) {
        if (!value || value.trim() === '') {
          issues.push(`${q.slug}: 選択肢${key}が空`);
        }
      }
    }

    // 3. 正解チェック
    if (!q.correctAnswer || !['A', 'B', 'C', 'D'].includes(q.correctAnswer)) {
      issues.push(`${q.slug}: 正解が異常 "${q.correctAnswer}"`);
      stats.invalidAnswers.push(q.slug);
    } else {
      stats.answers[q.correctAnswer]++;
    }

    // 4. 解説チェック
    if (!q.explanation || q.explanation.trim() === '') {
      issues.push(`${q.slug}: 解説が空`);
      stats.missingExplanations.push(q.slug);
    }

    // 5. 科目・難易度の統計
    if (q.subjectCode) {
      stats.subjects[q.subjectCode] = (stats.subjects[q.subjectCode] || 0) + 1;
    } else {
      stats.subjects['null'] = (stats.subjects['null'] || 0) + 1;
    }

    if (q.difficulty) {
      stats.difficulties[q.difficulty] = (stats.difficulties[q.difficulty] || 0) + 1;
    } else {
      stats.difficulties['null'] = (stats.difficulties['null'] || 0) + 1;
    }
  }

  // 結果表示
  console.log('📈 統計情報\n');
  
  console.log('【科目別分布】');
  for (const [subject, count] of Object.entries(stats.subjects).sort()) {
    console.log(`  ${subject}: ${count}問`);
  }
  
  console.log('\n【難易度別分布】');
  for (const [diff, count] of Object.entries(stats.difficulties).sort()) {
    console.log(`  ${diff}: ${count}問`);
  }
  
  console.log('\n【正解分布】');
  console.log(`  A: ${stats.answers.A}問 (${(stats.answers.A / questions.length * 100).toFixed(1)}%)`);
  console.log(`  B: ${stats.answers.B}問 (${(stats.answers.B / questions.length * 100).toFixed(1)}%)`);
  console.log(`  C: ${stats.answers.C}問 (${(stats.answers.C / questions.length * 100).toFixed(1)}%)`);
  console.log(`  D: ${stats.answers.D}問 (${(stats.answers.D / questions.length * 100).toFixed(1)}%)`);

  // 問題点の報告
  if (issues.length === 0) {
    console.log('\n✅ 整合性チェック完了: 問題なし');
  } else {
    console.log(`\n⚠️  ${issues.length}件の問題を検出\n`);
    
    if (stats.missingFields.length > 0) {
      console.log(`【問題文が空】 ${stats.missingFields.length}問`);
      stats.missingFields.slice(0, 5).forEach(slug => console.log(`  - ${slug}`));
      if (stats.missingFields.length > 5) console.log(`  ... 他${stats.missingFields.length - 5}問`);
    }
    
    if (stats.invalidChoices.length > 0) {
      console.log(`\n【選択肢異常】 ${stats.invalidChoices.length}問`);
      stats.invalidChoices.slice(0, 5).forEach(slug => console.log(`  - ${slug}`));
      if (stats.invalidChoices.length > 5) console.log(`  ... 他${stats.invalidChoices.length - 5}問`);
    }
    
    if (stats.invalidAnswers.length > 0) {
      console.log(`\n【正解異常】 ${stats.invalidAnswers.length}問`);
      stats.invalidAnswers.slice(0, 5).forEach(slug => console.log(`  - ${slug}`));
      if (stats.invalidAnswers.length > 5) console.log(`  ... 他${stats.invalidAnswers.length - 5}問`);
    }
    
    if (stats.missingExplanations.length > 0) {
      console.log(`\n【解説が空】 ${stats.missingExplanations.length}問`);
      stats.missingExplanations.slice(0, 5).forEach(slug => console.log(`  - ${slug}`));
      if (stats.missingExplanations.length > 5) console.log(`  ... 他${stats.missingExplanations.length - 5}問`);
    }
  }

  // サンプル問題表示
  console.log('\n📝 サンプル問題 (最初の3問)\n');
  for (const q of questions.slice(0, 3)) {
    console.log(`【${q.slug}】 科目:${q.subjectCode || 'null'} 難易度:${q.difficulty || 'null'}`);
    console.log(`問題: ${q.question.substring(0, 60)}...`);
    const choices = q.choices as Record<string, string>;
    if (choices) {
      console.log(`選択肢: A="${choices.A?.substring(0, 20)}..." 正解=${q.correctAnswer}`);
    }
    console.log(`解説: ${q.explanation?.substring(0, 40)}...`);
    console.log('');
  }

  await prisma.$disconnect();
}

validateAllQuestions().catch(console.error);
