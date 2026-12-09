import { NextRequest, NextResponse } from 'next/server';
import { cancelOrderByToken } from '@/lib/orders';

/**
 * GET ?orderId=&token= — the cancel link from the confirmation email.
 * Verifies the token and redirects to /order-cancelled with the outcome.
 */
export async function GET(req: NextRequest) {
  const orderId = req.nextUrl.searchParams.get('orderId') || '';
  const token = req.nextUrl.searchParams.get('token') || '';
  let result = 'error';
  try {
    result = await cancelOrderByToken(orderId, token);
  } catch (err) {
    console.error('Email cancel-link failed:', err);
  }
  return NextResponse.redirect(new URL(`/order-cancelled?result=${result}`, req.nextUrl.origin));
}
