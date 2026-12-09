import { NextRequest, NextResponse } from 'next/server';
import { sendOrderConfirmationEmail } from '@/lib/email';
import type { PlacedOrder } from '@/store/useOrdersStore';

/**
 * POST { order: PlacedOrder }
 * Sends the branded bilingual (Arabic + French) order-confirmation email
 * to the customer via Gmail.
 * Best-effort from the client's perspective: the order is already saved
 * locally, so a mail failure must never fail checkout.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const order = body?.order as PlacedOrder | undefined;

    const email = order?.customer?.email;
    if (
      !order?.id ||
      !email ||
      !/@/.test(email) ||
      !Array.isArray(order.items) ||
      typeof order.total !== 'number'
    ) {
      return NextResponse.json({ ok: false, error: 'Invalid order payload' }, { status: 400 });
    }

    const info = await sendOrderConfirmationEmail(order);
    return NextResponse.json({ ok: true, messageId: info.messageId });
  } catch (err) {
    console.error('Order confirmation email failed:', err);
    return NextResponse.json({ ok: false, error: 'Failed to send email' }, { status: 500 });
  }
}
