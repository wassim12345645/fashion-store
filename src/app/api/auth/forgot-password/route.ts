import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { prisma } from '@/lib/prisma';
import { sendPasswordResetEmail } from '@/lib/email';

/**
 * POST { email }
 * Generates a single-use reset token (stored as sha256 hash, 1h expiry) and
 * emails the raw-token link to the account owner. The response is ALWAYS
 * generic so the endpoint never reveals whether an account exists.
 */
export async function POST(req: NextRequest) {
  const generic = NextResponse.json({ ok: true });
  try {
    const body = await req.json().catch(() => null);
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!email || !/@/.test(email)) return generic;

    const user = await prisma.user.findUnique({ where: { email } });
    if (user) {
      const token = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
      const expires = new Date(Date.now() + 60 * 60 * 1000);
      await prisma.user.update({
        where: { email },
        data: { passwordResetToken: tokenHash, passwordResetExpiry: expires },
      });
      await sendPasswordResetEmail(email, token).catch((err) =>
        console.error('Password reset email failed:', err)
      );
    }
    return generic;
  } catch (err) {
    console.error('Forgot-password request failed:', err);
    return generic;
  }
}
