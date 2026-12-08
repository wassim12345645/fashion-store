import { Pool } from 'pg';
import bcrypt from 'bcryptjs';

// NOTE: The Prisma schema in this repo only defines USER/ADMIN roles.
// 'SELLER' users from the original plan are seeded as USER role here;
// the built-in seller login (SELLER_CODE env) is handled in src/lib/auth.ts.
//
// Uses the `pg` driver directly (no ORM) so the seed works regardless of
// Prisma client generation quirks. Requires DATABASE_URL in .env.

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Generate a random 11-digit code
function generateCode(): string {
  // First digit 1-9, rest 0-9 = 11 digits total
  const first = Math.floor(Math.random() * 9) + 1;
  const rest = Math.floor(Math.random() * 1e10).toString().padStart(10, '0');
  return `${first}${rest}`;
}

type SeedRole = 'ADMIN' | 'USER';

async function main() {
  console.log('🌱 Seeding special access codes for 5 users...\n');

  const users: Array<{ name: string; email: string; role: SeedRole }> = [
    { name: 'wassim', email: 'wassim@marketplace.dz', role: 'ADMIN' },
    { name: 'aymen', email: 'aymen@marketplace.dz', role: 'USER' },
    { name: 'anes', email: 'anes@marketplace.dz', role: 'USER' },
    { name: 'chakib', email: 'chakib@marketplace.dz', role: 'USER' },
    { name: 'oussama', email: 'oussama@marketplace.dz', role: 'USER' },
  ];

  const results: Array<{ name: string; code: string; role: string; email: string }> = [];

  for (const user of users) {
    // Generate unique 11-digit code
    let code = generateCode();
    let res = await pool.query('SELECT id FROM users WHERE email = $1 LIMIT 1', [user.email]);
    while (res.rowCount && res.rowCount > 0) {
      code = generateCode();
      res = await pool.query('SELECT id FROM users WHERE email = $1 LIMIT 1', [user.email]);
    }

    // Hash the code as password
    const passwordHash = await bcrypt.hash(code, 12);

    // Upsert user (create or update)
    await pool.query(
      `INSERT INTO users (id, email, name, "passwordHash", role, "emailVerified", "createdAt", "updatedAt")
       VALUES (gen_random_uuid()::text, $1, $2, $3, $4::"Role", NOW(), NOW(), NOW())
       ON CONFLICT (email) DO UPDATE SET
         name = EXCLUDED.name,
         role = EXCLUDED.role,
         "passwordHash" = EXCLUDED."passwordHash",
         "emailVerified" = NOW(),
         "updatedAt" = NOW()`,
      [user.email, user.name, passwordHash, user.role]
    );

    results.push({ name: user.name, code, role: user.role, email: user.email });
    console.log(`✅ ${user.name.toUpperCase()} | Role: ${user.role} | Code: ${code}`);
  }

  console.log('\n📋 LOGIN CREDENTIALS (save these!):');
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
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await pool.end();
  });
