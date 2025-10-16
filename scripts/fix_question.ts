import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Find the question
  const questions = await prisma.question.findMany({
    where: {
      stem: {
        contains: '導電率が低い液体'
      }
    },
    include: {
      choices: true,
      subject: true
    }
  });

  console.log(`Found ${questions.length} question(s)`);

  for (const q of questions) {
    console.log('\n=== Question ===');
    console.log(`ID: ${q.id}`);
    console.log(`Slug: ${q.slug}`);
    console.log(`Subject: ${q.subject?.name}`);
    console.log(`Stem: ${q.stem}`);
    console.log('\nChoices:');
    for (const c of q.choices) {
      console.log(`  ${c.label}. ${c.text} ${c.isCorrect ? '(正解)' : ''}`);
    }

    // Check if this is the problematic question
    if (q.stem.includes('正誤の組合せで正しいものはどれか')) {
      console.log('\n=== Fixing this question ===');

      // Find choice B (should be the correct answer: a○ b○ c× d○)
      const choiceB = q.choices.find(c => c.label === 'B');

      if (choiceB && choiceB.text.includes('a○ b○ c× d×')) {
        console.log('Found problematic choice B:', choiceB.text);
        console.log('Updating to: a○ b○ c× d○');

        // Update choice B text
        await prisma.choice.update({
          where: { id: choiceB.id },
          data: {
            text: 'a○ b○ c× d○',
            isCorrect: true  // Make B the correct answer
          }
        });

        // Update choice A to be incorrect
        const choiceA = q.choices.find(c => c.label === 'A');
        if (choiceA) {
          await prisma.choice.update({
            where: { id: choiceA.id },
            data: {
              isCorrect: false
            }
          });
        }

        console.log('✓ Question fixed!');
      }
    }
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
