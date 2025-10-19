import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('=== Checking Questions ===\n');

  // Total questions
  const total = await prisma.question.count();
  console.log(`Total questions: ${total}`);

  // Active questions
  const active = await prisma.question.count({ where: { isActive: true } });
  console.log(`Active questions: ${active}`);

  // Otsu4 questions
  const otsu4 = await prisma.question.count({ where: { examSlug: 'otsu4' } });
  console.log(`Otsu4 questions: ${otsu4}`);

  // Otsu4 + law
  const otsu4Law = await prisma.question.count({
    where: {
      examSlug: 'otsu4',
      subjectCode: 'law'
    }
  });
  console.log(`Otsu4 law questions: ${otsu4Law}`);

  // Otsu4 + law + active
  const otsu4LawActive = await prisma.question.count({
    where: {
      examSlug: 'otsu4',
      subjectCode: 'law',
      isActive: true
    }
  });
  console.log(`Otsu4 law active questions: ${otsu4LawActive}`);

  // Show all distinct examSlug values
  const slugs = await prisma.question.findMany({
    select: { examSlug: true },
    distinct: ['examSlug']
  });
  console.log(`\nDistinct examSlug values: ${slugs.map(s => s.examSlug).join(', ')}`);

  // Show all distinct subjectCode values
  const subjects = await prisma.question.findMany({
    select: { subjectCode: true },
    distinct: ['subjectCode']
  });
  console.log(`Distinct subjectCode values: ${subjects.map(s => s.subjectCode).join(', ')}`);

  // Sample questions
  const samples = await prisma.question.findMany({
    take: 3,
    select: {
      id: true,
      slug: true,
      examSlug: true,
      subjectCode: true,
      isActive: true,
      stem: true
    }
  });

  console.log('\nSample questions:');
  samples.forEach((q, i) => {
    console.log(`\n${i + 1}. ${q.slug}`);
    console.log(`   examSlug: ${q.examSlug}`);
    console.log(`   subjectCode: ${q.subjectCode}`);
    console.log(`   isActive: ${q.isActive}`);
    console.log(`   stem: ${q.stem.substring(0, 50)}...`);
  });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
