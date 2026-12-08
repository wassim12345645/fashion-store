'use client';

import { Toaster } from 'sonner';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Header } from '@/components/storefront/Header';
import { CartDrawer } from '@/components/storefront/CartDrawer';
import { Footer } from '@/components/storefront/Footer';
import { navLinks } from '@/data/navLinks';
import { getDictionary } from '@/dictionaries';
import { hasRoleCookie } from '@/lib/roleGate';
import { useLanguageStore } from '@/store/useLanguageStore';
import { useEffect, useState } from 'react';

export function StorefrontContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { status } = useSession();
  const { language } = useLanguageStore();
  const [mounted, setMounted] = useState(false);
  const [gateChecked, setGateChecked] = useState(false);
  const [introMode, setIntroMode] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isHome = pathname === '/';

  // Entry flow: on the home page, a first-time visitor sees the intro
  // screen first — header/footer stay hidden until they have identified
  // (role cookie) or hold a session, then the chrome comes back.
  useEffect(() => {
    if (!isHome) {
      setIntroMode(false);
      setGateChecked(true);
      return;
    }
    if (hasRoleCookie() || status === 'authenticated') {
      setIntroMode(false);
      setGateChecked(true);
    } else if (status === 'unauthenticated') {
      setIntroMode(true);
      setGateChecked(true);
    }
  }, [isHome, status]);

  const showChrome = !isHome || (gateChecked && !introMode);

  // SSR-safe dictionary fallback (default to 'ar' for SSR)
  const dictionary = mounted ? getDictionary(language) : getDictionary('ar');

  // The language store persists across visits, but <html dir> is rendered
  // statically as RTL — re-sync it on load so a returning EN/FR visitor gets
  // an LTR document, and on every switch afterwards.
  useEffect(() => {
    if (!mounted) return;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [mounted, language]);

  return (
    <div className="flex min-h-screen flex-col">
      {showChrome && <Header dictionary={dictionary} navLinks={navLinks} />}
      <main className="flex-grow">{children}</main>
      {showChrome && <Footer />}
      <CartDrawer />
      <Toaster position="top-center" richColors closeButton offset={80} />
    </div>
  );
}
