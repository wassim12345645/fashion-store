import crypto from 'node:crypto';
import { prisma } from '@/lib/prisma';
import { WILAYAS } from '@/data/algeria';
import type { PlacedOrder, OrderStatus, OrderLine } from '@/store/useOrdersStore';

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

const WILAYA_ENUM_SET = new Set([
  'ADRAR', 'AIN_DEFLA', 'AIN_TEMOUCHENT', 'ALGER', 'ANNABA', 'BATNA', 'BECHAR', 'BEJAIA',
  'BISKRA', 'BLIDA', 'BOUIRA', 'BOUMERDES', 'CHLEF', 'CONSTANTINE', 'DJELFA', 'EL_BAYADH',
  'EL_OUED', 'EL_TARF', 'GHARDAIA', 'GUELMA', 'ILLIZI', 'JIJEL', 'KHENCHELA', 'LAGHOUAT',
  'M_DEA', 'MILA', 'MOSTAGANEM', 'MSILA', 'NAAMA', 'ORAN', 'OUARGLA', 'OUM_EL_BOUGHI',
  'RELIZANE', 'SAIDA', 'SETIF', 'SIDI_BEL_ABBES', 'SKIKDA', 'SOUK_AHRAS', 'TAMANRASSET',
  'TEBESSA', 'TIARET', 'TINDOUF', 'TIPAZA', 'TISSEMSILT', 'TLEMCEN', 'TIZI_OUZOU', 'DJANET',
  'IN_GUEZZAM', 'IN_SALAH', 'TOUGGOURT', 'EL_MGHAIR', 'EL_MENIAA', 'BORDJ_BADJI_MOKHTAR',
  'TIMIMOUN', 'BENI_ABBES',
]);

// name_en normalization misses these three enum spellings
const WILAYA_OVERRIDES: Record<string, string> = {
  '04': 'OUM_EL_BOUGHI',
  '28': 'MSILA',
  '43': 'M_DEA',
};

/** Maps a wilaya code ('16') to its WilayaCode enum member ('ALGER'). */
export function wilayaEnumFromCode(code: string | undefined): string {
  if (code && WILAYA_OVERRIDES[code]) return WILAYA_OVERRIDES[code];
  const w = WILAYAS.find((x) => x.code === code);
  const norm = (w?.name_en || '')
    .toUpperCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return WILAYA_ENUM_SET.has(norm) ? norm : 'ALGER';
}

// Reverse map enum → proper wilaya name for display in the panels
const ENUM_TO_NAME_EN = new Map<string, string>();
for (const w of WILAYAS) {
  const e = wilayaEnumFromCode(w.code);
  if (!ENUM_TO_NAME_EN.has(e)) ENUM_TO_NAME_EN.set(e, w.name_en);
}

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
      wilaya: ENUM_TO_NAME_EN.get(row.shippingWilaya) || row.shippingWilaya,
      commune: row.shippingCommune,
      address: row.shippingStreet,
    },
    sellerId: row.sellerId || undefined,
    categorySlug: row.categorySlug || undefined,
    status: DB_STATUS_TO_LOCAL[row.status] || 'pending',
  };
}
