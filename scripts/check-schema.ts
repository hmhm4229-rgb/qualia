import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const sample = await prisma.question.findFirst({
    where: { examKey: 'hazmat_o4' }
  });

  console.log('サンプル問題のフィールド:');
  console.log(JSON.stringify(sample, null, 2));
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
