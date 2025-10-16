import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { draftId, userId, rating } = body;

    if (!draftId || !userId || typeof rating !== 'number') {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    // フィードバックを記録（簡易実装: draftMdの末尾にメタデータとして追加）
    const draft = await prisma.explanationDraft.findUnique({
      where: { id: draftId }
    });

    if (!draft) {
      return NextResponse.json(
        { error: 'Draft not found' },
        { status: 404 }
      );
    }

    // 評価が高い場合はステータスを承認済みに更新
    if (rating >= 4) {
      await prisma.explanationDraft.update({
        where: { id: draftId },
        data: {
          status: 'approved',
          reviewerId: userId,
          reviewedAt: new Date()
        }
      });
    }

    // TODO: フィードバックを別テーブルに記録する実装も可能
    // 現時点では簡易的にステータス更新のみ

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Error submitting feedback:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
