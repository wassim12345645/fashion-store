import { NextRequest, NextResponse } from 'next/server';
import { cancelOrderByToken } from '@/lib/orders';

/**
 * POST { orderId, token } — cancel from the website (/account/orders).
 * The raw token comes from the customer's own browser storage; only its
 * hash is kept in the DB.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const orderId = typeof body?.orderId === 'string' ? body.orderId : '';
    const token = typeof body?.token === 'string' ? body.token : '';
    const result = await cancelOrderByToken(orderId, token);
    if (result === 'done' || result === 'already') {
      return NextResponse.json({ ok: true, result });
    }
    if (result === 'delivered') {
      return NextResponse.json({ ok: false, result }, { status: 409 });
    }
    if (result === 'notfound') {
      return NextResponse.json({ ok: false, result }, { status: 404 });
    }
    return NextResponse.json({ ok: false, result }, { status: 400 });
  } catch (err) {
    console.error('Cancel order failed:', err);
    return NextResponse.json({ ok: false, error: 'server' }, { status: 500 });
  }
}
