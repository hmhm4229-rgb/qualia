const { PrismaClient } = require('@prisma/client');
const db = new PrismaClient();

async function main() {
  // 資格 & 科目
  const q = await db.qualification.upsert({
    where: { code: 'otsu4' },
    update: {},
    create: { code: 'otsu4', name: '危険物取扱者 乙4' },
  });

  const [law, physchem, prop] = await Promise.all([
    db.subject.upsert({
      where: { qualificationId_key: { qualificationId: q.id, key: 'law' } },
      update: {},
      create: { qualificationId: q.id, key: 'law', name: '法令', weight: 15 },
    }),
    db.subject.upsert({
      where: { qualificationId_key: { qualificationId: q.id, key: 'physchem' } },
      update: {},
      create: { qualificationId: q.id, key: 'physchem', name: '物理・化学', weight: 10 },
    }),
    db.subject.upsert({
      where: { qualificationId_key: { qualificationId: q.id, key: 'property_fire' } },
      update: {},
      create: { qualificationId: q.id, key: 'property_fire', name: '性質・消火', weight: 10 },
    }),
  ]);

  // 問題3問（各4択・1正解）
  const questions = [
    {
      slug: 'law-001',
      stem: '指定数量の説明として正しいものはどれ？',
      explanation: '危険物の貯蔵・取扱いに関する基準量。',
      subjectId: law.id, qualificationId: q.id,
      choices: [
        { label: 'A', text: '任意の数量のこと', isCorrect: false },
        { label: 'B', text: '法令で定める基準量', isCorrect: true },
        { label: 'C', text: '最小保有量のこと', isCorrect: false },
        { label: 'D', text: '輸送時の上限', isCorrect: false },
      ],
    },
    {
      slug: 'phys-001',
      stem: '引火点の定義は？',
      explanation: '可燃性液体が引火し得る最低温度。',
      subjectId: physchem.id, qualificationId: q.id,
      choices: [
        { label: 'A', text: '沸騰を始める温度', isCorrect: false },
        { label: 'B', text: '自己発火する温度', isCorrect: false },
        { label: 'C', text: '可燃性蒸気が点火源で着火する最低温度', isCorrect: true },
        { label: 'D', text: '凝固が始まる温度', isCorrect: false },
      ],
    },
    {
      slug: 'prop-001',
      stem: 'ガソリン火災に最も適した消火剤は？',
      explanation: '泡消火剤が有効（窒息・抑制効果）。',
      subjectId: prop.id, qualificationId: q.id,
      choices: [
        { label: 'A', text: '水(直噴)', isCorrect: false },
        { label: 'B', text: '泡', isCorrect: true },
        { label: 'C', text: '砂のみ', isCorrect: false },
        { label: 'D', text: '布で扇ぐ', isCorrect: false },
      ],
    },
  ];

  for (const qd of questions) {
    const qx = await db.question.upsert({
      where: { slug: qd.slug },
      update: {},
      create: {
        slug: qd.slug,
        stem: qd.stem,
        explanation: qd.explanation,
        subjectId: qd.subjectId,
        qualificationId: qd.qualificationId,
      },
      include: { choices: true },
    });
    if (qx.choices.length === 0) {
      for (const c of qd.choices) {
        await db.choice.create({ data: { ...c, questionId: qx.id } });
      }
    }
  }

  console.log('Seed completed.');
}

main().finally(() => db.$disconnect());