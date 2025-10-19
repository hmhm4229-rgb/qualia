// Temporary admin API to check production database question count
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  try {
    const total = await prisma.question.count({ where: { isActive: true } });

    const bySubject = await prisma.question.groupBy({
      by: ['subjectCode'],
      _count: { id: true },
      where: { isActive: true }
    });

    const byExam = await prisma.question.groupBy({
      by: ['examSlug'],
      _count: { id: true },
      where: { isActive: true }
    });

    return NextResponse.json({
      total,
      bySubject,
      byExam,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to count questions',
      message: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}
