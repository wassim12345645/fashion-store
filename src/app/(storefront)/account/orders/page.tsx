'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PackageOpen, ArrowRight } from 'lucide-react';
import { useLanguageStore } from '@/store/useLanguageStore';
import { useOrdersStore, PlacedOrder, OrderStatus } from '@/store/useOrdersStore';
import { formatPrice } from '@/lib/utils';
import { wilayaDisplayName, communeDisplayName } from '@/lib/wilayaNames';

const TEXT: Record<
  'ar' | 'fr' | 'en',
  {
    title: string;
    lead: string;
    empty: string;
    emptyCta: string;
    order: string;
    placedOn: string;
    total: string;
    items: string;
    qty: string;
    shipTo: string;
    payment: string;
    backToShop: string;
    cancelBtn: string;
    cancelConfirm: string;
    cancelYes: string;
    cancelNo: string;
    statuses: Record<OrderStatus, string>;
    paymentLabels: { cod: string; whatsapp: string };
  }
> = {
  ar: {
    title: 'طلباتي',
    lead: 'تابع طلباتك وحالتها من هذه الصفحة.',
    empty: 'لا توجد طلبات بعد.',
    emptyCta: 'ابدأ التسوق',
    order: 'طلب',
    placedOn: 'تاريخ الطلب',
    total: 'الإجمالي',
    items: 'المنتجات',
    qty: 'الكمية',
    shipTo: 'التوصيل إلى',
    payment: 'طريقة الدفع',
    backToShop: 'العودة إلى المتجر',
    cancelBtn: 'إلغاء الطلب',
    cancelConfirm: 'هل أنت متأكد من إلغاء هذا الطلب؟',
    cancelYes: 'نعم، إلغاء',
    cancelNo: 'تراجع',
    statuses: {
      pending: 'قيد الانتظار',
      confirmed: 'مؤكّد',
      shipped: 'تم الشحن',
      delivered: 'تم التسليم',
      cancelled: 'ملغى',
    },
    paymentLabels: { cod: 'الدفع عند الاستلام', whatsapp: 'الطلب عبر الواتساب' },
  },
  fr: {
    title: 'Mes commandes',
    lead: 'Suivez vos commandes et leur statut depuis cette page.',
    empty: 'Aucune commande pour le moment.',
    emptyCta: 'Commencer mes achats',
    order: 'Commande',
    placedOn: 'Date de commande',
    total: 'Total',
    items: 'Articles',
    qty: 'Qté',
    shipTo: 'Livraison à',
    payment: 'Mode de paiement',
    backToShop: 'Retour à la boutique',
    cancelBtn: 'Annuler la commande',
    cancelConfirm: 'Confirmer l’annulation de cette commande ?',
    cancelYes: 'Oui, annuler',
    cancelNo: 'Retour',
    statuses: {
      pending: 'En attente',
      confirmed: 'Confirmée',
      shipped: 'Expédiée',
      delivered: 'Livrée',
      cancelled: 'Annulée',
    },
    paymentLabels: { cod: 'Paiement à la livraison', whatsapp: 'Commande via WhatsApp' },
  },
  en: {
    title: 'My Orders',
    lead: 'Track your orders and their status from this page.',
    empty: 'No orders yet.',
    emptyCta: 'Start shopping',
    order: 'Order',
    placedOn: 'Placed on',
    total: 'Total',
    items: 'Items',
    qty: 'Qty',
    shipTo: 'Ship to',
    payment: 'Payment',
    backToShop: 'Back to the store',
    cancelBtn: 'Cancel order',
    cancelConfirm: 'Are you sure you want to cancel this order?',
    cancelYes: 'Yes, cancel',
    cancelNo: 'Keep order',
    statuses: {
      pending: 'Pending',
      confirmed: 'Confirmed',
      shipped: 'Shipped',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
    },
    paymentLabels: { cod: 'Cash on delivery', whatsapp: 'Order via WhatsApp' },
  },
};

const STATUS_STYLES: Record<OrderStatus, string> = {
  pending: 'bg-amber-100 text-amber-700 ring-amber-200',
  confirmed: 'bg-sky-100 text-sky-700 ring-sky-200',
  shipped: 'bg-indigo-100 text-indigo-700 ring-indigo-200',
  delivered: 'bg-emerald-100 text-emerald-700 ring-emerald-200',
  cancelled: 'bg-red-100 text-red-700 ring-red-200',
};

function formatDate(iso: string, lang: 'ar' | 'fr' | 'en') {
  const locale = lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-FR' : 'en-GB';
  try {
    return new Date(iso).toLocaleString(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export default function AccountOrdersPage() {
  const { language } = useLanguageStore();
  const orders = useOrdersStore((s) => s.orders);
  const updateOrderStatus = useOrdersStore((s) => s.updateOrderStatus);
  const [mounted, setMounted] = useState(false);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  // Cancel from the website: update the local order now, and tell the DB
  // (best-effort — the token comes from this browser's stored order).
  const cancelOrder = (order: PlacedOrder) => {
    updateOrderStatus(order.id, 'cancelled');
    setConfirmingId(null);
    fetch('/api/orders/cancel', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ orderId: order.id, token: order.cancelToken || '' }),
    }).catch(() => {});
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  const lang: 'ar' | 'fr' | 'en' = language === 'fr' || language === 'en' ? language : 'ar';
  const t = TEXT[lang];
  const isRTL = lang === 'ar';

  // The store persists to localStorage, so render a calm loader until hydration
  if (!mounted) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" dir={isRTL ? 'rtl' : 'ltr'}>
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
        <span className="sr-only">…</span>
      </div>
    );
  }

  return (
    <div className="min-h-[70vh] bg-neutral-50" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <header className="mb-8">
          <h1 className={`text-3xl font-display font-bold text-neutral-900 ${isRTL ? 'font-arabic' : ''}`}>
            {t.title}
          </h1>
          <p className={`mt-2 text-neutral-500 ${isRTL ? 'font-arabic' : ''}`}>{t.lead}</p>
        </header>

        {orders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-12 text-center">
            <PackageOpen className="mx-auto h-12 w-12 text-neutral-300" />
            <p className={`mt-4 text-lg font-medium text-neutral-600 ${isRTL ? 'font-arabic' : ''}`}>
              {t.empty}
            </p>
            <Link
              href="/products"
              className={`mt-6 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-700 ${isRTL ? 'font-arabic' : ''}`}
            >
              {t.emptyCta}
              <ArrowRight className={`h-4 w-4 ${isRTL ? 'rotate-180' : ''}`} />
            </Link>
          </div>
        ) : (
          <ul className="space-y-6">
            {orders.map((order: PlacedOrder) => (
              <li key={order.id} className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
                {/* Header row */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 bg-neutral-50/70 px-5 py-4">
                  <div>
                    <p className={`font-mono text-sm font-bold text-neutral-900 ${isRTL ? 'font-arabic' : ''}`}>
                      {t.order} {order.id}
                    </p>
                    <p className={`mt-0.5 text-xs text-neutral-500 ${isRTL ? 'font-arabic' : ''}`}>
                      {t.placedOn}: {formatDate(order.createdAt, lang)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${STATUS_STYLES[order.status]} ${isRTL ? 'font-arabic' : ''}`}
                  >
                    {t.statuses[order.status]}
                  </span>
                </div>

                {/* Items */}
                <div className="px-5 py-4">
                  <p className={`mb-3 text-xs font-semibold uppercase tracking-wide text-neutral-400 ${isRTL ? 'font-arabic' : ''}`}>
                    {t.items}
                  </p>
                  <ul className="divide-y divide-neutral-100">
                    {order.items.map((line, idx) => (
                      <li key={idx} className="flex items-center justify-between gap-4 py-3">
                        <div className="min-w-0">
                          <p className={`truncate text-sm font-medium text-neutral-800 ${isRTL ? 'font-arabic' : ''}`}>
                            {line.name}
                          </p>
                          <p className="mt-0.5 text-xs text-neutral-500">
                            {line.size} · {line.color}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-4">
                          <span className={`text-xs text-neutral-500 ${isRTL ? 'font-arabic' : ''}`}>
                            {t.qty} × {line.quantity}
                          </span>
                          <span className="text-sm font-semibold text-neutral-900">
                            {formatPrice(line.price * line.quantity, lang)}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Footer: totals + delivery + payment */}
                <div className="grid gap-4 border-t border-neutral-100 bg-neutral-50/50 px-5 py-4 sm:grid-cols-2">
                  <div className={`text-sm text-neutral-600 ${isRTL ? 'font-arabic' : ''}`}>
                    <span className="block text-xs font-semibold uppercase tracking-wide text-neutral-400">
                      {t.shipTo}
                    </span>
                    <span className="mt-1 block">
                      {order.customer.fullName} — {communeDisplayName(order.customer.wilayaCode, order.customer.communeCode, order.customer.commune, lang)}
                      {order.customer.wilayaCode || order.customer.wilaya ? `, ${wilayaDisplayName(order.customer.wilayaCode, order.customer.wilaya, lang)}` : ''}
                    </span>
                    <span className="mt-0.5 block text-neutral-500">{order.customer.phone}</span>
                  </div>
                  <div className={`text-sm text-neutral-600 sm:text-end ${isRTL ? 'font-arabic' : ''}`}>
                    <span className="block text-xs font-semibold uppercase tracking-wide text-neutral-400">
                      {t.payment}
                    </span>
                    <span className="mt-1 block">{t.paymentLabels[order.paymentMethod]}</span>
                    <span className="mt-1 block text-lg font-bold text-neutral-900">
                      {t.total}: {formatPrice(order.total, lang)}
                    </span>
                  </div>
                </div>

                {/* Cancel (pre-shipment orders only) */}
                {(order.status === 'pending' || order.status === 'confirmed') && (
                  <div className="border-t border-neutral-100 px-5 py-4">
                    {confirmingId === order.id ? (
                      <div className="flex flex-wrap items-center gap-3">
                        <p className={`text-sm font-medium text-neutral-700 ${isRTL ? 'font-arabic' : ''}`}>
                          {t.cancelConfirm}
                        </p>
                        <button
                          type="button"
                          onClick={() => cancelOrder(order)}
                          className={`rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 ${isRTL ? 'font-arabic' : ''}`}
                        >
                          {t.cancelYes}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmingId(null)}
                          className={`rounded-lg border border-neutral-200 px-4 py-2 text-sm font-semibold text-neutral-600 transition-colors hover:bg-neutral-50 ${isRTL ? 'font-arabic' : ''}`}
                        >
                          {t.cancelNo}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmingId(order.id)}
                        className={`rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 ${isRTL ? 'font-arabic' : ''}`}
                      >
                        {t.cancelBtn}
                      </button>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-8 text-center">
          <Link
            href="/"
            className={`text-sm font-medium text-primary-600 hover:text-primary-700 ${isRTL ? 'font-arabic' : ''}`}
          >
            {t.backToShop}
          </Link>
        </div>
      </div>
    </div>
  );
}
