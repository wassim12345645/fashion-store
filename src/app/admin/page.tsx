'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Banknote,
  Lightbulb,
  PackageCheck,
  Plus,
  ShoppingBasket,
  Store,
  TrendingUp,
  Truck,
} from 'lucide-react';
import { useLanguageStore } from '@/store/useLanguageStore';
import { cn } from '@/lib/utils';

type Lang = 'ar' | 'fr' | 'en';
type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered';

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
    tipBody: string;
    customer: string;
    wilaya: string;
    total: string;
    status: string;
    date: string;
    ordersUnit: string;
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
    codRate: 'نسبة توصيل الدفع عند الاستلام',
    salesWeek: 'المبيعات — آخر 7 أيام',
    recentOrders: 'آخر الطلبات',
    topWilayas: 'أفضل الولايات',
    tipTitle: 'نصيحة لوجستية',
    tipBody: 'ياليدين و ZR Express يغطيان هذه الولايات الخمس بنسبة 100% مع نسبة إرجاع أقل من 6%.',
    customer: 'الزبون',
    wilaya: 'الولاية',
    total: 'المجموع',
    status: 'الحالة',
    date: 'التاريخ',
    ordersUnit: 'طلب',
    days: ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'],
    statuses: { pending: 'في الانتظار', confirmed: 'مؤكد', shipped: 'تم الشحن', delivered: 'تم التوصيل' },
  },
  fr: {
    title: 'Tableau de bord',
    subtitle: 'Performance de la boutique et suivi des commandes sur les 58 wilayas',
    newProduct: 'Nouveau produit',
    viewStore: 'Voir la boutique',
    revenue: 'Revenu total',
    orders: 'Commandes',
    avgCart: 'Panier moyen',
    codRate: 'Taux de livraison COD',
    salesWeek: 'Ventes — 7 derniers jours',
    recentOrders: 'Dernières commandes',
    topWilayas: 'Top wilayas',
    tipTitle: 'Astuce logistique',
    tipBody: 'Yalidine et ZR Express couvrent 100% de ces 5 wilayas avec un taux de retour inférieur à 6%.',
    customer: 'Client',
    wilaya: 'Wilaya',
    total: 'Total',
    status: 'Statut',
    date: 'Date',
    ordersUnit: 'cmd',
    days: ['Sam.', 'Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.'],
    statuses: { pending: 'En attente', confirmed: 'Confirmé', shipped: 'Expédié', delivered: 'Livré' },
  },
  en: {
    title: 'Dashboard',
    subtitle: 'Store performance and order tracking across all 58 wilayas',
    newProduct: 'New product',
    viewStore: 'View store',
    revenue: 'Total revenue',
    orders: 'Orders',
    avgCart: 'Average cart',
    codRate: 'COD delivery rate',
    salesWeek: 'Sales — last 7 days',
    recentOrders: 'Recent orders',
    topWilayas: 'Top wilayas',
    tipTitle: 'Shipping tip',
    tipBody: 'Yalidine and ZR Express cover these top 5 wilayas at 100% with a return rate under 6%.',
    customer: 'Customer',
    wilaya: 'Wilaya',
    total: 'Total',
    status: 'Status',
    date: 'Date',
    ordersUnit: 'orders',
    days: ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    statuses: { pending: 'Pending', confirmed: 'Confirmed', shipped: 'Shipped', delivered: 'Delivered' },
  },
};

const RECENT_ORDERS: Array<{
  id: string;
  customer: string;
  wilaya: string;
  total: string;
  status: OrderStatus;
  date: string;
}> = [
  { id: 'ELB-8831', customer: 'Amina Mansouri', wilaya: '16 - Alger', total: '18,500 DZD', status: 'pending', date: '14:20' },
  { id: 'ELB-8830', customer: 'Karim Belkacem', wilaya: '31 - Oran', total: '12,000 DZD', status: 'confirmed', date: '11:45' },
  { id: 'ELB-8829', customer: 'Fatima Zohra', wilaya: '25 - Constantine', total: '24,500 DZD', status: 'shipped', date: '18:30' },
  { id: 'ELB-8828', customer: 'Meriem Saidi', wilaya: '19 - Sétif', total: '7,800 DZD', status: 'delivered', date: '15:10' },
  { id: 'ELB-8827', customer: 'Yacine Brahimi', wilaya: '06 - Béjaïa', total: '15,200 DZD', status: 'delivered', date: '09:05' },
];

const WILAYA_PERFORMANCE = [
  { wilaya: '16 - Alger (الجزائر)', orders: 54, share: '36.5%' },
  { wilaya: '31 - Oran (وهران)', orders: 28, share: '18.9%' },
  { wilaya: '25 - Constantine (قسنطينة)', orders: 22, share: '14.8%' },
  { wilaya: '19 - Sétif (سطيف)', orders: 18, share: '12.1%' },
  { wilaya: '09 - Blida (البليدة)', orders: 14, share: '9.4%' },
];

/** Daily sales volumes (bars are relative heights). */
const WEEKLY_SALES = [42, 58, 47, 71, 64, 89, 76];

const STATUS_STYLES: Record<OrderStatus, string> = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-primary-100 text-primary-800',
  shipped: 'bg-sky-100 text-sky-800',
  delivered: 'bg-emerald-100 text-emerald-800',
};

function initials(name: string) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

export default function AdminDashboardPage() {
  const { language } = useLanguageStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // SSR-safe language fallback (default to 'ar' for SSR)
  const currentLanguage: Lang = mounted ? language : 'ar';
  const t = TEXT[currentLanguage];
  const isRTL = currentLanguage === 'ar';

  const stats = [
    { title: t.revenue, value: '1,420,000 DZD', change: '+18.4%', icon: Banknote },
    { title: t.orders, value: '148', change: '+12.5%', icon: PackageCheck },
    { title: t.avgCart, value: '9,594 DZD', change: '+4.2%', icon: ShoppingBasket },
    { title: t.codRate, value: '91.8%', change: '+3.1%', icon: Truck },
  ];

  const maxSales = Math.max(...WEEKLY_SALES);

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
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-600">
                  <TrendingUp className="h-3 w-3" />
                  {stat.change}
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

      {/* Weekly sales chart */}
      <section
        className="animate-fade-up rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-sm"
        style={{ animationDelay: '320ms' }}
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 className={cn('font-display text-lg font-semibold text-neutral-900', isRTL && 'font-arabic')}>
            {t.salesWeek}
          </h2>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-600">
            <ArrowUpRight className="h-3.5 w-3.5" />
            +18.4%
          </span>
        </div>
        <div className="flex h-40 items-end gap-3 sm:gap-5" dir="ltr">
          {WEEKLY_SALES.map((value, i) => (
            <div key={i} className="group flex flex-1 flex-col items-center gap-2">
              <span className="text-xs font-semibold text-neutral-400 opacity-0 transition-opacity group-hover:opacity-100">
                {value}
              </span>
              <div
                className={cn(
                  'animate-bar-grow w-full max-w-14 rounded-t-xl transition-all duration-300 group-hover:brightness-110',
                  i === WEEKLY_SALES.length - 1
                    ? 'bg-neutral-900'
                    : 'bg-gradient-to-t from-primary-600 to-primary-400'
                )}
                style={{ height: `${Math.round((value / maxSales) * 100)}%` }}
                title={`${t.days[i]}: ${value}`}
              />
              <span className={cn('text-[11px] font-medium text-neutral-500', isRTL && 'font-arabic')}>{t.days[i]}</span>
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
                {RECENT_ORDERS.map((order) => (
                  <tr key={order.id} className="border-b border-neutral-50 transition-colors last:border-0 hover:bg-neutral-50">
                    <td className="px-6 py-3.5 font-mono text-xs font-medium text-neutral-500">{order.id}</td>
                    <td className="px-6 py-3.5">
                      <span className="flex items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-100 text-[11px] font-bold text-primary-800">
                          {initials(order.customer)}
                        </span>
                        <span className="font-medium text-neutral-900">{order.customer}</span>
                      </span>
                    </td>
                    <td className="hidden px-6 py-3.5 text-neutral-600 md:table-cell">{order.wilaya}</td>
                    <td className="px-6 py-3.5 text-end font-semibold text-neutral-900">{order.total}</td>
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
                    <td className="px-6 py-3.5 text-end text-neutral-500">{order.date}</td>
                  </tr>
                ))}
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
          <div className="space-y-5">
            {WILAYA_PERFORMANCE.map((item) => (
              <div key={item.wilaya}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="font-medium text-neutral-700">{item.wilaya}</span>
                  <span className="text-neutral-500">
                    {item.orders} {t.ordersUnit} ({item.share})
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100">
                  <div
                    className="animate-bar-grow h-full rounded-full bg-gradient-to-l from-primary-600 to-primary-400 rtl:bg-gradient-to-r"
                    style={{ width: item.share }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex gap-3 rounded-xl border border-primary-200 bg-primary-50/60 p-4 text-xs leading-relaxed text-neutral-600">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-primary-700" />
            <p className={cn(isRTL && 'font-arabic')}>
              <strong className="text-neutral-800">{t.tipTitle}:</strong> {t.tipBody}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
