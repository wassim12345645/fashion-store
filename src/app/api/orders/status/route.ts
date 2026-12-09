import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { setOrderStatusDb, LOCAL_STATUS_TO_DB } from '@/lib/orders';
import type { OrderStatus } from '@/store/useOrdersStore';

/**
 * POST { id, status } — admin/seller status change (e.g. the seller marking
 * an order delivered). The panels mirror this into their local store too.
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as { role?: string } | undefined)?.role;
    if (role !== 'ADMIN' && role !== 'SELLER') {
      return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
    }
    const body = await req.json().catch(() => null);
    const id = typeof body?.id === 'string' ? body.id : '';
    const status = body?.status as OrderStatus | undefined;
    if (!id || !status || !(status in LOCAL_STATUS_TO_DB)) {
      return NextResponse.json({ ok: false, error: 'invalid' }, { status: 400 });
    }
    // Sellers may only move their OWN orders (admins move any order).
    if (role === 'SELLER') {
      const mine = (session?.user as { sellerId?: string } | undefined)?.sellerId;
      const row = await prisma.order.findUnique({ where: { id }, select: { sellerId: true } });
      if (!row || row.sellerId !== mine) {
        return NextResponse.json({ ok: false, error: 'forbidden' }, { status: 403 });
      }
    }
    try {
      await setOrderStatusDb(id, status);
    } catch (err) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((err as any)?.code === 'P2025') {
        return NextResponse.json({ ok: false, error: 'notfound' }, { status: 404 });
      }
      throw err;
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Update order status failed:', err);
    return NextResponse.json({ ok: false, error: 'server' }, { status: 500 });
  }
}
