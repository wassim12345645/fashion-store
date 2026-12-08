import { NextRequest, NextResponse } from 'next/server';
import { Pool } from 'pg';
import bcrypt from 'bcryptjs';

// Predefined codes for each user.
// Schema only defines USER/ADMIN roles (the built-in SELLER_CODE login
// in src/lib/auth.ts covers sellers), so plan "SELLER" users seed as USER.
type SeedRole = 'ADMIN' | 'USER';
const users: Array<{ name: string; email: string; role: SeedRole; code: string }> = [
  { name: 'wassim', email: 'wassim@marketplace.dz', role: 'ADMIN', code: '11111111111' },
  { name: 'aymen', email: 'aymen@marketplace.dz', role: 'USER', code: '22222222222' },
  { name: 'anes', email: 'anes@marketplace.dz', role: 'USER', code: '33333333333' },
  { name: 'chakib', email: 'chakib@marketplace.dz', role: 'USER', code: '44444444444' },
  { name: 'oussama', email: 'oussama@marketplace.dz', role: 'USER', code: '55555555555' },
];

export async function POST(req: NextRequest) {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  try {
    // Simple protection - only allow in development or with a secret
    const authHeader = req.headers.get('authorization');
    const isDev = process.env.NODE_ENV === 'development';
    const secret = process.env.SEED_SECRET || 'dev-seed-secret';

    if (!isDev && authHeader !== `Bearer ${secret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const results = [];

    for (const user of users) {
      const passwordHash = await bcrypt.hash(user.code, 12);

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

      results.push({
        name: user.name,
        code: user.code,
        role: user.role,
        email: user.email,
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Users seeded successfully',
      users: results,
    });
  } catch (error) {
    console.error('Seed error:', error);
    return NextResponse.json({ error: 'Failed to seed users' }, { status: 500 });
  } finally {
    await pool.end();
  }
}
