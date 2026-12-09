'use client';

import { useEffect, useMemo, useState, type ComponentType } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { Banknote, Loader2, LogOut, Package, ShoppingBag, Store, Truck } from 'lucide-react';
import { BrandMark } from '@/components/brand/BrandMark';
import { clearRoleCookie } from '@/lib/roleGate';
import { useLanguageStore } from '@/store/useLanguageStore';
import { useOrdersStore, type OrderStatus, type PlacedOrder } from '@/store/useOrdersStore';
import productService from '@/services/productService';
import { cn } from '@/lib/utils';

const TEXT = {
  ar: {
    title: 'لوحة البائع',
    subtitle: 'منتجاتك وطلباتك في متجر البسني',
    products: 'منتجاتي المنشورة',
    toFulfil: 'طلبات بانتظار التحضير',
    revenue: 'مداخيل هذا الشهر',
    viewStore: 'عرض المتجر',
    signOut: 'تسجيل الخروج',
    ordersTitle: 'الطلبات',
    ordersHint: 'حدّث حالة كل طلب — «تم التسليم» تعني أن السلعة وصلت للزبون وتظهر في لوحة الأدمن مباشرة.',
    customer: 'الزبون',
    wilaya: 'الولاية',
    items: 'المنتجات',
    total: 'المجموع',
    status: 'الحالة',
    emptyOrders: 'لا توجد طلبات بعد.',
    statuses: { pending: 'في الانتظار', confirmed: 'مؤكد', shipped: 'تم الشحن', delivered: 'تم التسليم', cancelled: 'ملغي' },
  },
  fr: {
    title: 'Espace vendeur',
    subtitle: 'Vos produits et commandes sur Elbasni',
    products: 'Produits publiés',
    toFulfil: 'Commandes à préparer',
    revenue: 'Revenu du mois',
    viewStore: 'Voir la boutique',
    signOut: 'Se déconnecter',
    ordersTitle: 'Commandes',
    ordersHint: 'Mettez à jour le statut de chaque commande — « Livrée » signifie que le colis est arrivé chez le client et apparaît immédiatement dans l\'admin.',
    customer: 'Client',
    wilaya: 'Wilaya',
    items: 'Articles',
    total: 'Total',
    status: 'Statut',
    emptyOrders: 'Aucune commande pour le moment.',
    statuses: { pending: 'En attente', confirmed: 'Confirmée', shipped: 'Expédiée', delivered: 'Livrée', cancelled: 'Annulée' },
  },
  en: {
    title: 'Seller panel',
    subtitle: 'Your products and orders on Elbasni',
    products: 'Published products',
    toFulfil: 'Orders to prepare',
    revenue: 'Revenue this month',
    viewStore: 'View store',
    signOut: 'Sign out',
    ordersTitle: 'Orders',
    ordersHint: 'Update each order\'s status — "Delivered" means the goods reached the customer and shows up in the admin panel right away.',
    customer: 'Customer',
    wilaya: 'Wilaya',
    items: 'Items',
    total: 'Total',
    status: 'Status',
    emptyOrders: 'No orders yet.',
    statuses: { pending: 'Pending', confirmed: 'Confirmed', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled' },
  },
} as const;

const STATUS_BADGES: Record<OrderStatus, string> = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-sky-100 text-sky-700',
  shipped: 'bg-indigo-100 text-indigo-700',
  delivered: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
};

const STATUS_OPTIONS: OrderStatus[] = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

/** Seller home — guarded to SELLER (or ADMIN) sessions. Real orders + stats. */
export default function SellerPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { language } = useLanguageStore();
  const localOrders = useOrdersStore((s) => s.orders);
  const updateOrderStatus = useOrdersStore((s) => s.updateOrderStatus);
  const [mounted, setMounted] = useState(false);
  const [dbOrders, setDbOrders] = useState<PlacedOrder[]>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const role = session?.user?.role;
  const isSeller = status === 'authenticated' && (role === 'SELLER' || role === 'ADMIN');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/seller/login');
    } else if (status === 'authenticated' && !isSeller) {
      router.replace('/seller/login');
    }
  }, [status, isSeller, router]);

  // Merge DB orders (source of truth across devices) with this browser's
  // local orders; DB wins on duplicates.
  useEffect(() => {
    if (!isSeller) return;
    fetch('/api/orders')
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (j?.orders) setDbOrders(j.orders);
      })
      .catch(() => {});
  }, [isSeller]);

  const merged = useMemo(() => {
    const byId = new Map<string, PlacedOrder>();
    for (const o of localOrders) byId.set(o.id, o);
    for (const o of dbOrders) byId.set(o.id, o);
    return [...byId.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [localOrders, dbOrders]);

  const currentLanguage = mounted && (language === 'fr' || language === 'en') ? language : 'ar';
  const t = TEXT[currentLanguage];
  const isRTL = currentLanguage === 'ar';

  const setStatus = (id: string, next: OrderStatus) => {
    updateOrderStatus(id, next);
    setDbOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: next } : o)));
    fetch('/api/orders/status', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id, status: next }),
    }).catch(() => {});
  };

  if (!isSeller) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-neutral-950 text-neutral-300">
        <BrandMark className="h-14 w-14 animate-pulse" />
        <Loader2 className="h-6 w-6 animate-spin text-primary-400" />
      </div>
    );
  }

  const publishedCount = productService
    .getMockProducts()
    .products.filter((p) => p.details.status === 'active').length;
  const toFulfil = merged.filter((o) => o.status === 'pending' || o.status === 'confirmed').length;
  const revenue = merged.filter((o) => o.status !== 'cancelled').reduce((sum, o) => sum + o.total, 0);

  const stats: Array<{ label: string; value: string; icon: ComponentType<{ className?: string }> }> = [
    { label: t.products, value: String(publishedCount), icon: Package },
    { label: t.toFulfil, value: String(toFulfil), icon: ShoppingBag },
    { label: t.revenue, value: `${revenue.toLocaleString('fr-DZ')} DZD`, icon: Banknote },
  ];

  const handleSignOut = () => {
    clearRoleCookie();
    signOut({ callbackUrl: '/welcome' });
  };

  return (
    <main dir={isRTL ? 'rtl' : 'ltr'} className="min-h-screen bg-neutral-100">
      <header className="border-b border-white/10 bg-neutral-950 text-white">
        <div className="container-custom flex items-center justify-between py-4">
          <Link href="/intro" className="group flex items-center gap-3" aria-label="Elbasni">
            <BrandMark className="h-10 w-10 transition-transform duration-300 group-hover:scale-105" />
            <span className="leading-tight">
              <span className={cn('block font-display text-lg font-bold', isRTL && 'font-arabic')}>
                {isRTL ? 'البسني' : 'Elbasni'}
              </span>
              <span className="block text-[11px] font-medium uppercase tracking-widest text-primary-400">
                {t.title}
              </span>
            </span>
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-3.5 py-2 text-xs font-semibold text-neutral-300 transition-colors hover:border-red-400/40 hover:bg-red-400/10 hover:text-red-300"
          >
            <LogOut className="h-4 w-4 rtl:-scale-x-100" />
            <span className={cn(isRTL && 'font-arabic')}>{t.signOut}</span>
          </button>
        </div>
      </header>

      <div className="container-custom space-y-8 py-10">
        <div className="animate-fade-up">
          <h1 className={cn('font-display text-3xl font-bold text-neutral-900', isRTL && 'font-arabic')}>{t.title}</h1>
          <p className={cn('mt-1 text-sm text-neutral-500', isRTL && 'font-arabic')}>{t.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="animate-fade-up rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-500/15 text-primary-700">
                  <Icon className="h-5 w-5" />
                </span>
                <p className={cn('mt-4 text-xs font-medium uppercase tracking-wider text-neutral-500', isRTL && 'font-arabic')}>
                  {stat.label}
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-neutral-900">{stat.value}</p>
              </div>
            );
          })}
        </div>

        {/* Orders — seller updates status (delivered = goods reached customer) */}
        <section
          className="animate-fade-up overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm"
          style={{ animationDelay: '260ms' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 px-6 py-5">
            <div>
              <h2 className={cn('flex items-center gap-2 font-display text-lg font-semibold text-neutral-900', isRTL && 'font-arabic')}>
                <Truck className="h-5 w-5 text-primary-600" />
                {t.ordersTitle}
              </h2>
              <p className={cn('mt-1 max-w-xl text-xs text-neutral-500', isRTL && 'font-arabic')}>{t.ordersHint}</p>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 shadow-sm transition-all hover:border-neutral-300 hover:text-neutral-900"
            >
              <Store className="h-4 w-4" />
              <span className={cn(isRTL && 'font-arabic')}>{t.viewStore}</span>
            </Link>
          </div>

          {merged.length === 0 ? (
            <p className={cn('px-6 py-12 text-center text-sm text-neutral-500', isRTL && 'font-arabic')}>
              {t.emptyOrders}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-neutral-100 bg-neutral-50 text-neutral-500">
                    <th className="px-6 py-3 text-start font-medium">ID</th>
                    <th className={cn('px-6 py-3 text-start font-medium', isRTL && 'font-arabic')}>{t.customer}</th>
                    <th className={cn('hidden px-6 py-3 text-start font-medium md:table-cell', isRTL && 'font-arabic')}>{t.wilaya}</th>
                    <th className={cn('hidden px-6 py-3 text-start font-medium lg:table-cell', isRTL && 'font-arabic')}>{t.items}</th>
                    <th className={cn('px-6 py-3 text-end font-medium', isRTL && 'font-arabic')}>{t.total}</th>
                    <th className={cn('px-6 py-3 text-end font-medium', isRTL && 'font-arabic')}>{t.status}</th>
                  </tr>
                </thead>
                <tbody>
                  {merged.map((order) => (
                    <tr key={order.id} className="border-b border-neutral-50 transition-colors last:border-0 hover:bg-neutral-50">
                      <td className="px-6 py-3.5 font-mono text-xs font-medium text-neutral-500">{order.id}</td>
                      <td className="px-6 py-3.5">
                        <span className={cn('block font-medium text-neutral-900', isRTL && 'font-arabic')}>
                          {order.customer.fullName}
                        </span>
                        <span className="block text-xs text-neutral-500">{order.customer.phone}</span>
                      </td>
                      <td className={cn('hidden px-6 py-3.5 text-neutral-600 md:table-cell', isRTL && 'font-arabic')}>
                        {order.customer.commune}
                        {order.customer.wilaya ? ` — ${order.customer.wilaya}` : ''}
                      </td>
                      <td className={cn('hidden px-6 py-3.5 text-neutral-600 lg:table-cell', isRTL && 'font-arabic')}>
                        {order.items[0] ? `${order.items[0].name} ×${order.items.reduce((s, i) => s + i.quantity, 0)}` : '—'}
                      </td>
                      <td className="px-6 py-3.5 text-end font-semibold text-neutral-900">
                        {order.total.toLocaleString('fr-DZ')} DZD
                      </td>
                      <td className="px-6 py-3.5 text-end">
                        <select
                          value={order.status}
                          onChange={(e) => setStatus(order.id, e.target.value as OrderStatus)}
                          aria-label={`${order.id} — ${t.status}`}
                          className={cn(
                            'cursor-pointer rounded-full border-0 px-2.5 py-1 text-xs font-semibold outline-none ring-1 ring-transparent transition-all focus:ring-primary-400',
                            STATUS_BADGES[order.status],
                            isRTL && 'font-arabic'
                          )}
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s} className="bg-white text-neutral-800">
                              {t.statuses[s]}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
