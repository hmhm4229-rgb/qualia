import { NextResponse } from 'next/server';

export async function GET() {
  const items = [
    { id:'faq-1', q:'学習を始めるには？', a:'Dashboardの「弱点ドリルへ」を押すとすぐ開始できます。' },
    { id:'faq-2', q:'模試の科目配分は？', a:'乙4は 法令15 / 物理化学10 / 性質・消火10 です。' },
    { id:'faq-3', q:'無料プランの制限は？', a:'1日10問まで。Light/Proで制限解除＆SRSが使えます。' },
  ];
  return NextResponse.json({ items });
}
