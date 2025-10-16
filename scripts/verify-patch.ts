import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const sample = await prisma.question.findMany({
    where: { dataset: 'qualia-otsu4.v1' },
    select: {
      slug: true,
      examKey: true,
      lang: true,
      isActive: true,
    },
    take: 5,
  });

  console.log('📋 Sample questions after patch:');
  console.log(JSON.stringify(sample, null, 2));

  const stats = await prisma.question.groupBy({
    by: ['examKey', 'lang', 'isActive'],
    where: { dataset: 'qualia-otsu4.v1' },
    _count: true,
  });

  console.log('\n📊 Full statistics:');
  console.log(JSON.stringify(stats, null, 2));
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
