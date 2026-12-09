'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { signOut, useSession } from 'next-auth/react';
import { ArrowRight, ShieldCheck, Store, User } from 'lucide-react';
import { BrandMark } from '@/components/brand/BrandMark';
import { setRoleCookie, type ShopRole } from '@/lib/roleGate';
import { useLanguageStore } from '@/store/useLanguageStore';
import { cn } from '@/lib/utils';

const TEXT = {
  ar: {
    title: 'مرحباً بك في البسني',
    subtitle: 'اختر كيف تريد الدخول إلى المتجر:',
    admin: 'أدمن',
    adminDesc: 'إدارة المتجر والطلبات — يحتاج رمز الدخول',
    seller: 'بائع',
    sellerDesc: 'لوحة البائع ومنتجاتك — يحتاج رمز الدخول',
    customer: 'زبون',
    customerDesc: 'سجّل الدخول بحسابك للطلب عبر الواتساب ومتابعة طلباتك',
  },
  fr: {
    title: 'Bienvenue chez Elbasni',
    subtitle: 'Choisissez comment entrer dans la boutique :',
    admin: 'Admin',
    adminDesc: 'Gérer la boutique et les commandes — code requis',
    seller: 'Vendeur',
    sellerDesc: 'Votre espace vendeur et vos produits — code requis',
    customer: 'Client',
    customerDesc: 'Connectez-vous pour commander via WhatsApp et suivre vos commandes',
  },
  en: {
    title: 'Welcome to Elbasni',
    subtitle: 'Choose how you want to enter the shop:',
    admin: 'Admin',
    adminDesc: 'Manage the store and orders — access code required',
    seller: 'Seller',
    sellerDesc: 'Your seller panel and products — access code required',
    customer: 'Customer',
    customerDesc: 'Sign in to your account to order and track your orders',
  },
} as const;

/**
 * The front door of the shop: pick a role first.
 * Admin → /admin/login (code), Seller → /seller/login (code),
 * Customer → account sign-in, then the shop. (The former guest test
 * entry was removed — every visitor picks a real role.)
 */
export default function WelcomePage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { language } = useLanguageStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentLanguage = mounted ? language : 'ar';
  const t = TEXT[currentLanguage];
  const isRTL = currentLanguage === 'ar';
  const role = session?.user?.role;

  const enterAs = async (next: ShopRole) => {
    setRoleCookie(next);
    if (next === 'admin') {
      router.push(role === 'ADMIN' ? '/admin' : '/admin/login');
    } else if (next === 'seller') {
      router.push(role === 'SELLER' || role === 'ADMIN' ? '/seller' : '/seller/login');
    } else if (next === 'customer') {
      // Customer enters with an email account. Already signed in AS a
      // customer → straight to the shop. Signed in as admin/seller (or not
      // signed in at all) → the customer sign-in form.
      if (role === 'USER') {
        router.push('/');
      } else {
        if (role) {
          await signOut({ redirect: false }).catch(() => {});
        }
        router.push('/auth/signin');
      }
    }
  };

  const cards = [
    { role: 'admin' as ShopRole, icon: ShieldCheck, title: t.admin, desc: t.adminDesc },
    { role: 'seller' as ShopRole, icon: Store, title: t.seller, desc: t.sellerDesc },
    { role: 'customer' as ShopRole, icon: User, title: t.customer, desc: t.customerDesc },
  ];

  const renderRoleCard = (card: (typeof cards)[number], index: number) => {
    const Icon = card.icon;
    return (
      <button
        key={card.role}
        type="button"
        data-role={card.role}
        onClick={() => enterAs(card.role)}
        className="group relative h-full w-full animate-fade-up rounded-3xl border border-white/10 bg-white/5 p-6 text-start transition-all duration-300 hover:-translate-y-1 hover:border-primary-500/60 hover:bg-white/10 hover:shadow-2xl hover:shadow-primary-500/10 focus:outline-none focus:ring-2 focus:ring-primary-500/60"
        style={{ animationDelay: `${index * 90}ms` }}
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-500/15 text-primary-400 transition-colors group-hover:bg-primary-500 group-hover:text-neutral-950">
          <Icon className="h-6 w-6" />
        </span>
        <span className={cn('mt-4 block font-display text-xl font-bold text-white', isRTL && 'font-arabic')}>
          {card.title}
        </span>
        <span className={cn('mt-1.5 block text-sm leading-relaxed text-neutral-400', isRTL && 'font-arabic')}>
          {card.desc}
        </span>
        <span className="mt-4 block text-primary-400 transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
          <ArrowRight className="h-5 w-5 rtl:-scale-x-100" />
        </span>
      </button>
    );
  };

  return (
    <main
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-neutral-950 px-4 py-14"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(198,242,60,0.13)_0%,transparent_55%)]"
      />

      <div className="relative w-full max-w-4xl animate-fade-up">
        <div className="text-center">
          <Link href="/intro" aria-label="Elbasni" className="group inline-block">
            <BrandMark className="mx-auto h-16 w-16 transition-transform duration-300 group-hover:scale-105" />
          </Link>
          <h1
            className={cn(
              'mt-5 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl',
              isRTL && 'font-arabic'
            )}
          >
            {t.title}
          </h1>
          <p className={cn('mt-3 text-sm text-neutral-400 sm:text-base', isRTL && 'font-arabic')}>{t.subtitle}</p>
        </div>

        {/* Pyramid inside a square frame: admin on top, seller + customer below */}
        <div className="mx-auto mt-10 w-full max-w-3xl rounded-[2rem] border border-white/10 bg-white/[0.03] p-6 backdrop-blur sm:p-10">
          <div className="flex flex-col items-center gap-4">
            <div className="w-full max-w-sm">{renderRoleCard(cards[0], 0)}</div>
            <div className="grid w-full gap-4 sm:grid-cols-2">
              {renderRoleCard(cards[1], 1)}
              {renderRoleCard(cards[2], 2)}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
