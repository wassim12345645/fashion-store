import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { clientIp, rateLimit } from '@/lib/rateLimit';

/**
 * POST { token, password }
 * Verifies the sha256-hashed reset token (must be unexpired), stores the new
 * bcrypt password hash (12 rounds, same as the seed), and clears the token
 * so the link is single-use.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const token = typeof body?.token === 'string' ? body.token : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!rateLimit(`reset-ip:${clientIp(req)}`, 10, 60 * 60 * 1000).ok) {
      return NextResponse.json({ ok: false, error: 'rate_limited' }, { status: 429 });
    }

    if (!token || password.length < 8) {
      return NextResponse.json({ ok: false, error: 'invalid' }, { status: 400 });
    }

    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const user = await prisma.user.findFirst({
      where: {
        passwordResetToken: tokenHash,
        passwordResetExpiry: { gt: new Date() },
      },
    });
    if (!user) {
      return NextResponse.json({ ok: false, error: 'invalid' }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash, passwordResetToken: null, passwordResetExpiry: null },
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Password reset failed:', err);
    return NextResponse.json({ ok: false, error: 'server' }, { status: 500 });
  }
}
