import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { sha256, wilayaEnumFromCode, toPlacedOrder } from '@/lib/orders';
import { findSellerByCategory } from '@/lib/sellers';
import type { PlacedOrder } from '@/store/useOrdersStore';

/**
 * GET — list orders for the admin/seller panels (ADMIN or SELLER session).
 * POST — mirror a storefront checkout into the DB (guest or customer).
 * The customer account is found-or-created by email so guest orders still
 * land in the DB; the cancel token is stored only as its sha256 hash.
 */
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as { role?: string } | undefined)?.role;
    if (role !== 'ADMIN' && role !== 'SELLER') {
      return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
    }
    const sellerId = (session?.user as { sellerId?: string } | undefined)?.sellerId;
    const rows = await prisma.order.findMany({
      where: role === 'SELLER' ? { sellerId: sellerId || '__none__' } : {},
      orderBy: { createdAt: 'desc' },
      take: 200,
      include: { user: { select: { email: true } } },
    });
    return NextResponse.json({ ok: true, orders: rows.map(toPlacedOrder) });
  } catch (err) {
    console.error('List orders failed:', err);
    return NextResponse.json({ ok: false, error: 'server' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const order = body?.order as PlacedOrder | undefined;
    const wilayaCode = typeof body?.wilayaCode === 'string' ? body.wilayaCode : undefined;
    const email = order?.customer?.email?.trim().toLowerCase();

    if (!order?.id || !email || !/@/.test(email) || !Array.isArray(order.items) || typeof order.total !== 'number') {
      return NextResponse.json({ ok: false, error: 'invalid' }, { status: 400 });
    }

    const user = await prisma.user.upsert({
      where: { email },
      update: {},
      create: { email, name: order.customer.fullName || undefined },
    });

    try {
      await prisma.order.create({
        data: {
          id: order.id,
          orderNumber: order.id,
          userId: user.id,
          status: 'PENDING',
          paymentMethod: order.paymentMethod === 'whatsapp' ? 'WHATSAPP' : 'COD',
          subtotal: Math.round(order.subtotal),
          shippingFee: Math.round(order.shipping),
          discount: 0,
          total: Math.round(order.total),
          shippingName: order.customer.fullName || '—',
          shippingPhone: order.customer.phone || '',
          shippingWilaya: wilayaEnumFromCode(wilayaCode),
          shippingCommune: order.customer.commune || '',
          shippingStreet: order.customer.address || '',
          itemsJson: order.items,
          customerEmail: email,
          cancelTokenHash: order.cancelToken ? sha256(order.cancelToken) : null,
          sellerId: findSellerByCategory(order.items[0]?.categorySlug)?.id || null,
          categorySlug: order.items[0]?.categorySlug || null,
        },
      });
    } catch (err) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((err as any)?.code === 'P2002') {
        return NextResponse.json({ ok: true, duplicate: true });
      }
      throw err;
    }
    return NextResponse.json({ ok: true, id: order.id });
  } catch (err) {
    console.error('Create order failed:', err);
    return NextResponse.json({ ok: false, error: 'server' }, { status: 500 });
  }
}
