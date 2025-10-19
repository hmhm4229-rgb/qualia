// validate_questions.mjs - 全問題の検証スクリプト
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function validateQuestions() {
  console.log('='.repeat(80));
  console.log('問題データベース 検証レポート');
  console.log('='.repeat(80));
  console.log('');

  // 1. 全体統計
  const total = await prisma.question.count({ where: { isActive: true } });
  const bySubject = await prisma.question.groupBy({
    by: ['subjectCode'],
    _count: { id: true },
    where: { isActive: true }
  });

  console.log('【基本統計】');
  console.log(`総問題数: ${total}問`);
  console.log('');
  console.log('科目別内訳:');
  bySubject.forEach(s => {
    const name = s.subjectCode === 'law' ? '法令' :
                 s.subjectCode === 'physchem' ? '物理・化学' :
                 s.subjectCode === 'property_fire' ? '性質・消火' : s.subjectCode;
    console.log(`  ${name}: ${s._count.id}問`);
  });
  console.log('');

  // 2. データ整合性チェック
  console.log('【データ整合性チェック】');

  // 選択肢がない問題
  const noChoices = await prisma.question.findMany({
    where: {
      isActive: true,
      choices: { none: {} }
    },
    select: { slug: true, stem: true }
  });

  if (noChoices.length > 0) {
    console.log(`✗ 選択肢がない問題: ${noChoices.length}問`);
    noChoices.slice(0, 5).forEach(q =>
      console.log(`  - ${q.slug}: ${q.stem.substring(0, 50)}...`)
    );
  } else {
    console.log('✓ すべての問題に選択肢あり');
  }

  // 正解がない問題
  const noCorrect = await prisma.question.findMany({
    where: {
      isActive: true,
      choices: {
        none: { isCorrect: true }
      }
    },
    select: { slug: true, stem: true },
    take: 10
  });

  if (noCorrect.length > 0) {
    console.log(`✗ 正解がない問題: ${noCorrect.length}問`);
    noCorrect.slice(0, 5).forEach(q =>
      console.log(`  - ${q.slug}: ${q.stem.substring(0, 50)}...`)
    );
  } else {
    console.log('✓ すべての問題に正解あり');
  }

  // 解説がない問題
  const noExplanation = await prisma.question.count({
    where: {
      isActive: true,
      OR: [
        { explanation: null },
        { explanation: '' }
      ]
    }
  });

  if (noExplanation > 0) {
    console.log(`⚠ 解説がない問題: ${noExplanation}問`);
  } else {
    console.log('✓ すべての問題に解説あり');
  }
  console.log('');

  // 3. UTF-8エンコーディング検証
  console.log('【UTF-8エンコーディング検証】');

  const corruptedPatterns = ['�', '\ufffd', '�E', 'ぁE', '、E'];
  const sampleQuestions = await prisma.question.findMany({
    where: { isActive: true },
    include: { choices: true },
    take: 100
  });

  let encodingIssues = 0;
  const issueExamples = [];

  for (const q of sampleQuestions) {
    const textToCheck = [
      q.stem,
      q.explanation || '',
      ...q.choices.map(c => c.text)
    ];

    for (const text of textToCheck) {
      for (const pattern of corruptedPatterns) {
        if (text.includes(pattern)) {
          encodingIssues++;
          if (issueExamples.length < 5) {
            issueExamples.push({
              slug: q.slug,
              pattern,
              text: text.substring(0, 100)
            });
          }
          break;
        }
      }
    }
  }

  if (encodingIssues > 0) {
    console.log(`✗ UTF-8エンコーディングエラー検出: ${encodingIssues}件`);
    issueExamples.forEach(ex =>
      console.log(`  - ${ex.slug}: パターン "${ex.pattern}" 検出`)
    );
    console.log(`  サンプル100問中 ${encodingIssues}件のエラー`);
  } else {
    console.log(`✓ サンプル100問のUTF-8エンコーディングチェック: 問題なし`);
  }
  console.log('');

  // 4. 問題構造の検証
  console.log('【問題構造の検証】');

  const sampleWithChoices = await prisma.question.findMany({
    where: { isActive: true },
    include: { choices: true },
    take: 20
  });

  let structureIssues = 0;
  const structureExamples = [];

  for (const q of sampleWithChoices) {
    // 選択肢数チェック（通常は4つ）
    if (q.choices.length !== 4) {
      structureIssues++;
      if (structureExamples.length < 3) {
        structureExamples.push(`${q.slug}: ${q.choices.length}個の選択肢`);
      }
    }

    // 正解数チェック（通常は1つ）
    const correctCount = q.choices.filter(c => c.isCorrect).length;
    if (correctCount !== 1) {
      structureIssues++;
      if (structureExamples.length < 3) {
        structureExamples.push(`${q.slug}: ${correctCount}個の正解`);
      }
    }
  }

  if (structureIssues > 0) {
    console.log(`⚠ 構造の異常: ${structureIssues}件`);
    structureExamples.forEach(ex => console.log(`  - ${ex}`));
  } else {
    console.log('✓ サンプル20問の構造チェック: 問題なし');
  }
  console.log('');

  // 5. ランダムサンプルの詳細表示
  console.log('【ランダムサンプル（5問）】');
  const randomSamples = await prisma.question.findMany({
    where: { isActive: true },
    include: { choices: true },
    take: 5,
    skip: Math.floor(Math.random() * (total - 5))
  });

  for (const q of randomSamples) {
    console.log('');
    console.log(`問題 ${q.slug} (${q.subjectCode}, 難易度${q.difficulty})`);
    console.log(`Q: ${q.stem.substring(0, 80)}${q.stem.length > 80 ? '...' : ''}`);
    q.choices.forEach(c => {
      const mark = c.isCorrect ? '✓' : ' ';
      console.log(`  [${mark}] ${c.label}. ${c.text.substring(0, 60)}${c.text.length > 60 ? '...' : ''}`);
    });
    if (q.explanation) {
      console.log(`A: ${q.explanation.substring(0, 80)}${q.explanation.length > 80 ? '...' : ''}`);
    }
  }
  console.log('');

  // 6. 最終サマリー
  console.log('='.repeat(80));
  console.log('【検証サマリー】');
  console.log(`総問題数: ${total}問`);
  console.log(`UTF-8エラー: ${encodingIssues === 0 ? '✓ なし' : `✗ ${encodingIssues}件検出`}`);
  console.log(`データ整合性: ${noChoices.length === 0 && noCorrect.length === 0 ? '✓ OK' : '✗ 問題あり'}`);
  console.log(`解説カバレッジ: ${noExplanation === 0 ? '✓ 100%' : `⚠ ${total - noExplanation}/${total} (${((total - noExplanation) / total * 100).toFixed(1)}%)`}`);
  console.log('='.repeat(80));

  await prisma.$disconnect();
}

validateQuestions().catch(console.error);
