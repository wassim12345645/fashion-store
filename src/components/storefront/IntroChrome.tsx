'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { MessageCircle, Phone } from 'lucide-react';
import { BrandMark } from '@/components/brand/BrandMark';
import { useLanguageStore } from '@/store/useLanguageStore';
import { cn } from '@/lib/utils';

const PHONE_NUMBERS = [
  { display: '+213 793 538 952', href: 'tel:+213793538952' },
];

const WHATSAPP_URL = 'https://wa.me/213793538952';

const FOOTER_TEXT = {
  ar: { brand: 'البسني', callUs: 'اتصل بنا', rights: 'جميع الحقوق محفوظة' },
  fr: { brand: 'Elbasni', callUs: 'Appelez-nous', rights: 'Tous droits réservés' },
  en: { brand: 'Elbasni', callUs: 'Call us', rights: 'All rights reserved' },
} as const;

/** Slim intro header — brand + language switcher (shared by IntroGate & /welcome). */
export function IntroHeader() {
  const { language, setLanguage } = useLanguageStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentLanguage = mounted ? language : 'ar';
  const isRTL = currentLanguage === 'ar';

  return (
    <header className="relative z-10 border-b border-white/10">
      <div className="container-custom flex items-center justify-between py-4">
        <Link href="/intro" className="group flex animate-cinematic-in items-center gap-2.5" aria-label="Elbasni">
          <BrandMark className="h-9 w-9 transition-transform duration-300 group-hover:scale-105" />
          <span
            className={cn(
              'font-display text-lg font-bold tracking-tight text-white',
              isRTL && 'font-arabic'
            )}
          >
            {isRTL ? 'البسني' : 'Elbasni'}
          </span>
        </Link>

        <div
          className="flex animate-cinematic-in items-center gap-1"
          style={{ animationDelay: '150ms' }}
          role="group"
          aria-label="Language"
        >
          {(['ar', 'fr', 'en'] as const).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setLanguage(lang)}
              aria-pressed={currentLanguage === lang}
              className={cn(
                'rounded-lg px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition-all duration-200',
                currentLanguage === lang
                  ? 'bg-primary-500 text-neutral-950 shadow-md shadow-primary-500/30'
                  : 'text-neutral-400 hover:bg-white/10 hover:text-white',
                lang === 'ar' && 'font-arabic'
              )}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}

/** Intro footer — phone numbers + rights + WhatsApp (shared by IntroGate & /welcome). */
export function IntroFooter() {
  const { language } = useLanguageStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentLanguage = mounted ? language : 'ar';
  const t = FOOTER_TEXT[currentLanguage];
  const isRTL = currentLanguage === 'ar';

  return (
    <footer className="relative z-10 border-t border-white/10">
      <div className="container-custom flex flex-col items-center justify-between gap-4 py-5 sm:flex-row">
        <div
          className="flex animate-cinematic-in flex-wrap items-center justify-center gap-x-5 gap-y-2"
          style={{ animationDelay: '2000ms' }}
        >
          <span
            className={cn(
              'inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-400',
              isRTL && 'font-arabic'
            )}
          >
            <Phone className="h-3.5 w-3.5 text-primary-400" />
            {t.callUs}
          </span>
          {PHONE_NUMBERS.map((phone) => (
            <a
              key={phone.href}
              href={phone.href}
              dir="ltr"
              className="text-sm font-medium text-neutral-200 transition-colors hover:text-primary-400"
            >
              {phone.display}
            </a>
          ))}
        </div>

        <p
          className={cn('order-last animate-cinematic-in text-xs text-neutral-500 sm:order-none', isRTL && 'font-arabic')}
          style={{ animationDelay: '2150ms' }}
        >
          © 2026 {t.brand} — {t.rights}
        </p>

        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 animate-cinematic-in items-center gap-2 rounded-full border border-primary-500/40 bg-primary-500/10 px-4 py-2 text-sm font-semibold text-primary-300 transition-all duration-300 hover:bg-primary-500 hover:text-neutral-950"
          style={{ animationDelay: '2300ms' }}
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp
          <span dir="ltr" className="hidden sm:inline">+213 793 538 952</span>
        </a>
      </div>
    </footer>
  );
}
