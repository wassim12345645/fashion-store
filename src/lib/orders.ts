import crypto from 'node:crypto';
import { prisma } from '@/lib/prisma';
import { wilayaCodeFromEnum, wilayaNameEnFromEnum } from './wilayaNames';
import type { PlacedOrder, OrderStatus, OrderLine } from '@/store/useOrdersStore';

export { wilayaEnumFromCode } from './wilayaNames';

export const DB_STATUS_TO_LOCAL: Record<string, OrderStatus> = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PROCESSING: 'confirmed',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
  RETURNED: 'cancelled',
};

export const LOCAL_STATUS_TO_DB: Record<OrderStatus, string> = {
  pending: 'PENDING',
  confirmed: 'CONFIRMED',
  shipped: 'SHIPPED',
  delivered: 'DELIVERED',
  cancelled: 'CANCELLED',
};

export function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

/** Updates an order's status in the DB, stamping the matching lifecycle time. */
export async function setOrderStatusDb(id: string, localStatus: OrderStatus) {
  const now = new Date();
  await prisma.order.update({
    where: { id },
    data: {
      status: LOCAL_STATUS_TO_DB[localStatus],
      ...(localStatus === 'confirmed' ? { confirmedAt: now } : {}),
      ...(localStatus === 'shipped' ? { shippedAt: now } : {}),
      ...(localStatus === 'delivered' ? { deliveredAt: now } : {}),
      ...(localStatus === 'cancelled' ? { cancelledAt: now, cancelTokenHash: null } : {}),
    },
  });
}

export type CancelResult = 'done' | 'invalid' | 'already' | 'delivered' | 'notfound';

/**
 * Cancels an order when the presented raw token hashes to the stored one.
 * Only pre-shipment orders (PENDING/CONFIRMED/PROCESSING) can be cancelled;
 * the token is cleared on success so the link is single-use.
 */
export async function cancelOrderByToken(orderId: string, token: string): Promise<CancelResult> {
  if (!orderId || !token) return 'invalid';
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) return 'notfound';
  if (order.status === 'CANCELLED' || order.status === 'RETURNED') return 'already';
  if (order.status === 'DELIVERED') return 'delivered';
  if (!order.cancelTokenHash || order.cancelTokenHash !== sha256(token)) return 'invalid';
  if (!['PENDING', 'CONFIRMED', 'PROCESSING'].includes(order.status)) return 'already';
  await prisma.order.update({
    where: { id: orderId },
    data: { status: 'CANCELLED', cancelledAt: new Date(), cancelTokenHash: null },
  });
  return 'done';
}

/** Maps a DB Order row back to the storefront PlacedOrder shape. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function toPlacedOrder(row: any): PlacedOrder {
  const items: OrderLine[] = Array.isArray(row.itemsJson) ? row.itemsJson : [];
  return {
    id: row.orderNumber || row.id,
    createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : String(row.createdAt),
    items,
    subtotal: row.subtotal,
    shipping: row.shippingFee,
    total: row.total,
    paymentMethod: row.paymentMethod === 'WHATSAPP' ? 'whatsapp' : 'cod',
    customer: {
      fullName: row.shippingName,
      phone: row.shippingPhone,
      email: row.customerEmail || row.user?.email || undefined,
      wilaya: wilayaNameEnFromEnum(row.shippingWilaya) || row.shippingWilaya,
      wilayaCode: wilayaCodeFromEnum(row.shippingWilaya),
      commune: row.shippingCommune,
      address: row.shippingStreet,
    },
    sellerId: row.sellerId || undefined,
    status: DB_STATUS_TO_LOCAL[row.status] || 'pending',
  };
}
