'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguageStore } from '@/store/useLanguageStore';
import { useCartStore } from '@/store/useCartStore';
import { BrandMark } from '@/components/brand/BrandMark';
import { signOut, useSession } from 'next-auth/react';
import { cn } from '@/lib/utils';
import type { Dictionary } from '@/dictionaries';

interface HeaderProps {
  dictionary: Dictionary;
  navLinks: NavigationLink[];
}

export interface NavigationLink {
  label: string;
  label_ar?: string;
  label_fr?: string;
  label_en?: string;
  url: string;
  open_in_new_tab?: boolean;
}

export const Header = ({ dictionary, navLinks }: HeaderProps) => {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const { language } = useLanguageStore();
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Account menu (only rendered when signed in)
  const { data: session } = useSession();
  const user = session?.user;
  const userRole = user?.role;
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  const toggleCart = useCartStore((state) => state.toggleCart);
  const cartCount = useCartStore((state) => state.totalItems());

  useEffect(() => {
    setMounted(true);
  }, []);

  // Soft shadow once the page scrolls — a small, professional depth cue.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the account dropdown on outside click / Escape
  useEffect(() => {
    if (!accountOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setAccountOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAccountOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [accountOpen]);

  // SSR-safe language fallback (default to 'ar' for SSR)
  const currentLanguage = mounted ? language : 'ar';
  const isRTL = currentLanguage === 'ar';

  // The cart is persisted to localStorage, so the count is only read after
  // mount to avoid a hydration mismatch.
  const visibleCartCount = mounted ? cartCount : 0;

  const label = (ar: string, fr: string, en: string) =>
    isRTL ? ar : currentLanguage === 'fr' ? fr : en;

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setIsSearchOpen(false);
    setIsMenuOpen(false);
    router.push(`/products?search=${encodeURIComponent(trimmed)}`);
  };

  useEffect(() => {
    if (isSearchOpen) searchInputRef.current?.focus();
  }, [isSearchOpen]);

  const announcement = label(
    'توصيل مجاني للطلبات فوق 15.000 دج · الدفع عند الاستلام في 58 ولاية',
    'Livraison offerte dès 15 000 DA · Paiement à la livraison dans les 58 wilayas',
    'Free shipping over 15,000 DZD · Cash on delivery across 58 wilayas'
  );

  return (
    <header className="animate-fade-in sticky top-0 z-50">
      {/* Announcement bar */}
      <div className="bg-neutral-950 text-neutral-300">
        <div className="container-custom flex items-center justify-center gap-6 py-2 text-center text-[11px] font-medium tracking-wide sm:text-xs">
          <p>{announcement}</p>
        </div>
      </div>

      {/* Main bar */}
      <div
        className={cn(
          'border-b border-neutral-200 bg-white/90 backdrop-blur-lg transition-shadow duration-300 dark:bg-neutral-900/80',
          scrolled && 'shadow-[0_10px_36px_rgba(0,0,0,0.07)]'
        )}
      >
        <div className="container-custom flex items-center gap-3 py-3">
          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            className="rounded-lg p-2 text-neutral-700 transition-colors hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800 xl:hidden"
            aria-label={label('فتح القائمة', 'Ouvrir le menu', 'Open menu')}
            aria-expanded={isMenuOpen}
          >
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              {isMenuOpen ? <path d="M6 18L18 6M6 6l12 12" /> : <path d="M3 12h18M3 6h18M3 18h18" />}
            </svg>
          </button>

          {/* Logo */}
          <Link href="/intro" className="group flex items-center gap-2 sm:grow-0" aria-label="Elbasni">
            <BrandMark className="h-9 w-9 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3" />
            <span className="font-display text-lg font-bold tracking-tight text-neutral-900 dark:text-white sm:text-xl">
              {isRTL
                ? dictionary.common.store_name_ar
                : currentLanguage === 'fr'
                ? dictionary.common.store_name_fr
                : dictionary.common.store_name_en}
            </span>
          </Link>

          {/* Desktop navigation */}
          <nav
            className="mx-auto hidden items-center gap-7 xl:flex"
            aria-label={label('التنقل الرئيسي', 'Navigation principale', 'Main navigation')}
          >
            {navLinks.map((link, index) => {
              const href = link.url;
              return (
                <Link
                  key={index}
                  href={href}
                  target={link.open_in_new_tab ? '_blank' : undefined}
                  rel={link.open_in_new_tab ? 'noopener noreferrer' : undefined}
                  className={cn(
                    'relative text-sm font-medium text-neutral-600 transition-colors hover:text-primary-600 dark:text-neutral-300 dark:hover:text-primary-400',
                    isRTL && 'font-arabic',
                    'after:absolute after:-bottom-1.5 after:left-0 after:h-0.5 after:w-0 after:bg-primary-500 after:transition-all after:duration-300 hover:after:w-full'
                  )}
                >
                  {isRTL
                    ? link.label_ar
                    : currentLanguage === 'fr'
                    ? link.label_fr
                    : link.label_en || link.label}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1 sm:ml-auto sm:gap-1.5">
            {/* Search toggle */}
            <button
              type="button"
              onClick={() => setIsSearchOpen((open) => !open)}
              aria-label={label('بحث', 'Rechercher', 'Search')}
              aria-expanded={isSearchOpen}
              className={cn(
                'rounded-full p-2.5 transition-colors',
                isSearchOpen
                  ? 'bg-primary-50 text-primary-600'
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-primary-600 dark:text-neutral-300 dark:hover:bg-neutral-800'
              )}
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
            </button>

            {/* Language selector */}
            <div className="hidden items-center gap-1 sm:flex" role="group" aria-label="Language selection">
              {(['ar', 'fr', 'en'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => useLanguageStore.getState().setLanguage(lang)}
                  className={cn(
                    'rounded-lg px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition-all duration-200',
                    currentLanguage === lang
                      ? 'bg-primary-600 text-white shadow-md shadow-primary-600/30'
                      : 'text-neutral-500 hover:bg-neutral-100 hover:text-primary-600 dark:text-neutral-400 dark:hover:bg-neutral-800',
                    lang === 'ar' && 'font-arabic'
                  )}
                  aria-pressed={currentLanguage === lang}
                >
                  {lang}
                </button>
              ))}
            </div>

            {/* Account: sign-in link when signed out, dropdown menu when signed in */}
            {user ? (
              <div className="relative hidden sm:block" ref={accountRef}>
                <button
                  type="button"
                  onClick={() => setAccountOpen((open) => !open)}
                  aria-label={label('حسابي', 'Mon compte', 'Account')}
                  aria-haspopup="menu"
                  aria-expanded={accountOpen}
                  className="rounded-full p-2.5 text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-primary-600 dark:text-neutral-300 dark:hover:bg-neutral-800"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
                    <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </button>

                {accountOpen && (
                  <div
                    role="menu"
                    className="absolute end-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl dark:border-neutral-800 dark:bg-neutral-900"
                  >
                    <div className="border-b border-neutral-100 px-4 py-3 dark:border-neutral-800">
                      <p className={cn('truncate text-sm font-bold text-neutral-900 dark:text-white', isRTL && 'font-arabic')}>
                        {user.name || user.email}
                      </p>
                      {user.name && user.email && (
                        <p className="truncate text-xs text-neutral-500">{user.email}</p>
                      )}
                    </div>
                    <div className="p-2">
                      <Link
                        href="/account/orders"
                        role="menuitem"
                        onClick={() => setAccountOpen(false)}
                        className={cn(
                          'flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-primary-50 hover:text-primary-700 dark:text-neutral-200 dark:hover:bg-neutral-800',
                          isRTL && 'font-arabic'
                        )}
                      >
                        {label('طلباتي', 'Mes commandes', 'My orders')}
                      </Link>

                      {userRole === 'ADMIN' && (
                        <Link
                          href="/admin"
                          role="menuitem"
                          onClick={() => setAccountOpen(false)}
                          className={cn(
                            'flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-primary-50 hover:text-primary-700 dark:text-neutral-200 dark:hover:bg-neutral-800',
                            isRTL && 'font-arabic'
                          )}
                        >
                          {label('لوحة التحكم', 'Tableau de bord', 'Dashboard')}
                        </Link>
                      )}

                      {userRole === 'SELLER' && (
                        <Link
                          href="/seller"
                          role="menuitem"
                          onClick={() => setAccountOpen(false)}
                          className={cn(
                            'flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-primary-50 hover:text-primary-700 dark:text-neutral-200 dark:hover:bg-neutral-800',
                            isRTL && 'font-arabic'
                          )}
                        >
                          {label('لوحة البائع', 'Espace vendeur', 'Seller panel')}
                        </Link>
                      )}

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setAccountOpen(false);
                          signOut({ callbackUrl: '/' });
                        }}
                        className={cn(
                          'flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-neutral-800',
                          isRTL && 'font-arabic'
                        )}
                      >
                        {label('تسجيل الخروج', 'Se déconnecter', 'Sign out')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/auth/signin"
                aria-label={label('حسابي', 'Mon compte', 'Account')}
                className="hidden rounded-full p-2.5 text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-primary-600 dark:text-neutral-300 dark:hover:bg-neutral-800 sm:block"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
                  <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </Link>
            )}

            {/* Cart */}
            <button
              type="button"
              onClick={toggleCart}
              aria-label={`${label('سلة التسوق', 'Panier', 'Cart')}${visibleCartCount ? ` (${visibleCartCount})` : ''}`}
              className="relative rounded-full p-2.5 text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-primary-600 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              {visibleCartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[1.1rem] rounded-full bg-primary-600 px-1 text-center text-[10px] font-bold leading-[1.1rem] text-white shadow-md shadow-primary-600/40">
                  {visibleCartCount > 99 ? '99+' : visibleCartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Search bar */}
        <AnimatePresence initial={false}>
          {isSearchOpen && (
            <motion.div
              key="search"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="overflow-hidden border-t border-neutral-100 bg-white/70 backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/70"
            >
              <form onSubmit={submitSearch} className="container-custom flex items-center gap-3 py-3">
                <div className="relative flex-1">
                  <svg
                    className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400 start-3"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="M21 21l-4.35-4.35" />
                  </svg>
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder={label(
                      'ابحث عن هودي، جاكيت، جينز...',
                      'Rechercher un hoodie, une veste, un jean...',
                      'Search hoodies, jackets, jeans...'
                    )}
                    aria-label={label('بحث في المنتجات', 'Rechercher des produits', 'Search products')}
                    className="w-full rounded-xl border border-neutral-200 bg-white py-3 text-sm text-neutral-900 placeholder-neutral-400 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30 ps-10"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-primary-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-700"
                >
                  {label('بحث', 'Rechercher', 'Search')}
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            key="menu"
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm xl:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMenuOpen(false)}
          >
            <motion.nav
              className="mx-4 mt-4 rounded-2xl bg-white p-5 shadow-2xl dark:bg-neutral-900"
              initial={{ y: -16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -16, opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={(event) => event.stopPropagation()}
              aria-label={label('قائمة الجوال', 'Menu mobile', 'Mobile menu')}
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-neutral-900 dark:text-white">
                  {label('القائمة', 'Menu', 'Menu')}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsMenuOpen(false)}
                  aria-label={label('إغلاق', 'Fermer', 'Close')}
                  className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
                    <path d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <ul className="space-y-1">
                {navLinks.map((link, index) => (
                  <li key={index}>
                    <Link
                      href={link.url}
                      onClick={() => setIsMenuOpen(false)}
                      className={cn(
                        'block rounded-xl px-4 py-3 text-base font-medium transition-colors',
                        'text-neutral-700 hover:bg-primary-50 hover:text-primary-600 dark:text-neutral-200 dark:hover:bg-primary-900/30',
                        isRTL && 'text-right font-arabic',
                        !isRTL && 'text-left'
                      )}
                    >
                      {isRTL
                        ? link.label_ar
                        : currentLanguage === 'fr'
                        ? link.label_fr
                        : link.label_en || link.label}
                    </Link>
                  </li>
                ))}
              </ul>

              {/* Mobile language switcher */}
              <div className="mt-4 flex gap-2 border-t border-neutral-100 pt-4 dark:border-neutral-800">
                {(['ar', 'fr', 'en'] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => useLanguageStore.getState().setLanguage(lang)}
                    className={cn(
                      'flex-1 rounded-lg px-3 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors',
                      currentLanguage === lang
                        ? 'bg-primary-600 text-white'
                        : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300',
                      lang === 'ar' && 'font-arabic'
                    )}
                    aria-pressed={currentLanguage === lang}
                  >
                    {lang}
                  </button>
                ))}
              </div>

              {user ? (
                <div className="mt-4 border-t border-neutral-100 pt-4 dark:border-neutral-800">
                  <p className={cn('px-1 text-sm font-bold text-neutral-900 dark:text-white', isRTL && 'font-arabic')}>
                    {user.name || user.email}
                  </p>
                  {user.name && user.email && (
                    <p className="truncate px-1 text-xs text-neutral-500">{user.email}</p>
                  )}
                  <div className="mt-3 space-y-2">
                    <Link
                      href="/account/orders"
                      onClick={() => setIsMenuOpen(false)}
                      className={cn(
                        'flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-900',
                        isRTL && 'font-arabic'
                      )}
                    >
                      {label('طلباتي', 'Mes commandes', 'My orders')}
                    </Link>
                    {userRole === 'ADMIN' && (
                      <Link
                        href="/admin"
                        onClick={() => setIsMenuOpen(false)}
                        className={cn(
                          'flex w-full items-center justify-center gap-2 rounded-xl border border-neutral-200 px-6 py-3.5 text-sm font-semibold text-neutral-700 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800',
                          isRTL && 'font-arabic'
                        )}
                      >
                        {label('لوحة التحكم', 'Tableau de bord', 'Dashboard')}
                      </Link>
                    )}
                    {userRole === 'SELLER' && (
                      <Link
                        href="/seller"
                        onClick={() => setIsMenuOpen(false)}
                        className={cn(
                          'flex w-full items-center justify-center gap-2 rounded-xl border border-neutral-200 px-6 py-3.5 text-sm font-semibold text-neutral-700 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800',
                          isRTL && 'font-arabic'
                        )}
                      >
                        {label('لوحة البائع', 'Espace vendeur', 'Seller panel')}
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setIsMenuOpen(false);
                        signOut({ callbackUrl: '/' });
                      }}
                      className={cn(
                        'flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-6 py-3.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 dark:border-red-900/50 dark:hover:bg-red-950',
                        isRTL && 'font-arabic'
                      )}
                    >
                      {label('تسجيل الخروج', 'Se déconnecter', 'Sign out')}
                    </button>
                  </div>
                </div>
              ) : (
                <Link
                  href="/auth/signin"
                  onClick={() => setIsMenuOpen(false)}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
                    <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  {dictionary.common.login}
                </Link>
              )}
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
