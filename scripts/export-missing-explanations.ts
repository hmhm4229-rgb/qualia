import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';

const prisma = new PrismaClient();

async function main() {
  const questions = await prisma.question.findMany({
    where: {
      examKey: 'hazmat_o4',
      slug: {
        in: ['O4-391', 'O4-392', 'O4-393', 'O4-394', 'O4-395', 'O4-396', 'O4-397', 'O4-398', 'O4-399', 'O4-400',
             'O4-401', 'O4-402', 'O4-403', 'O4-404', 'O4-405', 'O4-406', 'O4-407', 'O4-408', 'O4-409', 'O4-410',
             'O4-411', 'O4-412', 'O4-413', 'O4-414', 'O4-415', 'O4-416', 'O4-417', 'O4-418', 'O4-419', 'O4-420',
             'O4-421', 'O4-422', 'O4-423', 'O4-424', 'O4-425', 'O4-426', 'O4-427', 'O4-428', 'O4-429', 'O4-430',
             'O4-431', 'O4-432', 'O4-433', 'O4-434', 'O4-435', 'O4-436', 'O4-437', 'O4-438', 'O4-439', 'O4-440']
      }
    },
    include: {
      choices: {
        orderBy: { label: 'asc' }
      }
    },
    orderBy: { slug: 'asc' }
  });

  const exported = questions.map(q => {
    const choices: Record<string, string> = {};
    q.choices.forEach(c => {
      choices[c.label] = c.text || '';
    });
    
    const correctChoice = q.choices.find(c => c.isCorrect);
    
    return {
      slug: q.slug,
      stem: q.stem,
      choices: choices,
      correctAnswer: correctChoice?.label || 'A',
      explanation: q.explanation || '',
      subjectCode: q.subjectCode,
      difficulty: q.difficulty
    };
  });

  fs.writeFileSync('data/missing-explanations.json', JSON.stringify(exported, null, 2), 'utf-8');
  console.log(`Exported ${exported.length} questions to data/missing-explanations.json`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
