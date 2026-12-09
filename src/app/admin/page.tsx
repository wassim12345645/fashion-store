'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Banknote,
  Lightbulb,
  PackageCheck,
  Plus,
  ShoppingBasket,
  Store,
  Truck,
} from 'lucide-react';
import { useLanguageStore } from '@/store/useLanguageStore';
import { useOrdersStore, type OrderStatus } from '@/store/useOrdersStore';
import { wilayaDisplayName, communeDisplayName } from '@/lib/wilayaNames';
import { cn } from '@/lib/utils';

type Lang = 'ar' | 'fr' | 'en';

const TEXT: Record<
  Lang,
  {
    title: string;
    subtitle: string;
    newProduct: string;
    viewStore: string;
    revenue: string;
    orders: string;
    avgCart: string;
    codRate: string;
    salesWeek: string;
    recentOrders: string;
    topWilayas: string;
    tipTitle: string;
    tipBody: (cancelled: number) => string;
    customer: string;
    wilaya: string;
    total: string;
    status: string;
    date: string;
    ordersUnit: string;
    emptyOrders: string;
    emptyWilayas: string;
    days: string[];
    statuses: Record<OrderStatus, string>;
  }
> = {
  ar: {
    title: 'لوحة التحكم',
    subtitle: 'أداء المتجر ومتابعة الطلبات عبر الولايات الـ58',
    newProduct: 'منتج جديد',
    viewStore: 'عرض المتجر',
    revenue: 'المداخيل الإجمالية',
    orders: 'الطلبات',
    avgCart: 'متوسط السلة',
    codRate: 'نسبة الدفع عند الاستلام',
    salesWeek: 'المبيعات — آخر 7 أيام',
    recentOrders: 'آخر الطلبات',
    topWilayas: 'أفضل الولايات',
    tipTitle: 'ملاحظة',
    tipBody: (cancelled) =>
      cancelled > 0
        ? `${cancelled} طلب ملغي مستبعد تلقائياً من المداخيل والإحصائيات.`
        : 'الطلبات الملغية تُستبعد تلقائياً من المداخيل والإحصائيات.',
    customer: 'الزبون',
    wilaya: 'الولاية',
    total: 'المجموع',
    status: 'الحالة',
    date: 'التاريخ',
    ordersUnit: 'طلب',
    emptyOrders: 'لا توجد طلبات بعد — ستظهر هنا الطلبات الحقيقية فور شراء الزبائن من المتجر.',
    emptyWilayas: 'لا توجد بيانات بعد.',
    days: ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'],
    statuses: { pending: 'في الانتظار', confirmed: 'مؤكد', shipped: 'تم الشحن', delivered: 'تم التوصيل', cancelled: 'ملغي' },
  },
  fr: {
    title: 'Tableau de bord',
    subtitle: 'Performance de la boutique et suivi des commandes sur les 58 wilayas',
    newProduct: 'Nouveau produit',
    viewStore: 'Voir la boutique',
    revenue: 'Revenu total',
    orders: 'Commandes',
    avgCart: 'Panier moyen',
    codRate: 'Part du paiement à la livraison',
    salesWeek: 'Ventes — 7 derniers jours',
    recentOrders: 'Dernières commandes',
    topWilayas: 'Top wilayas',
    tipTitle: 'Remarque',
    tipBody: (cancelled) =>
      cancelled > 0
        ? `${cancelled} commande(s) annulée(s) exclue(s) automatiquement du revenu et des statistiques.`
        : 'Les commandes annulées sont automatiquement exclues du revenu et des statistiques.',
    customer: 'Client',
    wilaya: 'Wilaya',
    total: 'Total',
    status: 'Statut',
    date: 'Date',
    ordersUnit: 'cmd',
    emptyOrders: 'Aucune commande pour le moment — les vraies commandes apparaîtront ici dès les premiers achats.',
    emptyWilayas: 'Aucune donnée pour le moment.',
    days: ['Sam.', 'Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.'],
    statuses: { pending: 'En attente', confirmed: 'Confirmé', shipped: 'Expédié', delivered: 'Livré', cancelled: 'Annulé' },
  },
  en: {
    title: 'Dashboard',
    subtitle: 'Store performance and order tracking across all 58 wilayas',
    newProduct: 'New product',
    viewStore: 'View store',
    revenue: 'Total revenue',
    orders: 'Orders',
    avgCart: 'Average cart',
    codRate: 'Cash-on-delivery share',
    salesWeek: 'Sales — last 7 days',
    recentOrders: 'Recent orders',
    topWilayas: 'Top wilayas',
    tipTitle: 'Note',
    tipBody: (cancelled) =>
      cancelled > 0
        ? `${cancelled} cancelled order(s) automatically excluded from revenue and statistics.`
        : 'Cancelled orders are automatically excluded from revenue and statistics.',
    customer: 'Customer',
    wilaya: 'Wilaya',
    total: 'Total',
    status: 'Status',
    date: 'Date',
    ordersUnit: 'orders',
    emptyOrders: 'No orders yet — real orders will appear here as soon as customers buy from the store.',
    emptyWilayas: 'No data yet.',
    days: ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    statuses: { pending: 'Pending', confirmed: 'Confirmed', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled' },
  },
};

const STATUS_STYLES: Record<OrderStatus, string> = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-primary-100 text-primary-800',
  shipped: 'bg-sky-100 text-sky-800',
  delivered: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-red-100 text-red-800',
};

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

function money(amount: number) {
  return `${amount.toLocaleString('fr-DZ')} DZD`;
}

export default function AdminDashboardPage() {
  const { language } = useLanguageStore();
  const orders = useOrdersStore((s) => s.orders);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // SSR-safe language fallback (default to 'ar' for SSR)
  const currentLanguage: Lang = mounted ? language : 'ar';
  const t = TEXT[currentLanguage];
  const isRTL = currentLanguage === 'ar';

  // Real figures from orders placed on the store (this browser's store).
  // Cancelled orders are excluded from every counter.
  const active = orders.filter((o) => o.status !== 'cancelled');
  const cancelledCount = orders.length - active.length;
  const revenue = active.reduce((sum, o) => sum + o.total, 0);
  const ordersCount = active.length;
  const avgCart = ordersCount > 0 ? Math.round(revenue / ordersCount) : 0;
  const codCount = active.filter((o) => o.paymentMethod === 'cod').length;
  const codPct = ordersCount > 0 ? Math.round((codCount / ordersCount) * 100) : 0;

  const stats = [
    { title: t.revenue, value: money(revenue), icon: Banknote },
    { title: t.orders, value: String(ordersCount), icon: PackageCheck },
    { title: t.avgCart, value: money(avgCart), icon: ShoppingBasket },
    { title: t.codRate, value: `${codPct}%`, icon: Truck },
  ];

  // Last 7 days, one bucket per calendar day (orders only, cancelled excluded)
  const today = new Date();
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (6 - i));
    return d;
  });
  const weekValues = last7.map(
    (d) =>
      active.filter((o) => {
        const od = new Date(o.createdAt);
        return od.getFullYear() === d.getFullYear() && od.getMonth() === d.getMonth() && od.getDate() === d.getDate();
      }).length
  );
  // t.days starts on Saturday; JS getDay() starts on Sunday → shift by one.
  const weekLabels = last7.map((d) => t.days[(d.getDay() + 1) % 7]);
  const weekTotal = weekValues.reduce((a, b) => a + b, 0);
  const maxSales = Math.max(...weekValues, 1);

  // Top wilayas from active orders (grouped by wilaya code so the same
  // wilaya counts once across languages; displayed in the current language)
  const wilayaGroups = new Map<string, { code?: string; fallback: string; count: number }>();
  for (const o of active) {
    const key = o.customer.wilayaCode || o.customer.wilaya || o.customer.commune || '—';
    const g =
      wilayaGroups.get(key) ||
      { code: o.customer.wilayaCode, fallback: o.customer.wilaya || o.customer.commune || '—', count: 0 };
    g.count += 1;
    wilayaGroups.set(key, g);
  }
  const topWilayas = [...wilayaGroups.values()]
    .map((g) => ({
      wilaya: wilayaDisplayName(g.code, g.fallback, currentLanguage),
      orders: g.count,
      share: ordersCount > 0 ? (g.count / ordersCount) * 100 : 0,
    }))
    .sort((a, b) => b.orders - a.orders)
    .slice(0, 5);

  const recentOrders = orders.slice(0, 5);

  return (
    <div className="space-y-8" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="flex animate-fade-up flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className={cn('font-display text-2xl font-bold text-neutral-900 sm:text-3xl', isRTL && 'font-arabic')}>
            {t.title}
          </h1>
          <p className={cn('mt-1 text-sm text-neutral-500', isRTL && 'font-arabic')}>{t.subtitle}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 shadow-sm transition-all hover:border-neutral-300 hover:text-neutral-900"
          >
            <Store className="h-4 w-4" />
            <span className={cn(isRTL && 'font-arabic')}>{t.viewStore}</span>
          </Link>
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-4 py-2.5 text-sm font-bold text-neutral-950 shadow-md shadow-primary-500/25 transition-all hover:bg-primary-400"
          >
            <Plus className="h-4 w-4" />
            <span className={cn(isRTL && 'font-arabic')}>{t.newProduct}</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.title}
              className="group animate-fade-up rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-500/15 text-primary-700 transition-colors group-hover:bg-primary-500 group-hover:text-neutral-950">
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <div className="mt-4">
                <h3 className={cn('text-xs font-medium uppercase tracking-wider text-neutral-500', isRTL && 'font-arabic')}>
                  {stat.title}
                </h3>
                <p className="mt-1 font-display text-2xl font-bold text-neutral-900">{stat.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Weekly sales chart (real orders, last 7 days) */}
      <section
        className="animate-fade-up rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-sm"
        style={{ animationDelay: '320ms' }}
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 className={cn('font-display text-lg font-semibold text-neutral-900', isRTL && 'font-arabic')}>
            {t.salesWeek}
          </h2>
          <span className={cn('inline-flex rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-semibold text-neutral-600', isRTL && 'font-arabic')}>
            {weekTotal} {t.ordersUnit}
          </span>
        </div>
        <div className="flex h-40 items-end gap-3 sm:gap-5" dir="ltr">
          {weekValues.map((value, i) => (
            <div key={i} className="group flex flex-1 flex-col items-center gap-2">
              <span className="text-xs font-semibold text-neutral-400 opacity-0 transition-opacity group-hover:opacity-100">
                {value}
              </span>
              <div
                className={cn(
                  'animate-bar-grow w-full max-w-14 rounded-t-xl transition-all duration-300 group-hover:brightness-110',
                  i === weekValues.length - 1
                    ? 'bg-neutral-900'
                    : 'bg-gradient-to-t from-primary-600 to-primary-400'
                )}
                style={{ height: value === 0 ? '3%' : `${Math.round((value / maxSales) * 100)}%` }}
                title={`${weekLabels[i]}: ${value}`}
              />
              <span className={cn('text-[11px] font-medium text-neutral-500', isRTL && 'font-arabic')}>{weekLabels[i]}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Recent orders + top wilayas */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <section
          className="animate-fade-up overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm lg:col-span-2"
          style={{ animationDelay: '400ms' }}
        >
          <div className="border-b border-neutral-100 px-6 py-5">
            <h2 className={cn('font-display text-lg font-semibold text-neutral-900', isRTL && 'font-arabic')}>
              {t.recentOrders}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-100 text-start text-neutral-500">
                  <th className="px-6 py-3 text-start font-medium">ID</th>
                  <th className="px-6 py-3 text-start font-medium">{t.customer}</th>
                  <th className="hidden px-6 py-3 text-start font-medium md:table-cell">{t.wilaya}</th>
                  <th className="px-6 py-3 text-end font-medium">{t.total}</th>
                  <th className="px-6 py-3 text-end font-medium">{t.status}</th>
                  <th className="px-6 py-3 text-end font-medium">{t.date}</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className={cn('px-6 py-10 text-center text-neutral-500', isRTL && 'font-arabic')}>
                      {t.emptyOrders}
                    </td>
                  </tr>
                ) : (
                  recentOrders.map((order) => {
                    const cancelled = order.status === 'cancelled';
                    return (
                      <tr
                        key={order.id}
                        className={cn(
                          'border-b border-neutral-50 transition-colors last:border-0 hover:bg-neutral-50',
                          cancelled && 'opacity-60'
                        )}
                      >
                        <td className="px-6 py-3.5 font-mono text-xs font-medium text-neutral-500">{order.id}</td>
                        <td className="px-6 py-3.5">
                          <span className="flex items-center gap-3">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-100 text-[11px] font-bold text-primary-800">
                              {initials(order.customer.fullName) || '—'}
                            </span>
                            <span className="font-medium text-neutral-900">{order.customer.fullName}</span>
                          </span>
                        </td>
                        <td className="hidden px-6 py-3.5 text-neutral-600 md:table-cell">
                          {communeDisplayName(order.customer.wilayaCode, order.customer.communeCode, order.customer.commune, currentLanguage)}
                          {order.customer.wilayaCode || order.customer.wilaya ? ` — ${wilayaDisplayName(order.customer.wilayaCode, order.customer.wilaya, currentLanguage)}` : ''}
                        </td>
                        <td className="px-6 py-3.5 text-end font-semibold text-neutral-900">{money(order.total)}</td>
                        <td className="px-6 py-3.5 text-end">
                          <span
                            className={cn(
                              'inline-flex rounded-full px-2.5 py-1 text-xs font-semibold',
                              STATUS_STYLES[order.status],
                              isRTL && 'font-arabic'
                            )}
                          >
                            {t.statuses[order.status]}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-end text-neutral-500">
                          {new Date(order.createdAt).toLocaleTimeString('fr-FR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Top wilayas */}
        <section
          className="animate-fade-up rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-sm"
          style={{ animationDelay: '480ms' }}
        >
          <h2 className={cn('mb-6 font-display text-lg font-semibold text-neutral-900', isRTL && 'font-arabic')}>
            {t.topWilayas}
          </h2>
          {topWilayas.length === 0 ? (
            <p className={cn('text-sm text-neutral-500', isRTL && 'font-arabic')}>{t.emptyWilayas}</p>
          ) : (
            <div className="space-y-5">
              {topWilayas.map((item) => (
                <div key={item.wilaya}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-medium text-neutral-700">{item.wilaya}</span>
                    <span className="text-neutral-500">
                      {item.orders} {t.ordersUnit} ({item.share.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100">
                    <div
                      className={cn('animate-bar-grow h-full rounded-full from-primary-600 to-primary-400', isRTL ? 'bg-gradient-to-r' : 'bg-gradient-to-l')}
                      style={{ width: `${item.share}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-8 flex gap-3 rounded-xl border border-primary-200 bg-primary-50/60 p-4 text-xs leading-relaxed text-neutral-600">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-primary-700" />
            <p className={cn(isRTL && 'font-arabic')}>
              <strong className="text-neutral-800">{t.tipTitle}:</strong> {t.tipBody(cancelledCount)}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
