import { PrismaClient, Role } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// Predefined codes for each user
const users = [
  { name: 'wassim', email: 'wassim@marketplace.dz', role: Role.ADMIN, code: '11111111111' },
  { name: 'aymen', email: 'aymen@marketplace.dz', role: Role.SELLER, code: '22222222222' },
  { name: 'anes', email: 'anes@marketplace.dz', role: Role.SELLER, code: '33333333333' },
  { name: 'chakib', email: 'chakib@marketplace.dz', role: Role.SELLER, code: '44444444444' },
  { name: 'oussama', email: 'oussama@marketplace.dz', role: Role.SELLER, code: '55555555555' },
];

async function main() {
  console.log('🌱 Seeding users with predefined codes...\n');

  const results = [];

  for (const user of users) {
    const passwordHash = await bcrypt.hash(user.code, 12);

    const created = await prisma.user.upsert({
      where: { email: user.email },
      update: {
        name: user.name,
        role: user.role,
        passwordHash,
        emailVerified: new Date(),
      },
      create: {
        email: user.email,
        name: user.name,
        role: user.role,
        passwordHash,
        emailVerified: new Date(),
      },
    });

    results.push({
      name: created.name,
      code: user.code,
      role: created.role,
      email: created.email,
    });

    console.log(`✅ ${created.name.toUpperCase()} | Role: ${created.role} | Code: ${user.code}`);
  }

  console.log('\n📋 LOGIN CREDENTIALS:');
  console.log('═'.repeat(60));
  results.forEach((r) => {
    console.log(`${r.name.padEnd(10)} | ${r.role.padEnd(6)} | Code: ${r.code} | Email: ${r.email}`);
  });
  console.log('═'.repeat(60));
  console.log('\n🔐 Login at: http://localhost:3000/auth/signin');
  console.log('   Use EMAIL + the 11-digit CODE as password\n');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });