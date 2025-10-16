import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// PRO版ユーザーのみAI解説を利用可能
async function checkProAccess(userId: string): Promise<boolean> {
  const subscription = await prisma.subscription.findUnique({
    where: { userId },
    select: { planCode: true, status: true }
  });

  return subscription?.planCode === 'pro' && subscription?.status === 'active';
}

// AI解説の生成（OpenAI API使用）
async function generateExplanation(
  question: string,
  choices: { label: string; text: string }[],
  correctLabel: string,
  chosenLabel: string
): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not configured');
  }

  const choicesText = choices.map(c => `${c.label}. ${c.text}`).join('\n');
  const prompt = `あなたは危険物乙4試験の講師です。以下の問題で学生が誤答したため、なぜ間違えたのか、正解はなぜ正しいのかを簡潔に解説してください。

問題：
${question}

選択肢：
${choicesText}

正解： ${correctLabel}
学生の回答： ${chosenLabel}

300文字以内で、間違った理由と正解の根拠を説明してください。`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: '危険物乙4試験の解説を生成する講師として振る舞ってください。簡潔かつ分かりやすく説明します。'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 500
    })
  });

  if (!response.ok) {
    const error = await response.text();
    console.error('OpenAI API error:', error);
    throw new Error('Failed to generate explanation');
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || '解説の生成に失敗しました。';
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { questionId, chosenLabel, userId } = body;

    if (!questionId || !chosenLabel || !userId) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    // PRO版チェック
    const hasProAccess = await checkProAccess(userId);
    if (!hasProAccess) {
      return NextResponse.json(
        { error: 'PRO版ユーザーのみ利用可能です' },
        { status: 403 }
      );
    }

    // 問題情報を取得
    const question = await prisma.question.findUnique({
      where: { id: questionId },
      include: { choices: true }
    });

    if (!question) {
      return NextResponse.json(
        { error: 'Question not found' },
        { status: 404 }
      );
    }

    const correctChoice = question.choices.find(c => c.isCorrect);
    if (!correctChoice) {
      return NextResponse.json(
        { error: 'No correct answer found' },
        { status: 500 }
      );
    }

    // 既存のドラフトがあるか確認
    const existing = await prisma.explanationDraft.findFirst({
      where: {
        questionId,
        status: 'approved'
      },
      orderBy: { createdAt: 'desc' }
    });

    if (existing) {
      return NextResponse.json({
        draft: {
          id: existing.id,
          draftText: existing.draftMd
        }
      });
    }

    // AI解説を生成
    const draftText = await generateExplanation(
      question.stem,
      question.choices.map(c => ({ label: c.label, text: c.text })),
      correctChoice.label,
      chosenLabel
    );

    // ドラフトを保存
    const draft = await prisma.explanationDraft.create({
      data: {
        questionId,
        draftMd: draftText,
        status: 'draft',
        model: 'gpt-4o-mini',
        createdBy: userId
      }
    });

    return NextResponse.json({
      draft: {
        id: draft.id,
        draftText: draft.draftMd
      }
    });

  } catch (error) {
    console.error('Error generating explanation:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
