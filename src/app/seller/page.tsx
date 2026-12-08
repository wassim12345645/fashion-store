'use client';

import { useEffect, useState, type ComponentType } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { Banknote, Loader2, LogOut, Package, ShoppingBag, Store } from 'lucide-react';
import { BrandMark } from '@/components/brand/BrandMark';
import { clearRoleCookie } from '@/lib/roleGate';
import { useLanguageStore } from '@/store/useLanguageStore';
import { cn } from '@/lib/utils';

const TEXT = {
  ar: {
    title: 'لوحة البائع',
    subtitle: 'منتجاتك وطلباتك في متجر البسني',
    products: 'منتجاتي المنشورة',
    toFulfil: 'طلبات بانتظار التحضير',
    revenue: 'مداخيل هذا الشهر',
    noteTitle: 'لوحة البائع قيد التحضير',
    noteBody: 'أنت مسجّل الآن كبائع. إدارة المنتجات والمخزون والشحن ستظهر هنا قريباً — في الوقت الحالي يمكنك تصفح المتجر.',
    viewStore: 'عرض المتجر',
    signOut: 'تسجيل الخروج',
  },
  fr: {
    title: 'Espace vendeur',
    subtitle: 'Vos produits et commandes sur Elbasni',
    products: 'Produits publiés',
    toFulfil: 'Commandes à préparer',
    revenue: 'Revenu du mois',
    noteTitle: 'Espace vendeur en préparation',
    noteBody: 'Vous êtes connecté en tant que vendeur. La gestion des produits, du stock et des livraisons arrive bientôt ici — vous pouvez déjà parcourir la boutique.',
    viewStore: 'Voir la boutique',
    signOut: 'Se déconnecter',
  },
  en: {
    title: 'Seller panel',
    subtitle: 'Your products and orders on Elbasni',
    products: 'Published products',
    toFulfil: 'Orders to prepare',
    revenue: 'Revenue this month',
    noteTitle: 'Seller panel coming soon',
    noteBody: 'You are signed in as a seller. Product, stock and shipping management will live here soon — for now you can browse the shop.',
    viewStore: 'View store',
    signOut: 'Sign out',
  },
} as const;

/** Seller home — guarded to SELLER (or ADMIN) sessions. */
export default function SellerPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { language } = useLanguageStore();
  const [mounted, setMounted] = useState(false);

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

  const currentLanguage = mounted ? language : 'ar';
  const t = TEXT[currentLanguage];
  const isRTL = currentLanguage === 'ar';

  if (!isSeller) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-neutral-950 text-neutral-300">
        <BrandMark className="h-14 w-14 animate-pulse" />
        <Loader2 className="h-6 w-6 animate-spin text-primary-400" />
      </div>
    );
  }

  const stats: Array<{ label: string; value: string; icon: ComponentType<{ className?: string }> }> = [
    { label: t.products, value: '12', icon: Package },
    { label: t.toFulfil, value: '7', icon: ShoppingBag },
    { label: t.revenue, value: '96,400 DZD', icon: Banknote },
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

        <section
          className="animate-fade-up rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-sm"
          style={{ animationDelay: '260ms' }}
        >
          <h2 className={cn('font-display text-lg font-semibold text-neutral-900', isRTL && 'font-arabic')}>
            {t.noteTitle}
          </h2>
          <p className={cn('mt-2 max-w-xl text-sm leading-relaxed text-neutral-500', isRTL && 'font-arabic')}>
            {t.noteBody}
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary-500 px-4 py-2.5 text-sm font-bold text-neutral-950 shadow-md shadow-primary-500/25 transition-all hover:bg-primary-400"
          >
            <Store className="h-4 w-4" />
            <span className={cn(isRTL && 'font-arabic')}>{t.viewStore}</span>
          </Link>
        </section>
      </div>
    </main>
  );
}
