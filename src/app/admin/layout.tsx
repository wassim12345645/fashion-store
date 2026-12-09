'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import {
  FolderTree,
  LayoutDashboard,
  Loader2,
  LogOut,
  Package,
  Palette,
  ShoppingBag,
  Store,
  Truck,
} from 'lucide-react';
import { BrandMark } from '@/components/brand/BrandMark';
import { IntroFooter } from '@/components/storefront/IntroChrome';
import { useLanguageStore } from '@/store/useLanguageStore';
import { cn } from '@/lib/utils';

interface AdminLayoutProps {
  children: React.ReactNode;
}

const NAV_LABELS = {
  ar: { dashboard: 'لوحة التحكم', orders: 'الطلبات', products: 'المنتجات', categories: 'التصنيفات', builder: 'منشئ الصفحات', shipping: 'الولايات والشحن' },
  fr: { dashboard: 'Tableau de bord', orders: 'Commandes', products: 'Produits', categories: 'Catégories', builder: 'Constructeur visuel', shipping: 'Wilayas & livraison' },
  en: { dashboard: 'Dashboard', orders: 'Orders', products: 'Products', categories: 'Categories', builder: 'Visual builder', shipping: 'Wilayas & shipping' },
} as const;

const UI_LABELS = {
  ar: { admin: 'الإدارة', country: 'الجزائر', language: 'اللغة', backToStore: 'العودة إلى المتجر', signOut: 'تسجيل الخروج', loading: 'جاري التحميل…' },
  fr: { admin: 'Administration', country: 'Algérie', language: 'Langue', backToStore: 'Retour à la boutique', signOut: 'Se déconnecter', loading: 'Chargement…' },
  en: { admin: 'Admin', country: 'Algeria', language: 'Language', backToStore: 'Back to the store', signOut: 'Sign out', loading: 'Loading…' },
} as const;

export default function AdminLayout({ children }: AdminLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();
  const { language, setLanguage } = useLanguageStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isLoginPage = pathname === '/admin/login';
  const isAdmin = status === 'authenticated' && session?.user?.role === 'ADMIN';

  // Guard: anything under /admin needs an ADMIN session (login page exempt).
  useEffect(() => {
    if (isLoginPage) return;
    if (status === 'unauthenticated') {
      router.replace('/admin/login');
    } else if (status === 'authenticated' && !isAdmin) {
      router.replace('/admin/login');
    }
  }, [isLoginPage, status, isAdmin, router]);

  // SSR-safe language fallback (default to 'ar' for SSR)
  const currentLanguage = mounted ? language : 'ar';
  const isRTL = currentLanguage === 'ar';
  const nav = NAV_LABELS[currentLanguage];
  const ui = UI_LABELS[currentLanguage];

  // The login page renders bare — it brings its own full-screen card.
  if (isLoginPage) {
    return <>{children}</>;
  }

  // While the session resolves (or while we redirect), show a calm loader
  // instead of flashing the dashboard.
  if (!isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-neutral-950 text-neutral-300">
        <BrandMark className="h-14 w-14 animate-pulse" />
        <Loader2 className="h-6 w-6 animate-spin text-primary-400" />
        <p className={cn('text-sm', isRTL && 'font-arabic')}>{ui.loading}</p>
      </div>
    );
  }

  const navItems = [
    { label: nav.dashboard, href: '/admin', icon: LayoutDashboard },
    { label: nav.orders, href: '/admin/orders', icon: ShoppingBag },
    { label: nav.products, href: '/admin/products', icon: Package },
    { label: nav.categories, href: '/admin/categories', icon: FolderTree },
    { label: nav.builder, href: '/admin/builder', icon: Palette },
    { label: nav.shipping, href: '/admin/shipping', icon: Truck },
  ];

  return (
    <div
      className="flex min-h-screen flex-col bg-neutral-100 text-neutral-800 md:flex-row"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Sidebar */}
      <aside className="flex w-full shrink-0 flex-col justify-between bg-neutral-950 text-white md:sticky md:top-0 md:h-screen md:w-72">
        <div>
          {/* Logo / Brand */}
          <div className="border-b border-white/10 p-6">
            <Link href="/intro" className="group flex items-center gap-3" aria-label="Elbasni">
              <BrandMark className="h-10 w-10 transition-transform duration-300 group-hover:scale-105" />
              <span className="leading-tight">
                <span className={cn('block font-display text-xl font-bold tracking-tight', isRTL && 'font-arabic')}>
                  {isRTL ? 'البسني' : 'ELBASNI'}
                </span>
                <span className="block text-[11px] font-medium uppercase tracking-widest text-primary-400">
                  {ui.admin} • {ui.country}
                </span>
              </span>
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5 p-4" aria-label="Admin">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200',
                    isActive
                      ? 'bg-primary-500 font-bold text-neutral-950 shadow-lg shadow-primary-500/20'
                      : 'text-neutral-400 hover:bg-white/5 hover:text-white'
                  )}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span className={cn(isRTL && 'font-arabic')}>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom: language switch, sign out, back to store */}
        <div className="space-y-3 border-t border-white/10 p-4">
          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span className={cn(isRTL && 'font-arabic')}>{ui.language}</span>
            <div className="flex gap-1.5">
              {(['ar', 'fr', 'en'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  aria-pressed={currentLanguage === lang}
                  className={cn(
                    'rounded-lg px-2.5 py-1 text-xs font-semibold transition-all',
                    currentLanguage === lang
                      ? 'bg-primary-500 text-neutral-950'
                      : 'text-neutral-400 hover:bg-white/10 hover:text-white',
                    lang === 'ar' && 'font-arabic'
                  )}
                >
                  {lang === 'ar' ? 'العربية' : lang.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => signOut({ callbackUrl: '/admin/login' })}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-3 py-2.5 text-xs font-semibold text-neutral-300 transition-colors hover:border-red-400/40 hover:bg-red-400/10 hover:text-red-300"
          >
            <LogOut className={cn('h-4 w-4', isRTL && '-scale-x-100')} />
            <span className={cn(isRTL && 'font-arabic')}>{ui.signOut}</span>
          </button>

          <Link
            href="/"
            className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-3 py-2.5 text-xs font-medium text-neutral-400 transition-colors hover:bg-white/5 hover:text-white"
          >
            <Store className="h-4 w-4" />
            <span className={cn(isRTL && 'font-arabic')}>{ui.backToStore}</span>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex flex-1 flex-col overflow-y-auto">
        <div className="mx-auto w-full max-w-7xl flex-1 p-6 md:p-8">{children}</div>
        <div className="bg-neutral-950">
          <IntroFooter />
        </div>
      </main>
    </div>
  );
}
