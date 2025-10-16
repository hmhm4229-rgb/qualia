import { NextResponse } from 'next/server';

export async function GET() {
  const header = 'slug,subjectKey,stem,explanation,difficulty,tags,choiceA,choiceB,choiceC,choiceD,correct';
  const sample = [
    'ex-001,law,"例題: 危険物の定義は？","参考: 法令××条",2,"法令,定義","定義A","定義B","定義C","定義D","A"',
    'ex-002,physchem,"例題: 引火点の説明は？","",3,"物理化学|引火点","～℃未満","～℃超","～℃程度","わからない","B"'
  ].join('\n');
  const csv = header + '\n' + sample + '\n';
  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="qualia_questions_template.csv"'
    }
  });
}
