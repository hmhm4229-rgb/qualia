/**
 * 乙4問題データの整合性検証スクリプト
 * 各問題を5回検証して整合性を確認
 */

import * as fs from 'fs';
import * as path from 'path';

interface Question {
  id: string;
  subject: string;
  difficulty: string;
  question: string;
  choices: { [key: string]: string };
  answer: string;
  explanation: string;
  tags: string[];
}

interface QuestionData {
  dataset: string;
  subjects: string[];
  difficulties: string[];
  questions: Question[];
}

interface ValidationResult {
  questionId: string;
  valid: boolean;
  errors: string[];
  warnings: string[];
  validationCount: number;
}

const VALID_SUBJECTS = ['法令', '物理・化学', '性質・消火'];
const VALID_DIFFICULTIES = ['初級', '中級', '上級'];
const VALID_ANSWER_KEYS = ['A', 'B', 'C', 'D', 'E'];

/**
 * 単一問題の整合性を検証（5回実行）
 */
function validateQuestion(question: Question, attemptNumber: number): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // 1. 必須フィールドの存在確認
  if (!question.id) errors.push(`[試行${attemptNumber}] IDが欠落`);
  if (!question.subject) errors.push(`[試行${attemptNumber}] 科目が欠落`);
  if (!question.difficulty) errors.push(`[試行${attemptNumber}] 難易度が欠落`);
  if (!question.question) errors.push(`[試行${attemptNumber}] 問題文が欠落`);
  if (!question.choices) errors.push(`[試行${attemptNumber}] 選択肢が欠落`);
  if (!question.answer) errors.push(`[試行${attemptNumber}] 正解が欠落`);
  if (!question.explanation) errors.push(`[試行${attemptNumber}] 解説が欠落`);

  // 2. 科目の妥当性確認
  if (question.subject && !VALID_SUBJECTS.includes(question.subject)) {
    errors.push(`[試行${attemptNumber}] 無効な科目: ${question.subject}`);
  }

  // 3. 難易度の妥当性確認
  if (question.difficulty && !VALID_DIFFICULTIES.includes(question.difficulty)) {
    errors.push(`[試行${attemptNumber}] 無効な難易度: ${question.difficulty}`);
  }

  // 4. 選択肢の整合性確認
  if (question.choices) {
    const choiceKeys = Object.keys(question.choices);

    // 選択肢が2つ以上あるか
    if (choiceKeys.length < 2) {
      errors.push(`[試行${attemptNumber}] 選択肢が不足（${choiceKeys.length}個）`);
    }

    // 選択肢キーが妥当か
    const invalidKeys = choiceKeys.filter(k => !VALID_ANSWER_KEYS.includes(k));
    if (invalidKeys.length > 0) {
      errors.push(`[試行${attemptNumber}] 無効な選択肢キー: ${invalidKeys.join(', ')}`);
    }

    // 選択肢に空文字列がないか
    choiceKeys.forEach(key => {
      if (!question.choices[key] || question.choices[key].trim() === '') {
        errors.push(`[試行${attemptNumber}] 選択肢${key}が空`);
      }
    });
  }

  // 5. 正解の整合性確認
  if (question.answer && question.choices) {
    if (!Object.keys(question.choices).includes(question.answer)) {
      errors.push(`[試行${attemptNumber}] 正解'${question.answer}'が選択肢に存在しない`);
    }
  }

  // 6. 問題文と選択肢の関連性確認
  if (question.question && question.choices) {
    const questionText = question.question.toLowerCase();

    // 「どれか」「いくつか」などの選択を促す文言があるか
    const hasSelectionPrompt =
      questionText.includes('どれか') ||
      questionText.includes('いくつか') ||
      questionText.includes('どちら') ||
      questionText.includes('正しい') ||
      questionText.includes('誤り') ||
      questionText.includes('適切');

    if (!hasSelectionPrompt) {
      warnings.push(`[試行${attemptNumber}] 問題文に選択を促す文言が不明確`);
    }
  }

  // 7. 解説と正解の整合性確認
  if (question.explanation && question.answer && question.choices) {
    const correctChoice = question.choices[question.answer];

    // 解説が極端に短すぎないか
    if (question.explanation.length < 10) {
      warnings.push(`[試行${attemptNumber}] 解説が短すぎる（${question.explanation.length}文字）`);
    }

    // 解説に正解の選択肢内容が含まれているか（柔軟に確認）
    const explContainsAnswer = correctChoice && (
      question.explanation.includes(correctChoice.substring(0, Math.min(10, correctChoice.length))) ||
      correctChoice.includes(question.explanation.substring(0, Math.min(10, question.explanation.length)))
    );

    if (correctChoice && correctChoice.length > 5 && !explContainsAnswer) {
      // キーワードレベルで関連性を確認
      const explWords = question.explanation.match(/[\u4e00-\u9faf]+/g) || [];
      const answerWords = correctChoice.match(/[\u4e00-\u9faf]+/g) || [];
      const hasCommonKeywords = explWords.some(w => answerWords.some(a => w.includes(a) || a.includes(w)));

      if (!hasCommonKeywords && explWords.length > 0) {
        warnings.push(`[試行${attemptNumber}] 解説と正解選択肢の関連性が不明確`);
      }
    }
  }

  // 8. タグの妥当性確認
  if (question.tags) {
    if (question.tags.length === 0) {
      warnings.push(`[試行${attemptNumber}] タグが未設定`);
    }
    question.tags.forEach(tag => {
      if (!tag || tag.trim() === '') {
        errors.push(`[試行${attemptNumber}] 空のタグが存在`);
      }
    });
  }

  return {
    questionId: question.id || 'ID不明',
    valid: errors.length === 0,
    errors,
    warnings,
    validationCount: attemptNumber
  };
}

/**
 * 問題を5回検証して結果を統合
 */
function validateQuestionFiveTimes(question: Question): ValidationResult {
  const allErrors: string[] = [];
  const allWarnings: string[] = [];
  let allValid = true;

  for (let i = 1; i <= 5; i++) {
    const result = validateQuestion(question, i);
    allErrors.push(...result.errors);
    allWarnings.push(...result.warnings);
    if (!result.valid) allValid = false;
  }

  // 重複を排除
  const uniqueErrors = [...new Set(allErrors)];
  const uniqueWarnings = [...new Set(allWarnings)];

  return {
    questionId: question.id || 'ID不明',
    valid: allValid && uniqueErrors.length === 0,
    errors: uniqueErrors,
    warnings: uniqueWarnings,
    validationCount: 5
  };
}

/**
 * ファイル内の全問題を検証
 */
function validateFile(filePath: string): ValidationResult[] {
  console.log(`\n検証中: ${path.basename(filePath)}`);

  const content = fs.readFileSync(filePath, 'utf-8');
  const data: QuestionData = JSON.parse(content);

  const results: ValidationResult[] = [];

  data.questions.forEach((question, index) => {
    if (index % 50 === 0) {
      console.log(`  進捗: ${index}/${data.questions.length}問...`);
    }
    const result = validateQuestionFiveTimes(question);
    results.push(result);
  });

  console.log(`  完了: ${data.questions.length}問検証済み`);
  return results;
}

/**
 * メイン処理
 */
function main() {
  const dataDir = path.join(process.cwd(), 'data');
  const files = fs.readdirSync(dataDir)
    .filter(f => f.startsWith('questions.otsu4.') && f.endsWith('.json'))
    .map(f => path.join(dataDir, f));

  console.log(`\n=== 乙4問題データ整合性検証 ===`);
  console.log(`検証対象ファイル数: ${files.length}`);
  console.log(`各問題を5回検証して整合性を確認します\n`);

  const allResults: ValidationResult[] = [];
  let totalQuestions = 0;

  files.forEach(file => {
    const results = validateFile(file);
    allResults.push(...results);
    totalQuestions += results.length;
  });

  // 結果集計
  const validQuestions = allResults.filter(r => r.valid);
  const invalidQuestions = allResults.filter(r => !r.valid);
  const questionsWithWarnings = allResults.filter(r => r.warnings.length > 0);

  console.log(`\n=== 検証結果サマリー ===`);
  console.log(`総問題数: ${totalQuestions}問`);
  console.log(`有効な問題: ${validQuestions.length}問 (${(validQuestions.length/totalQuestions*100).toFixed(1)}%)`);
  console.log(`エラーのある問題: ${invalidQuestions.length}問 (${(invalidQuestions.length/totalQuestions*100).toFixed(1)}%)`);
  console.log(`警告のある問題: ${questionsWithWarnings.length}問 (${(questionsWithWarnings.length/totalQuestions*100).toFixed(1)}%)`);

  // エラー詳細出力
  if (invalidQuestions.length > 0) {
    console.log(`\n=== エラー詳細（最初の10件） ===`);
    invalidQuestions.slice(0, 10).forEach(result => {
      console.log(`\n問題ID: ${result.questionId}`);
      result.errors.forEach(err => console.log(`  ❌ ${err}`));
    });
  }

  // 警告詳細出力
  if (questionsWithWarnings.length > 0 && questionsWithWarnings.length <= 20) {
    console.log(`\n=== 警告詳細 ===`);
    questionsWithWarnings.forEach(result => {
      console.log(`\n問題ID: ${result.questionId}`);
      result.warnings.forEach(warn => console.log(`  ⚠️  ${warn}`));
    });
  }

  // レポート保存
  const reportPath = path.join(process.cwd(), 'validation-report.json');
  fs.writeFileSync(reportPath, JSON.stringify({
    timestamp: new Date().toISOString(),
    summary: {
      totalQuestions,
      validQuestions: validQuestions.length,
      invalidQuestions: invalidQuestions.length,
      questionsWithWarnings: questionsWithWarnings.length
    },
    invalidQuestions: invalidQuestions.map(r => ({
      id: r.questionId,
      errors: r.errors,
      warnings: r.warnings
    })),
    questionsWithWarnings: questionsWithWarnings.map(r => ({
      id: r.questionId,
      warnings: r.warnings
    }))
  }, null, 2));

  console.log(`\n詳細レポート保存: ${reportPath}`);
  console.log(`\n検証完了！`);

  // 終了コード
  process.exit(invalidQuestions.length > 0 ? 1 : 0);
}

main();
