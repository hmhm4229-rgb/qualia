// Check if test user exists in database
import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/lib/password';

const prisma = new PrismaClient();

async function main() {
  const testEmail = 'tester@qualia.local';

  console.log('Checking for test user:', testEmail);

  const user = await prisma.user.findUnique({
    where: { email: testEmail },
    select: {
      id: true,
      email: true,
      name: true,
      passwordHash: true,
      createdAt: true,
    }
  });

  if (user) {
    console.log('✅ User exists:');
    console.log('  ID:', user.id);
    console.log('  Email:', user.email);
    console.log('  Name:', user.name);
    console.log('  Has password hash:', !!user.passwordHash);
    console.log('  Created:', user.createdAt);

    if (!user.passwordHash) {
      console.log('\n⚠️  User has no password hash! Creating one...');
      const hash = await hashPassword('TestPassword123!');
      await prisma.user.update({
        where: { email: testEmail },
        data: { passwordHash: hash }
      });
      console.log('✅ Password hash created');
    }
  } else {
    console.log('❌ User does not exist. Creating...');
    const hash = await hashPassword('TestPassword123!');
    const newUser = await prisma.user.create({
      data: {
        email: testEmail,
        name: 'Test User',
        passwordHash: hash,
      }
    });
    console.log('✅ User created:', newUser.id);
    console.log('  Email: tester@qualia.local');
    console.log('  Password: TestPassword123!');
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
