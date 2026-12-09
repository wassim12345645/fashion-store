'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, ShoppingBag, Store } from 'lucide-react';
import { useLanguageStore } from '@/store/useLanguageStore';
import { useOrdersStore, type OrderStatus, type PlacedOrder } from '@/store/useOrdersStore';
import { sellerById } from '@/lib/sellers';
import { wilayaDisplayName, communeDisplayName } from '@/lib/wilayaNames';
import { cn } from '@/lib/utils';

type Lang = 'ar' | 'fr' | 'en';

type Row = {
  id: string;
  customer: string;
  wilaya: string;
  total: number;
  status: OrderStatus;
  date: string;
  live?: boolean;
  sellerName?: string;
};

const DEMO_ORDERS: Row[] = [
  { id: 'ELB-8831', customer: 'Amina Mansouri', wilaya: '16 - Alger', total: 18500, status: 'pending', date: '14:20' },
  { id: 'ELB-8830', customer: 'Karim Belkacem', wilaya: '31 - Oran', total: 12000, status: 'confirmed', date: '11:45' },
  { id: 'ELB-8829', customer: 'Fatima Zohra', wilaya: '25 - Constantine', total: 24500, status: 'shipped', date: '18:30' },
  { id: 'ELB-8828', customer: 'Meriem Saidi', wilaya: '19 - Sétif', total: 7800, status: 'delivered', date: '15:10' },
  { id: 'ELB-8827', customer: 'Yacine Brahimi', wilaya: '06 - Béjaïa', total: 15200, status: 'delivered', date: '09:05' },
  { id: 'ELB-8826', customer: 'Sara Khelifi', wilaya: '16 - Alger', total: 9900, status: 'confirmed', date: '17:55' },
  { id: 'ELB-8825', customer: 'Mohamed Amine', wilaya: '09 - Blida', total: 21000, status: 'shipped', date: '13:40' },
  { id: 'ELB-8824', customer: 'Lina Boudiaf', wilaya: '25 - Constantine', total: 6400, status: 'cancelled', date: '10:12' },
  { id: 'ELB-8823', customer: 'Riad Hamidi', wilaya: '31 - Oran', total: 16800, status: 'pending', date: '19:02' },
  { id: 'ELB-8822', customer: 'Nesrine Ouali', wilaya: '19 - Sétif', total: 11300, status: 'delivered', date: '08:47' },
];

const TEXT: Record<
  Lang,
  {
    title: string;
    subtitle: string;
    viewStore: string;
    search: string;
    all: string;
    order: string;
    customer: string;
    wilaya: string;
    total: string;
    status: string;
    date: string;
    empty: string;
    liveTag: string;
    counts: Record<'all' | OrderStatus, string>;
    statuses: Record<OrderStatus, string>;
  }
> = {
  ar: {
    title: 'الطلبات',
    subtitle: 'متابعة كل الطلبات وتحديث حالتها في الوقت الحقيقي',
    viewStore: 'عرض المتجر',
    search: 'ابحث برقم الطلب أو الزبون...',
    all: 'الكل',
    order: 'الطلب',
    customer: 'الزبون',
    wilaya: 'الولاية',
    total: 'الإجمالي',
    status: 'الحالة',
    date: 'التاريخ',
    empty: 'لا توجد طلبات مطابقة.',
    liveTag: 'مباشر',
    counts: { all: 'كل الطلبات', pending: 'قيد الانتظار', confirmed: 'مؤكّدة', shipped: 'مشحونة', delivered: 'مُسلّمة', cancelled: 'ملغاة' },
    statuses: { pending: 'قيد الانتظار', confirmed: 'مؤكّد', shipped: 'تم الشحن', delivered: 'تم التسليم', cancelled: 'ملغى' },
  },
  fr: {
    title: 'Commandes',
    subtitle: 'Suivez toutes les commandes et mettez à jour leur statut',
    viewStore: 'Voir la boutique',
    search: 'Rechercher n° de commande ou client...',
    all: 'Toutes',
    order: 'Commande',
    customer: 'Client',
    wilaya: 'Wilaya',
    total: 'Total',
    status: 'Statut',
    date: 'Date',
    empty: 'Aucune commande correspondante.',
    liveTag: 'Direct',
    counts: { all: 'Toutes', pending: 'En attente', confirmed: 'Confirmées', shipped: 'Expédiées', delivered: 'Livrées', cancelled: 'Annulées' },
    statuses: { pending: 'En attente', confirmed: 'Confirmée', shipped: 'Expédiée', delivered: 'Livrée', cancelled: 'Annulée' },
  },
  en: {
    title: 'Orders',
    subtitle: 'Track every order and update its status in real time',
    viewStore: 'View store',
    search: 'Search order ID or customer...',
    all: 'All',
    order: 'Order',
    customer: 'Customer',
    wilaya: 'Wilaya',
    total: 'Total',
    status: 'Status',
    date: 'Date',
    empty: 'No matching orders.',
    liveTag: 'Live',
    counts: { all: 'All orders', pending: 'Pending', confirmed: 'Confirmed', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled' },
    statuses: { pending: 'Pending', confirmed: 'Confirmed', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled' },
  },
};

const STATUS_BADGES: Record<OrderStatus, string> = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-sky-100 text-sky-700',
  shipped: 'bg-indigo-100 text-indigo-700',
  delivered: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
};

const STATUS_OPTIONS: OrderStatus[] = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

function dzd(amount: number) {
  return `${amount.toLocaleString('fr-DZ')} DZD`;
}

export default function AdminOrdersPage() {
  const { language } = useLanguageStore();
  const storeOrders = useOrdersStore((s) => s.orders);
  const updateOrderStatus = useOrdersStore((s) => s.updateOrderStatus);
  const [dbOrders, setDbOrders] = useState<PlacedOrder[]>([]);

  // Merge in DB orders (email-cancelled / other-device orders show here too)
  useEffect(() => {
    fetch('/api/orders')
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (j?.orders) setDbOrders(j.orders);
      })
      .catch(() => {});
  }, []);
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | OrderStatus>('all');
  const [overrides, setOverrides] = useState<Record<string, OrderStatus>>({});

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentLanguage: Lang = mounted && (language === 'fr' || language === 'en') ? language : 'ar';
  const t = TEXT[currentLanguage];
  const isRTL = currentLanguage === 'ar';

  // DB orders first (DB wins on duplicates), then browser-local, then demo.
  const rows: Row[] = useMemo(() => {
    const fmtDate = (iso: string) =>
      new Date(iso).toLocaleString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    const dbRows: Row[] = dbOrders.map((order) => ({
      id: order.id,
      customer: order.customer.fullName || '—',
      wilaya: `${communeDisplayName(order.customer.wilayaCode, order.customer.communeCode, order.customer.commune, currentLanguage)} — ${wilayaDisplayName(order.customer.wilayaCode, order.customer.wilaya, currentLanguage)}`,
      total: order.total,
      status: order.status,
      date: fmtDate(order.createdAt),
      live: true,
      sellerName: sellerById(order.sellerId)?.name,
    }));
    const dbIds = new Set(dbOrders.map((o) => o.id));
    const localRows: Row[] = storeOrders
      .filter((order) => !dbIds.has(order.id))
      .map((order) => ({
        id: order.id,
        customer: order.customer.fullName || '—',
        wilaya: `${communeDisplayName(order.customer.wilayaCode, order.customer.communeCode, order.customer.commune, currentLanguage)} — ${wilayaDisplayName(order.customer.wilayaCode, order.customer.wilaya, currentLanguage)}`,
        total: order.total,
        status: order.status,
        date: fmtDate(order.createdAt),
        live: true,
        sellerName: sellerById(order.sellerId)?.name,
      }));
    return [...dbRows, ...localRows, ...DEMO_ORDERS];
  }, [storeOrders, dbOrders]);

  // Live orders take their status from the store (persisted); demo rows
  // keep a local override so the demo history stays untouched.
  const withStatus = (row: Row): Row => ({
    ...row,
    status: row.live ? row.status : (overrides[row.id] ?? row.status),
  });

  const visible = rows
    .map(withStatus)
    .filter((row) => (filter === 'all' ? true : row.status === filter))
    .filter((row) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        row.id.toLowerCase().includes(q) ||
        row.customer.toLowerCase().includes(q) ||
        row.wilaya.toLowerCase().includes(q)
      );
    });

  const counts = rows.reduce(
    (acc, row) => {
      const status = row.live ? row.status : (overrides[row.id] ?? row.status);
      acc[status] = (acc[status] ?? 0) + 1;
      return acc;
    },
    {} as Record<OrderStatus, number>
  );

  const chips: Array<{ key: 'all' | OrderStatus; label: string; count: number }> = [
    { key: 'all', label: t.counts.all, count: rows.length },
    ...STATUS_OPTIONS.map((status) => ({ key: status, label: t.counts[status], count: counts[status] ?? 0 })),
  ];

  const setStatus = (id: string, status: OrderStatus, live?: boolean) => {
    if (live) {
      updateOrderStatus(id, status);
      setDbOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
      fetch('/api/orders/status', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id, status }),
      }).catch(() => {});
    } else {
      setOverrides((prev) => ({ ...prev, [id]: status }));
    }
  };

  return (
    <div className="space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="flex animate-fade-up flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className={cn('font-display text-2xl font-bold text-neutral-900 sm:text-3xl', isRTL && 'font-arabic')}>
            {t.title}
          </h1>
          <p className={cn('mt-1 text-sm text-neutral-500', isRTL && 'font-arabic')}>{t.subtitle}</p>
        </div>
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 shadow-sm transition-all hover:border-neutral-300 hover:text-neutral-900"
        >
          <Store className="h-4 w-4" />
          <span className={cn(isRTL && 'font-arabic')}>{t.viewStore}</span>
        </Link>
      </div>

      {/* Search + filters */}
      <div className="animate-fade-up space-y-4 rounded-2xl border border-neutral-200/80 bg-white p-4 shadow-sm sm:p-5">
        <div className="relative">
          <Search className={cn('pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400', isRTL ? 'right-3.5' : 'left-3.5')} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.search}
            aria-label={t.search}
            className={cn(
              'w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2.5 text-sm text-neutral-800 outline-none transition-all placeholder:text-neutral-400 focus:border-primary-500 focus:bg-white focus:ring-2 focus:ring-primary-500/20',
              isRTL ? 'pr-10 font-arabic' : 'pl-10'
            )}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {chips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => setFilter(chip.key)}
              aria-pressed={filter === chip.key}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all',
                filter === chip.key
                  ? 'bg-neutral-900 text-white shadow-md'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200',
                isRTL && 'font-arabic'
              )}
            >
              {chip.label}
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-[10px] font-bold',
                  filter === chip.key ? 'bg-white/20 text-white' : 'bg-white text-neutral-500'
                )}
              >
                {chip.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="animate-fade-up overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 text-start">
                <th className={cn('px-5 py-3 text-start text-xs font-semibold uppercase tracking-wider text-neutral-500', isRTL && 'font-arabic')}>
                  {t.order}
                </th>
                <th className={cn('px-5 py-3 text-start text-xs font-semibold uppercase tracking-wider text-neutral-500', isRTL && 'font-arabic')}>
                  {t.customer}
                </th>
                <th className={cn('hidden px-5 py-3 text-start text-xs font-semibold uppercase tracking-wider text-neutral-500 sm:table-cell', isRTL && 'font-arabic')}>
                  {t.wilaya}
                </th>
                <th className={cn('hidden px-5 py-3 text-start text-xs font-semibold uppercase tracking-wider text-neutral-500 md:table-cell', isRTL && 'font-arabic')}>
                  {t.date}
                </th>
                <th className={cn('px-5 py-3 text-start text-xs font-semibold uppercase tracking-wider text-neutral-500', isRTL && 'font-arabic')}>
                  {t.total}
                </th>
                <th className={cn('px-5 py-3 text-start text-xs font-semibold uppercase tracking-wider text-neutral-500', isRTL && 'font-arabic')}>
                  {t.status}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {visible.map((row) => (
                <tr key={row.id} className="transition-colors hover:bg-neutral-50/70">
                  <td className="px-5 py-3.5">
                    <span className="font-mono text-xs font-bold text-neutral-900">{row.id}</span>
                    {row.live && (
                      <span className={cn('ms-2 rounded-full bg-primary-50 px-2 py-0.5 text-[10px] font-bold text-primary-700', isRTL && 'font-arabic')}>
                        {t.liveTag}
                      </span>
                    )}
                  </td>
                  <td className={cn('px-5 py-3.5 font-medium text-neutral-800', isRTL && 'font-arabic')}>
                    {row.customer}
                    {row.sellerName && (
                      <span className="mt-0.5 block text-[11px] font-semibold text-primary-700">
                        {row.sellerName}
                      </span>
                    )}
                  </td>
                  <td className={cn('hidden px-5 py-3.5 text-neutral-600 sm:table-cell', isRTL && 'font-arabic')}>{row.wilaya}</td>
                  <td className="hidden px-5 py-3.5 text-neutral-500 md:table-cell">{row.date}</td>
                  <td className="px-5 py-3.5 font-semibold text-neutral-900">{dzd(row.total)}</td>
                  <td className="px-5 py-3.5">
                    <select
                      value={row.status}
                      onChange={(e) => setStatus(row.id, e.target.value as OrderStatus, row.live)}
                      aria-label={`${row.id} — ${t.status}`}
                      className={cn(
                        'cursor-pointer rounded-full border-0 px-2.5 py-1 text-xs font-semibold outline-none ring-1 ring-transparent transition-all focus:ring-primary-400',
                        STATUS_BADGES[row.status],
                        isRTL && 'font-arabic'
                      )}
                    >
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status} className="bg-white text-neutral-800">
                          {t.statuses[status]}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {visible.length === 0 && (
          <div className="flex flex-col items-center gap-3 px-5 py-14 text-center">
            <ShoppingBag className="h-10 w-10 text-neutral-300" />
            <p className={cn('text-sm text-neutral-500', isRTL && 'font-arabic')}>{t.empty}</p>
          </div>
        )}
      </div>
    </div>
  );
}
