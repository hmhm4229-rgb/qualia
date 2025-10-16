import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🧪 模試のクエリをテスト\n');

  const QUOTA = { law: 15, physchem: 10, property_fire: 10 };

  for (const [subject, quota] of Object.entries(QUOTA)) {
    const count = await prisma.question.count({
      where: {
        examSlug: 'otsu4',
        subjectCode: subject,
        isActive: true,
        status: 'active',
      },
    });

    console.log(`${subject}: ${count}問 (必要: ${quota}問)`);

    if (count < quota) {
      console.log(`   ⚠️  不足しています！ (${quota - count}問足りない)`);
    } else {
      console.log(`   ✅ 十分な問題数`);
    }
  }

  const total = await prisma.question.count({
    where: {
      examSlug: 'otsu4',
      isActive: true,
      status: 'active',
    },
  });

  console.log(`\n📊 合計: ${total}問`);
  console.log(`必要: ${QUOTA.law + QUOTA.physchem + QUOTA.property_fire}問 (15 + 10 + 10)`);

  if (total < 35) {
    console.log(`\n⚠️  模試を作成するには問題数が不足しています`);
    console.log(`   現在: ${total}問`);
    console.log(`   必要: 35問`);
    console.log(`   不足: ${35 - total}問`);
  } else {
    console.log(`\n✅ 模試を作成できます`);
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
